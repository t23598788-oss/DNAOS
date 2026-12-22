/**
 * MESSAGE CONTEXT RESULT (กล่องคำสั่งในหน้าที่กำลังอ่านข้อความ)
 *
 * เมื่อผู้ใช้เปิดข้อความ (อีเมล/LINE หรือช่องทางอื่น) แล้วพิมพ์ถาม DNA OS
 * กล่องคำสั่งเดิมจะส่งบริบทของข้อความที่เปิดอยู่มาที่ /api/chat — ไม่ได้ส่งอะไร
 * กลับไปยังผู้ให้บริการภายนอก และไม่อ่านข้อมูลซ้ำในเส้นทางนี้
 *
 * หลักการ (owner 2026-12-14):
 *   - เข้าใจ "คำถามจริง" ก่อน (engines/events/message-question.ts) แล้วจึงเลือก
 *     ตรวจเฉพาะเรื่องที่ถาม — ไม่นำผลการจำแนกข้อความทั้งชุดมาตอบทุกคำถาม
 *   - ตอบเป็นภาษามนุษย์ ไม่แสดงชื่อฟังก์ชัน/ตาราง/คอลัมน์/JSON/tool trace
 *   - ถามว่าบันทึกเป็นค่าใช้จ่ายหรือยัง → ตรวจรายการค่าใช้จ่ายจริงตามสิทธิ์ของ
 *     บัญชี ถ้าตรวจไม่ได้ต้องบอกตามจริง
 *   - ความสัมพันธ์กับข้อมูลต้นทางใช้ engines/events/message-linkage.ts ตัวเดียว
 *     กับทุกช่องทาง; ไม่พบหลักฐาน = บอกว่าไม่พบ ห้ามสร้างขึ้นเอง
 *   - ไม่ตอบกลับอีเมล และไม่ดำเนินการตามคำสั่งที่ฝังในเนื้อหาโดยอัตโนมัติ
 */
import type { DataScope } from "@/core/authority/data-scope";
import { linkChannelMessage } from "@/engines/events/message-linkage";
import {
  extractAmounts,
  extractReferences,
  interpretMessageQuestion,
  isMessageFollowUp,
  readExpenseEvidence,
} from "@/engines/events/message-question";
import type { ChatResult } from "./chatResultTypes";

export interface EmailContextPayload {
  messageId?: string | null;
  from?: string | null;
  to?: string | null;
  cc?: string | null;
  replyTo?: string | null;
  subject?: string | null;
  date?: string | null;
  body?: string | null;
  headers?: Record<string, string | null | undefined> | null;
  accountEmail?: string | null;
  truncated?: boolean | null;
}

/** คำถามที่อ้างถึงข้อความที่เปิดอยู่ (คำถามอื่นยังใช้เส้นทางเดิมของ /api/chat) */
const MESSAGE_FOCUS =
  /(อีเมล|อีเมล์|เมล|email|e-mail|mail|จดหมาย|ฉบับนี้|ข้อความนี้|เรื่องนี้|ผู้ส่ง|หัวเรื่อง|หัวข้อ|ต้องตอบกลับ|ต้องทำอะไร|ต้องดำเนินการ|สรุป|otp|รหัส|ปลอดภัย|น่าสงสัย|หลอกลวง|ฟิชชิง|สแปม|spam)/i;

export function hasEmailFocus(message: string): boolean {
  const text = String(message ?? "").trim();
  if (!text) return false;
  return MESSAGE_FOCUS.test(text);
}

function text(value: unknown, max = 300): string {
  const raw = typeof value === "string" ? value : "";
  return raw.replace(/\s+/g, " ").trim().slice(0, max);
}

function money(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "ไม่ระบุยอด";
  return `${Number(value).toLocaleString("th-TH", { maximumFractionDigits: 2 })} บาท`;
}

