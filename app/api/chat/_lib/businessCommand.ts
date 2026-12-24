/**
 * BUSINESS COMMAND (non-AI) — คำสั่งธุรกิจที่เดิมพาผู้ใช้ ออกจาก Workspace ไปยัง
 * /admin/receipts หรือหน้า /admin อื่น ตอบในช่องคำสั่งเดิมแทน:
 *
 *   Registry command → Dispatcher (DataScope เดิม) → Result Contract
 *   (ChatResult table) → BusinessDisplayRenderer ตัวเดิม
 *
 * ไม่มีหน้าจอใหม่ ไม่มี reader ใหม่ ไม่มี AI ในเส้นทางนี้ — คำสั่งที่ไม่มี
 * capability อ่านจริงใน registry จะไม่ถูกเดาและไม่ถูกสร้างขึ้นใหม่
 */
import { dispatch } from "@/engines/validation/dispatcher";
import { getVisibleCompanyIds } from "@/services/supabase/queries";
import type { DataScope } from "@/core/authority/data-scope";
import { dispatcherTableResult } from "./resultContract";
import { capabilityCanAnswer, parseQuestionFrame } from "./questionFrame";
import type { ChatResult } from "./chatResultTypes";

type Intent = {
  label: string;
  pattern: RegExp;
  command: string;
  /** true = รับเฉพาะคำสั่งแบบรวบรวม เพื่อไม่แย่งคำสั่งเปิดเอกสารรายใบของ resultContract */
  needsListMarker: boolean;
};

/** ต้องมีคำกริยาขอดูเสมอ — กันประโยคสนทนาที่บังเอิญมีคำว่า "เอกสาร/งาน" */
const VIEW_VERB = /(ดู|แสดง|เปิด|ขอ|รายการ|ทั้งหมด|ล่าสุด|มีอะไร|เท่าไร|เท่าไหร่|สรุป)/;

/** คำบอกว่าเป็นคำสั่งรวบรวมหลายรายการ ไม่ใช่การเปิดรายการเดียว */
const LIST_MARKER = /(ทั้งหมด|รายการ|ทุก|ล่าสุด|มีอะไร|เท่าไร|เท่าไหร่|กี่ราย|กี่รายการ)/;

const INTENTS: Intent[] = [
  // ไม่มี matcher อื่นในระบบเป็นเจ้าของคำว่า "สลิป/หลักฐานโอน" — ตอบได้โดยตรง
  { label: "หลักฐานรับเงิน/สลิปโอนเงิน", pattern: /สลิป|หลักฐาน.*(โอน|จ่าย|รับเงิน)/i, command: "receipt.list", needsListMarker: false },
  // คำที่ resultContract/pipeline จัดการเมื่อเป็น "เปิดเอกสารรายใบ" — ที่นี่รับเฉพาะแบบรวบรวม
  { label: "หลักฐานรับเงิน", pattern: /ใบเสร็จ/, command: "receipt.list", needsListMarker: true },
  { label: "ค่าใช้จ่าย", pattern: /ค่าใช้จ่าย|รายจ่าย|expense/i, command: "expense.list", needsListMarker: false },
  { label: "ใบแจ้งหนี้", pattern: /ใบแจ้งหนี้|invoice/i, command: "invoice.list", needsListMarker: true },
  { label: "หนี้ค้าง/ลูกหนี้", pattern: /หนี้|ลูกหนี้/, command: "debt.list", needsListMarker: true },
  { label: "คู่ค้า/บริษัท", pattern: /คู่ค้า|พาร์ทเนอร์|บริษัท/, command: "partner.list", needsListMarker: true },
  { label: "งาน/โครงการ", pattern: /งาน|โครงการ/, command: "job.list", needsListMarker: true },
  { label: "ประเภทวัสดุ", pattern: /วัสดุ|material/i, command: "material.list", needsListMarker: true },
  { label: "เอกสาร", pattern: /เอกสาร|document/i, command: "document.list", needsListMarker: true },
];

const RECEIPT_COLUMNS = [
  { key: "date", label: "วันที่" },
  { key: "type", label: "ประเภท" },
  { key: "party", label: "ผู้ส่ง/ผู้ขาย" },
  { key: "amount", label: "จำนวนเงิน" },
  { key: "status", label: "สถานะ" },
  { key: "reference", label: "เลขที่อ้างอิง" },
];

/**
 * receipt_documents ไม่มี owner_user_id — เจ้าของพิสูจน์ได้ทางบริษัทลูกค้า
 * (customer_company_id) เท่านั้น แถวที่ไม่มีหลักฐานจะไม่ถูกแสดงเป็นของบัญชีนี้
 */
async function receiptTable(scope: DataScope): Promise<ChatResult> {
  const res = await dispatch("receipt.list", { limit: 100 });
  if (!res.ok || !res.data || typeof res.data !== "object") {
    return {
      type: "error",
      code: "QUERY_FAILED",
      message: `อ่านหลักฐานรับเงินไม่สำเร็จ${res.ok ? "" : `: ${res.violations.join("; ")}`}`,
      sourceReference: "engines/validation/dispatcher.ts#receipt.list",
    };
  }
  const payload = res.data as { receipts?: unknown; total?: unknown };
  if (!Array.isArray(payload.receipts)) {
    return { type: "error", code: "QUERY_FAILED", message: "อ่านหลักฐานรับเงินไม่สำเร็จ", sourceReference: "engines/validation/dispatcher.ts#receipt.list" };
  }
  const all = payload.receipts as Record<string, unknown>[];
  const total = typeof payload.total === "number" ? payload.total : all.length;
  const allowed = await getVisibleCompanyIds(scope);
  const owned = allowed
    ? all.filter((r) => Boolean(r.customer_company_id) && allowed.has(String(r.customer_company_id)))
    : all;

  const rows = owned.map((r) => [
    String(r.document_date ?? r.transaction_datetime ?? "—").slice(0, 10),
    String(r.document_type ?? "—"),
    [r.sender_name, r.vendor_name, r.partner_name].filter(Boolean).join(" · ") || "—",
    r.amount === null || r.amount === undefined
      ? "—"
      : `${Number(r.amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
    [r.status, r.payment_verified ? "verified" : "unverified", r.verification_level]
      .filter(Boolean)
      .join(" · "),
    String(r.reference_number ?? "—"),
  ]);
  if (rows.length === 0) {
    rows.push(["—", "ไม่พบหลักฐานรับเงินของบัญชีนี้", "—", "—", "—", "—"]);
  }

  // แถวที่มีไฟล์สลิปจริง (media_mime_type จาก dispatcher) แสดงเป็น media block
  // ผ่าน BusinessDisplayRenderer เดิม: เปิดไฟล์ผ่าน /api/workspace/account-file
  // ที่ตรวจเจ้าของ receipt แล้ว (path ไม่ได้มาจาก payload ของผู้ใช้)
  const mimeOf = (r: Record<string, unknown>): string => {
    const m = String(r.media_mime_type ?? "").trim();
    if (m) return m;
    const path = String(r.media_path ?? "").toLowerCase();
    if (/\.(jpe?g|png|webp|gif)$/.test(path)) return "image/jpeg";
    if (path.endsWith(".pdf")) return "application/pdf";
    return "";
  };
  // media_path แบบ local_drive:/local_backfill: เป็นพาธบนเครื่อง/ไดรฟ์ของเจ้าของ
  // ไม่ใช่ object ใน storage bucket จึงสร้าง signed URL ไม่ได้ — ไม่แสดงเป็นรูปที่
  // เปิดได้ (จะแตกบนหน้าจอ) แสดงเฉพาะพาธ bucket จริงผ่าน account-file เดิม
  const bucketPath = (v: unknown): string => {
    const s = String(v ?? "");
    return s && !/^(local_drive|local_backfill|file):/i.test(s) ? s : "";
  };
  const mediaItems = owned
    .filter((r) => r.id && bucketPath(r.media_path) && mimeOf(r))
    .slice(0, 12)
    .map((r, i) => ({
      kind: "media" as const,
      id: `receipt-media-${i}`,
      media: mimeOf(r).startsWith("image/") ? ("image" as const) : ("pdf" as const),
      name: [r.sender_name, r.vendor_name].filter(Boolean).join(" · ") || "หลักฐาน",
      src: `/api/workspace/account-file?path=${encodeURIComponent(bucketPath(r.media_path))}`,
      mime: mimeOf(r),
      ref: `receipt_documents:${String(r.id)}`,
    }));
  if (mediaItems.length > 0) {
    return {
      type: "sections",
      blocks: [
        {
          kind: "table",
          id: "receipts",
          title: `แสดง ${owned.length} รายการ จากทั้งหมด ${total} รายการ`,
          columns: RECEIPT_COLUMNS,
          rows,
        },
        { kind: "media", id: "receipt-media", title: "ไฟล์หลักฐานต้นฉบับ", items: mediaItems },
      ],
    };
  }
  return {
    type: "table",
    title: `แสดง ${owned.length} รายการ จากทั้งหมด ${total} รายการ`,
    table: { columns: RECEIPT_COLUMNS, rows },
  };
}

/**
 * คืนผลลัพธ์เมื่อข้อความเป็นคำสั่งขอดูข้อมูลธุรกิจ — คืน null เมื่อไม่ใช่
 * เพื่อให้เส้นทางเดิม (pipeline/AI) ทำงานเหมือนเดิมทุกบรรทัด
 */
export async function businessCommandResult(
  message: string,
  scope: DataScope,
): Promise<ChatResult | null> {
  const text = message.trim();
  if (!text || text.length > 120 || !VIEW_VERB.test(text)) return null;
  // เลือกเฉพาะคำสั่งที่ไม่มี matcher อื่นเป็นเจ้าของ: เปิดเอกสารรายใบเป็นของ
  // resultContract/documentIntentType — ที่นี่จึงต้องมีคำบอกการรวบรวมเสมอ
  const intent = INTENTS.find(
    (i) => i.pattern.test(text) && (!i.needsListMarker || LIST_MARKER.test(text)),
  );
  if (!intent) return null;

  // QUESTION FRAME (บังคับก่อนเรียก capability): ประโยคที่ frame อ่านเป็นเรื่อง
  // การเงิน/หนี้รายคู่ค้า/เอกสารรายใบ จะไม่ถูกส่งให้ capability ที่ตอบไม่ได้
  // โดยเฉพาะ partner.list จากคำว่า "บริษัท" เพียงคำเดียว (เคสทดสอบเริ่มต้น)
  const frame = parseQuestionFrame(text);
  const verdict = capabilityCanAnswer(frame, intent.command);
  if (!verdict.adequate) return null;

  if (intent.command === "receipt.list") return receiptTable(scope);

  const result = await dispatcherTableResult(intent.command, {});
  if (result) return result;
  return {
    type: "error",
    code: "QUERY_FAILED",
    message: `อ่าน${intent.label}จาก dispatcher ไม่สำเร็จ`,
    sourceReference: `engines/validation/dispatcher.ts#${intent.command}`,
  };
}