function thaiDate(value: string | null | undefined): string {
  if (!value) return "ไม่ระบุวันที่";
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) return value;
  return new Date(parsed).toLocaleDateString("th-TH", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function senderLabel(from: string): string {
  return from || "ไม่ระบุผู้ส่ง";
}

const DOCUMENT_TYPE_LABELS: Record<string, string> = {
  tax_invoice: "ใบกำกับภาษี",
  invoice: "ใบแจ้งหนี้/ใบเสร็จ",
  receipt: "ใบเสร็จ",
  fuel_bill: "บิลน้ำมัน",
  partner_payable: "ยอดค้างจ่ายคู่ค้า",
  other: "ค่าใช้จ่ายอื่น",
};

/**
 * คำตอบจากบริบทของข้อความจริง — คืน null เมื่อคำถามไม่ได้อ้างถึงข้อความที่เปิด
 * (ปล่อยให้คำสั่ง/ตัวอ่านอื่นของ /api/chat ทำงานตามเดิม)
 */
export async function emailContextResult(
  message: string,
  raw: EmailContextPayload | null | undefined,
  scope: DataScope,
): Promise<ChatResult | null> {
  if (!raw || typeof raw !== "object") return null;
  // พิมพ์ต่อเนื่องจากข้อความเดิม (เช่น "แล้วบันทึกหรือยัง") ต้องคงบริบทนี้ไว้
  if (!hasEmailFocus(message) && !isMessageFollowUp(message)) return null;

  const from = text(raw.from, 320);
  const body = text(raw.body, 6000);
  const subject = text(raw.subject, 300) || "(ไม่มีหัวข้อ)";
  if (!from && !body && subject === "(ไม่มีหัวข้อ)") return null;

  const intent = interpretMessageQuestion(message);
  const date = text(raw.date, 60) || null;

  // ── ถามเรื่องค่าใช้จ่าย: ตรวจรายการจริงตามสิทธิ์ของบัญชี ────────────────
  if (intent === "expense-recorded") {
    const source = `${subject}\n${body}`;
    const amounts = extractAmounts(source);
    const references = extractReferences(source);
    const evidence = await readExpenseEvidence(scope, { amounts, references });

    if (evidence.status === "denied") {
      return {
        type: "text",
        text: `ตรวจสอบให้ยังไม่ได้ครับ — ${evidence.reason}\n\nจึงยังยืนยันไม่ได้ว่าอีเมลนี้ถูกบันทึกเป็นค่าใช้จ่ายแล้วหรือยัง`,
      };
    }

    if (evidence.matches.length > 0) {
      const rows = evidence.matches.map((row) => {
        const parts = [thaiDate(row.date)];
        if (row.vendor) parts.push(row.vendor);
        if (row.documentType) parts.push(DOCUMENT_TYPE_LABELS[row.documentType] ?? row.documentType);
        parts.push(money(row.amount));
        if (row.reference) parts.push(`เลขที่ ${row.reference}`);
        return `- ${parts.join(" · ")}`;
      });
      return {
        type: "text",
        text: `บันทึกเป็นค่าใช้จ่ายแล้วครับ — พบรายการที่ตรงกับอีเมลนี้ ${evidence.matches.length} รายการ\n\n${rows.join("\n")}\n\nรายการนี้มาจากค่าใช้จ่ายที่ผูกกับหลักฐานสลิปในขอบเขตบัญชีของคุณ (ตรวจ ${evidence.checked} รายการ) ยังไม่ได้ยืนยันการจ่ายเงินจากธนาคาร`,
      };
    }

    if (evidence.checked === 0) {
      return {
        type: "text",
        text: "ยังตรวจสอบไม่ได้ว่าอีเมลนี้ถูกบันทึกเป็นค่าใช้จ่ายแล้วหรือยังครับ — ในขอบเขตสิทธิ์ของบัญชีนี้ยังไม่มีรายการค่าใช้จ่ายที่ผูกกับบริษัทของคุณให้เทียบเลย (0 รายการ)",
      };
    }
    const whatChecked = amounts.length > 0
      ? `ยอดที่อีเมลระบุ (${amounts.map((n) => money(n)).join(", ")})`
      : references.length > 0
        ? `เลขอ้างอิง ${references.join(", ")}`
        : null;
    return {
      type: "text",
      text: whatChecked
        ? `ยังไม่พบบันทึกเป็นค่าใช้จ่ายสำหรับอีเมลนี้ครับ\n\nตรวจ ${whatChecked} เทียบกับรายการค่าใช้จ่ายในขอบเขตบัญชีนี้แล้ว ${evidence.checked} รายการ แต่ไม่พบรายการที่ตรงกัน — หากมีการบันทึกภายหลัง ระบบยังไม่เห็นในตอนนี้`
        : `อีเมลนี้ไม่ระบุยอดเงินหรือเลขอ้างอิงที่ใช้เทียบรายการได้ จึงยังยืนยันไม่ได้ว่าบันทึกเป็นค่าใช้จ่ายแล้วหรือยังครับ (ตรวจรายการในขอบเขตบัญชีนี้แล้ว ${evidence.checked} รายการ)`,
    };
  }

  const evidence = await linkChannelMessage({
    channel: "email",
    from,
    to: text(raw.to, 600),
    cc: text(raw.cc, 600),
    subject,
    body,
    headers: raw.headers && typeof raw.headers === "object" ? raw.headers : null,
    accountEmail: text(raw.accountEmail, 320) || null,
    scope,
  });
  const classification = evidence.classification;

  if (intent === "sender") {
    // เฉพาะบริษัท/คู่ค้าที่มีแถวข้อมูลจริง — ไม่นับ "ผู้ส่งตาม Header" เป็นความสัมพันธ์
    const partyLinks = evidence.links.filter(
      (link) => link.kind === "company" || link.kind === "person",
    );
    const lines = [`ผู้ส่งคือ ${senderLabel(from)}`];
    if (partyLinks.length > 0) {
      lines.push(
        `ตรงกับข้อมูลในระบบของคุณ: ${partyLinks
          .map((link) => `${link.label} — ${link.detail}`)
          .join(" | ")}`,
      );
    } else {
      lines.push("ยังไม่พบบริษัทหรือคู่ค้าที่ตรงกับผู้ส่งในขอบเขตข้อมูลของบัญชีนี้");
    }
    if (evidence.ownerMatched === true) lines.push("อีเมลนี้ส่งถึงบัญชีที่เชื่อมต่ออยู่จริง");
    return { type: "text", text: lines.join("\n\n") };
  }

  if (intent === "action") {
    const lines: string[] = [];
    if (classification.automated) {
      lines.push("อีเมลนี้เป็นข้อความอัตโนมัติ จึงไม่ต้องตอบกลับ");
    } else {
      lines.push(
        classification.requiresReply
          ? "อีเมลนี้ขอให้ตอบกลับครับ"
          : "ไม่ต้องตอบกลับอีเมลนี้",
      );
      lines.push(
        classification.requiresAction
          ? `แต่มีสิ่งที่ต้องดำเนินการ: ${classification.purpose}`
          : "และไม่พบว่ามีสิ่งที่ต้องดำเนินการเร่งด่วนจากเนื้อหา",
      );
    }
    if (classification.embeddedInstruction) {
      lines.push(
        "พบข้อความที่ดูเหมือนสั่งให้ทำสิ่งหนึ่ง (เช่น ให้โอนเงินหรือกดลิงก์) — DNA OS จะไม่ทำตามคำสั่งในอีเมลโดยอัตโนมัติ ต้องให้คุณยืนยันก่อน",
      );
    }
    return { type: "text", text: lines.join("\n\n") };
  }

  if (intent === "safety") {
    const lines: string[] = [];
    if (classification.sensitivity === "sensitive") {
      lines.push(
        `อีเมลนี้มีข้อมูลอ่อนไหว และถูกปิดไว้ก่อนแสดง${evidence.redactionCount > 0 ? ` ${evidence.redactionCount} จุด` : ""} — ไม่แสดงรหัส OTP รหัสผ่าน หรือเลขบัตรบนหน้าจอ`,
      );
    } else {
      lines.push("ไม่พบข้อมูลอ่อนไหวที่ต้องปิดในอีเมลนี้");
    }
    lines.push(
      classification.automated
        ? "ลักษณะการส่งเป็นข้อความอัตโนมัติจากระบบ"
        : "ผู้ส่งเป็นบุคคล/ระบบที่ตอบกลับได้",
    );
    if (classification.embeddedInstruction) {
      lines.push("มีข้อความที่พยายามสั่งให้ดำเนินการ — ไม่ควรทำตามจากในอีเมลโดยตรง");
    }
    return { type: "text", text: lines.join("\n\n") };
  }

  if (intent === "payment-status") {
    const transactionLinks = evidence.links.filter(
      (link) => link.kind === "transaction" || link.kind === "document",
    );
    const lines = [
      `นี่คืออีเมล${classification.kindLabel ? `ประเภท${classification.kindLabel}` : ""} เรื่อง “${subject}” จาก ${senderLabel(from)} เมื่อ ${thaiDate(date)}`,
      classification.automated
        ? "เป็นข้อความแจ้งอัตโนมัติ ไม่ใช่การยืนยันการชำระเงินจากธนาคาร"
        : "เนื้อหาเป็นการแจ้ง/ขอชำระเงิน ไม่ได้ยืนยันว่าจ่ายแล้ว",
    ];
    if (transactionLinks.length > 0) {
      lines.push(
        `พบเอกสารหรือธุรกรรมที่เกี่ยวข้องในระบบ: ${transactionLinks
          .map((link) => `${link.label} — ${link.detail}`)
          .join(" | ")}`,
      );
    } else if (evidence.missing.length > 0) {
      lines.push("ยังไม่พบเอกสารหรือธุรกรรมที่ตรงกับอีเมลนี้ในข้อมูลของคุณ");
    }
    return { type: "text", text: lines.join("\n\n") };
  }

  if (intent === "summary") {
    const lines = [
      `อีเมลจาก ${senderLabel(from)} เรื่อง “${subject}” เมื่อ ${thaiDate(date)}`,
      classification.purpose,
    ];
    if (classification.automated) lines.push("เป็นข้อความอัตโนมัติ ไม่ต้องตอบกลับ");
    else if (classification.requiresAction) lines.push("มีสิ่งที่ต้องดำเนินการตามเนื้อหา");
    const claims = classification.claims.slice(0, 2);
    if (claims.length > 0) {
      lines.push(`ใจความสำคัญที่ข้อความระบุ:\n${claims.map((claim) => `- ${claim}`).join("\n")}`);
    }
    return { type: "text", text: lines.join("\n\n") };
  }

  // general — ตอบสั้น ๆ ว่าเป็นอีเมลแบบไหนและควรทำอะไร โดยไม่ทิ้งผลจำแนกทั้งชุด
  const lines = [
    `อีเมลนี้มาจาก ${senderLabel(from)} เรื่อง “${subject}”`,
    classification.purpose,
  ];
  if (classification.requiresAction) lines.push("มีสิ่งที่ต้องดำเนินการตามเนื้อหา");
  else if (classification.requiresReply) lines.push("ควรตอบกลับ");
  else if (classification.automated) lines.push("เป็นข้อความอัตโนมัติ ไม่ต้องตอบกลับ");
  return { type: "text", text: lines.join("\n\n") };
}
