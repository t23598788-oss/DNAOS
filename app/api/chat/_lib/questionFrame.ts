/**
 * QUESTION FRAME — แกะความหมายทั้งประโยคก่อนเลือก capability (owner 2026-12-09):
 *
 * เคสทดสอบเริ่มต้น: "ขอดูงบการเงินและเงินสดคงเหลือของบริษัท" เคยถูก
 * businessCommand จับด้วยคำว่า "บริษัท" คำเดียวแล้วเรียก partner.list —
 * ข้อมูลคู่ค้าไม่มีทางตอบงบการเงิน/เงินสดได้ จึงเป็น capability ที่ไม่เพียงพอ
 * (inadequate) ต่อคำถามนั้นโดยโครงสร้าง ไม่ใช่แค่จัดอันดับผิด
 *
 * frame นี้รวบรวมองค์ประกอบของคำถามจากวลีเดิมในระบบเท่านั้น:
 *   party      ผู้เกี่ยวข้อง (บริษัทของตัวเอง / คู่ค้ารายเดียวที่ระบุชื่อ / ทั้งหมดที่มองเห็น / รายการที่แสดงอยู่)
 *   topic      เรื่องที่ต้องการทราบ (การเงินรวม · เงินสด/งบ · หนี้ · เอกสาร · คู่ค้ารายเดียว · รายการ ฯลฯ)
 *   scope      ขอบเขตข้อมูล (self-company / named-party / visible-all / single-document / shown-ref)
 *   conditions เงื่อนไข (ช่วงเดือน/ปี, ทั้งหมด/ล่าสุด, จำนวนเงินที่ถาม)
 *   relations  ความสัมพันธ์ที่มีหลักฐานรองรับ (named-party → เอกสาร/หนี้ของรายนั้นด้วย document_id)
 *   desired    ผลลัพธ์ที่ต้องการ (ยอดรวมก้อนเดียว / รายการ / เอกสารรายใบ / dossier รายเดียว)
 *
 * ไฟล์นี้เป็น pure function ไม่มี DB/AI/reader — gate เดิม (route, businessCommand,
 * resultContract, entityLookup, pipeline) เรียกใช้ frame + capabilityCanAnswer()
 * ก่อนเรียก capability ทุกครั้ง เพื่อไม่ให้คำสำคัญคำเดียวเลือก capability แทน
 * ความหมายทั้งประโยค และไม่ให้ capability ที่ตอบคำถามไม่ได้ถูกเรียก
 */

export type QuestionTopic =
  | "finance-statement" // งบการเงิน/งบดุล/กำไรขาดทุน/กระแสเงินสด (ระดับบริษัท)
  | "finance-cash" // เงินสดคงเหลือ/เงินสดในมือ/ยอดเงินคงเหลือ
  | "finance-aggregate" // สรุปการเงิน/รายรับรายจ่าย/ภาพรวมบัญชี
  | "debt" // หนี้/ลูกหนี้/ยอดค้าง (อาจเจาะจงคู่ค้า)
  | "receipt-evidence" // สลิป/หลักฐานการชำระ
  | "document-single" // เอกสารรายใบ (มีเลขเอกสาร)
  | "document-list" // รายการเอกสาร/ใบแจ้งหนี้รวบรวม
  | "partner-dossier" // ข้อมูล/ข้อความ/แผนที่/ประวัติของคู่ค้ารายเดียว
  | "partner-list" // รายการคู่ค้า/บริษัททั้งหมด
  | "job-list"
  | "material-list"
  | "account-status"
  | "capabilities"
  | "connections"
  | "message-inbox"
  | "system-info" // คำถามเกี่ยวกับ DNA OS เอง/โครงสร้าง/ทะเบียนความสามารถ
  | "general";

export interface QuestionFrame {
  raw: string;
  topic: QuestionTopic;
  party: {
    kind: "self-company" | "named-party" | "visible-all" | "shown-ref" | "none";
    /** ชื่อคู่ค้าที่ระบุในประโยค (หลังคำนำหน้าประเภท เช่น บริษัท/ลูกค้า/คู่ค้า) — ไม่มีชื่อจริง = null ไม่เดา */
    name: string | null;
  };
  scope: "self-company" | "named-party" | "visible-all" | "single-document" | "shown-ref" | "unspecified";
  conditions: {
    wantsAmount: boolean; // เท่าไร/ยอด/คงเหลือ/สรุป → ต้องการยอดเงิน ไม่ใช่รายชื่อ
    wantsList: boolean; // ทั้งหมด/รายการ/ล่าสุด/กี่ราย → ต้องการรายการรวบรวม
    wantsSingle: boolean; // รายเดียว/ฉบับนี้/เปิดดูรายใบ
    period: string | null; // เดือน/ปีที่ระบุจริงในประโยค
  };
  relations: string[];
  desired: "amount" | "list" | "single-document" | "partner-dossier" | "status" | "answer";
}

const STRONG_FINANCE_STATEMENT = /(งบการเงิน|งบดุล|งบกำไร|กำไรขาดทุน|กระแสเงินสด|งบฐานะการเงิน|financial statement)/i;
const CASH_TOPIC = /(เงินสดคงเหลือ|เงินสดในมือ|เงินสดคงอยู่|ยอดเงินคงเหลือ|เงินสดเหลือ|คงเหลือเงินสด|cash balance)/i;
const FINANCE_AGGREGATE = /(สรุปการเงิน|ภาพรวม.*(การเงิน|บัญชี)|สถานะการเงิน|รายรับ|รายจ่าย|การเงินของบริษัท|การเงินรวม|สรุป.*เงิน)/i;
const FINANCE_WEAK = /(การเงิน|ลูกหนี้|หนี้ค้าง|ยอดค้าง|VAT|WHT|ภาษี|ชำระเงิน)/i;
const DEBT_TOPIC = /(หนี้|ลูกหนี้|ยอดค้าง|ค้างชำระ|ค้างจ่าย)/i;
const RECEIPT_TOPIC = /(สลิป|หลักฐาน.*(โอน|จ่าย|รับเงิน)|ใบเสร็จ)/i;
const PARTY_NOUN = /(บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์|บุคคล|นิติบุคคล|ร้าน|ผู้ขาย)/;
const SELF_COMPANY = /(ของบริษัท(นี้|เรา|ฉัน|ผม)?($|\s)|บริษัทของ(ฉัน|เรา|ผม)|บริษัทเรา|บริษัทผม|ในบริษัท|ทั้งบริษัท|ของเราเอง|บัญชีของบริษัท)/;
const SHOWN_REF = /(ฉบับนี้|ใบนี้|รายการนี้|รายนี้|อันนี้|บริษัทนี้|คนนี้|ของมัน|อันนั้น)/;
const LIST_WORDS = /(ทั้งหมด|รายการ|ทุก|ล่าสุด|กี่ราย|กี่รายการ|มีอะไรบ้าง)/;
const AMOUNT_WORDS = /(เท่าไร|เท่าไหร่|คงเหลือ|ยอดเงิน|ยอดรวม|สรุป|เป็นเงิน|มีเงิน)/;
const PERIOD = /(\d{4}-\d{2}|เดือนนี้|เดือนล่าสุด|ปี\s?\d{4}|\d{4})/;
const TRAILING = /\s*(เท่าไร|เท่าไหร่|คงเหลือ|ทั้งหมด|กี่ราย|กี่รายการ|ครับ|ค่ะ|คะ|นะ|จริง|ด้วย|ให้หน่อย|หน่อย|ล่าสุด)\s*$/;

/**
 * คำถาม/อนุภาคประโยค — ประโยคที่มีคำเหล่านี้ไม่ใช่ "ชื่อล้วน"
 * (ใช้ร่วมกับ entityLookup/pipeline เพื่อไม่ให้ประโยคคำถามถูกยิงเป็นคำค้นคู่ค้า)
 * เพิ่ม อะไร/คือ/หมายถึง เพราะภาษาไทยไม่มีช่องว่าง: "ระบบ X คือระบบอะไร"
 * เคยถูกมองเป็นชื่อเดียวทั้งประโยค
 */
const QUESTION_MARKER =
  /(ไหม|หรือไม่|หรือเปล่า|ยังไง|อย่างไร|ทำไม|ที่ไหน|เมื่อไร|เมื่อไหร่|เท่าไร|เท่าไหร่|อะไร|คือ|หมายถึง|ช่วย|อยาก|ต้อง|แล้ว|ครับ|ค่ะ|คะ|นะ|จบ)/;

export function hasQuestionPhrase(text: string): boolean {
  return QUESTION_MARKER.test(String(text ?? ""));
}

/**
 * คำถามเกี่ยวกับตัวระบบเอง (DNA OS) — หัวเรื่องคือระบบ + สิ่งที่ถามคือ
 * ตัวตน/โครงสร้าง/ทะเบียน/ความสามารถ ไม่ใช่ชื่อคู่ค้า ไม่ใช่ตัวเลขธุรกิจ
 * เป็นการอ่านความหมายจากคลาสคำ (ไม่ใช่การดักประโยคตายตัว)
 */
/** หัวเรื่องระบุระบบชัดเจน — ถามอะไรก็ได้เกี่ยวกับตัวมัน */
const SYSTEM_SUBJECT_STRONG = /(ดีเอ็นเอ\s?โอเอส|dna\s?-?\s?os|ระบบปฏิบัติการ|ระบบของระบบ)/i;
/** "ระบบ" เดี่ยว ๆ — นับเฉพาะเมื่อคำถามเป็นเรื่องโครงสร้าง/ทะเบียน/ความสามารถ */
const SYSTEM_SUBJECT_WEAK = /ระบบ/i;
const SYSTEM_ASK = /(อะไร|ทำอะไรได้|ทำอะไรบ้าง|ความสามารถ|โครงสร้าง|สถาปัตยกรรม|โมดูล|ทะเบียน|registry|ประกอบด้วย|ภาพรวม|ทำหน้าที่|ทำงานอย่างไร|มีอะไรบ้าง)/i;
const SYSTEM_STRUCTURE = /(โมดูล|ทะเบียน|registry|ความสามารถ|โครงสร้าง|สถาปัตยกรรม|ขับเคลื่อน|ทำงานอย่างไร|ระบบปฏิบัติการ)/i;

export function looksLikeSystemQuestion(text: string): boolean {
  const t = String(text ?? "").trim();
  if (!t || t.length > 200) return false;
  if (SYSTEM_SUBJECT_STRONG.test(t)) return SYSTEM_ASK.test(t);
  // "ระบบ" ทั่วไปไม่อยากให้ยึดประโยคธุรกิจ (เช่น "ระบบงาน...") — ต้องถาม
  // เรื่องโครงสร้าง/ทะเบียน/ความสามารถของระบบจริง ๆ และไม่มีคำธุรกิจนำ
  if (/(งาน|โครงการ|บัญชี|ลูกค้า|คู่ค้า|เอกสาร|ใบแจ้งหนี้|สลิป|หนี้)/.test(t)) return false;
  return SYSTEM_SUBJECT_WEAK.test(t) && SYSTEM_STRUCTURE.test(t);
}

function cleanName(raw: string): string | null {
  const name = raw.replace(TRAILING, "").replace(/[\s:]+$/, "").trim();
  if (!name || name.length < 2) return null;
  // ส่วนเหลือของหัวข้อการเงิน/คำถามไม่ใช่ชื่อคู่ค้า ("คงเหลือของบริษัท", "ยอดของบริษัท")
  if (/^(คงเหลือ|ยอด|จำนวนเงิน|เงินสด|งบ|การเงิน|ของบริษัท|ของเรา|ของฉัน)/.test(name)) return null;
  if (/^(บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์)$/.test(name)) return null;
  // สรรพนาม/คำอ้างถึงไม่ใช่ชื่อคู่ค้า
  if (/^(นี้|นั้น|เขา|เธอ|มัน|เรา|ฉัน|ผม|ทั้งหมด|รายการ|ล่าสุด)$/.test(name)) return null;
  if (/(นี้|นั้น)$/.test(name) && name.length <= 10 && !/\s/.test(name) && !/[A-Za-z0-9]/.test(name)) return null;
  return name;
}

/** ชื่อคู่ค้าที่ระบุชัดหลังคำนำหน้าประเภท หรือหลังหัวข้อ (ข้อมูล/ข้อความ/แผนที่/หนี้/สลิป ของ …) */
function extractPartyName(text: string): string | null {
  const afterNoun = text.match(new RegExp(`${"(?:บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์|บุคคล|นิติบุคคล)"}\\s+([^\\s].*)$`));
  if (afterNoun) {
    const n = cleanName(cutAtClauseBoundary(afterNoun[1]));
    if (n) return n;
  }
  const afterTopic = text.match(/^(?:แสดง|เปิด|ดู|ขอดู|ขอ|ค้นหา|หา)?\s*(?:ประวัติ|ไทม์ไลน์|ข้อมูล|โปรไฟล์|รายละเอียด|ข้อความ|แผนที่|พิกัด|หนี้|ยอดค้าง|สลิป|หลักฐานการชำระเงิน)\s*(?:ของ|:)?\s*(.+)$/);
  if (afterTopic) {
    const rest = afterTopic[1].replace(/^(?:บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์|บุคคล|นิติบุคคล)\s+/, "");
    const n = cleanName(cutAtClauseBoundary(rest));
    if (n && !LIST_WORDS.test(n)) return n;
  }
  return null;
}

/**
 * MULTI-COMPONENT (owner 2026-12-11): คำถามหนึ่งประโยคมีได้หลายองค์ประกอบ
 * ("ขอดูหนี้ของ X และเอกสารทั้งหมดของเขา") — ตัวเชื่อมที่ตามด้วยคำบอกหัวข้อใหม่
 * คือขอบเขตอนุประโยค · ชื่อที่จับได้ต้องหยุดที่ขอบเขตนี้ ไม่กลืนวลีที่สองเป็นชื่อ
 */
const NEW_CLAUSE_CUE =
  /(เอกสาร|ใบแจ้งหนี้|ใบเสร็จ|ใบเสนอราคา|ใบสั่งซื้อ|ใบส่งของ|สลิป|หลักฐาน|งาน|โครงการ|วัสดุ|คู่ค้า|บริษัท|ลูกค้า|หนี้|ยอด|สรุป|การเงิน|เงินสด|ประวัติ|ไทม์ไลน์|ข้อความ|แผนที่|พิกัด|ข้อมูล|ดู|ขอดู|แสดง|เปิด|ค้นหา)/;

function isNewClause(rest: string): boolean {
  // ดูเฉพาะ "หัว" ของอนุประโยคถัดไป (ถึงตัวเชื่อมตัวถัดไป) — ไม่ให้คำในอนุประโยค
  // ที่สองทำให้ตัดผิดกลางชื่อ เช่น "DNA OS Construction Co., Ltd. และรายการงาน"
  const head = String(rest ?? "").split(/(?:และ|หรือ|แล้ว|,|;)/)[0].trim();
  return head.length >= 2 && NEW_CLAUSE_CUE.test(head);
}

function cutAtClauseBoundary(value: string): string {
  const m = value.match(/(และ|หรือ|แล้ว|กับ)/);
  if (!m || m.index === undefined) return value;
  const after = value.slice(m.index + m[0].length).trim();
  if (!isNewClause(after)) return value;
  return value.slice(0, m.index).trim();
}

export function splitQuestionClauses(text: string): string[] {
  const source = String(text ?? "").trim();
  if (!source) return [];
  const clauses: string[] = [];
  let clauseStart = 0;
  const re = /(และ|หรือ|แล้ว|กับ|,|;)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(source))) {
    const before = source.slice(clauseStart, m.index).trim();
    const after = source.slice(m.index + m[0].length).trim();
    // "และ/หรือ/แล้ว" เป็นตัวเชื่อมอนุประโยคจริง — ส่วน "กับ", ",", ";" มักอยู่
    // ในชื่อนิติบุคคล ("Co., Ltd.", "ก กับ ข") จึงแยกเฉพาะเมื่อตามด้วยหัวข้อใหม่
    const hard = m[1] === "และ" || m[1] === "หรือ" || m[1] === "แล้ว";
    const boundary = hard ? after.length >= 2 : isNewClause(after);
    if (boundary && before) {
      clauses.push(before);
      clauseStart = m.index + m[0].length;
    }
  }
  const tail = source.slice(clauseStart).trim();
  if (tail) clauses.push(tail);
  return clauses;
}

/** อนุประโยคที่อ้างถึงรายที่พูดถึงก่อนหน้า ("ของเขา", "รายนั้น") */
const CONTINUATION = /^(?:ของ(?:เขา|มัน|รายนี้|รายนั้น|บริษัทนี้|คนนี้|เรา|ฉัน|ผม)|ด้วย|ดังกล่าว|ทั้งหมดของ)/;

export interface QuestionComponent {
  raw: string;
  frame: QuestionFrame;
}

export interface ParsedQuestion {
  raw: string;
  components: QuestionComponent[];
}

/**
 * แยกคำถามเป็นองค์ประกอบตามความหมาย โดยใช้ frame เดิมต่ออนุประโยค
 * (ไม่ใช่การจำแนกประโยคตายตัว): แต่ละ component มี topic/party/scope/desired
 * ของตัวเอง และอนุประโยคต่อเนื่องจะสืบทอดตัวตนจากองค์ประกอบก่อนหน้า
 */
export function parseQuestion(message: string): ParsedQuestion {
  const raw = String(message ?? "").trim();
  const clauses = splitQuestionClauses(raw);
  const components: QuestionComponent[] = [];
  let previous: QuestionFrame | null = null;
  for (const clause of clauses) {
    let frame = parseQuestionFrame(clause);
    if (previous && frame.party.kind === "none" && previous.party.name && CONTINUATION.test(clause)) {
      frame = { ...frame, party: previous.party, scope: previous.scope };
    }
    components.push({ raw: clause, frame });
    previous = frame;
  }
  return { raw, components };
}

export function parseQuestionFrame(message: string): QuestionFrame {
  const text = (message ?? "").trim();
  const partyName = extractPartyName(text);
  const shownRef = SHOWN_REF.test(text);
  const selfCompany = !partyName && (SELF_COMPANY.test(text) || /(งบการเงิน|งบดุล|กระแสเงินสด|เงินสดคงเหลือ)/.test(text) && PARTY_NOUN.test(text));
  const wantsAmount = AMOUNT_WORDS.test(text);
  const wantsList = LIST_WORDS.test(text);
  const period = text.match(PERIOD)?.[1] ?? null;

  const partyKind: QuestionFrame["party"]["kind"] = partyName
    ? "named-party"
    : shownRef
      ? "shown-ref"
      : selfCompany
        ? "self-company"
        : wantsList
          ? "visible-all"
          : "none";

  let topic: QuestionTopic = "general";
  const docToken = text.match(/\b([A-Za-z]{1,6}(?:-[A-Za-z0-9]+){1,4})\b/)?.[1] ?? null;
  const docHead = /(เปิด|ดู|แสดง|โชว์).*(ใบแจ้งหนี้|ใบเสร็จ|ใบเสนอราคา|ใบสั่งซื้อ|ใบส่งของ|ใบส่งสินค้า|ใบสำคัญจ่าย|ใบทวง|ใบติดตามหนี้)/.test(text);
  if ((docHead || docToken) && !STRONG_FINANCE_STATEMENT.test(text) && !CASH_TOPIC.test(text)) {
    topic = "document-single";
  } else if (STRONG_FINANCE_STATEMENT.test(text) || CASH_TOPIC.test(text)) {
    topic = /(งบการเงิน|งบดุล|งบกำไร|กำไรขาดทุน|กระแสเงินสด)/.test(text) ? "finance-statement" : "finance-cash";
  } else if (FINANCE_AGGREGATE.test(text)) {
    topic = "finance-aggregate";
  } else if (DEBT_TOPIC.test(text)) {
    topic = "debt";
  } else if (RECEIPT_TOPIC.test(text)) {
    topic = "receipt-evidence";
  } else if (FINANCE_WEAK.test(text)) {
    topic = "finance-aggregate";
  }

  // คำถามเกี่ยวกับตัวระบบเอง (DNA OS) — ตอบจากทะเบียน/โครงสร้างของระบบ
  // ไม่ใช่ข้อมูลคู่ค้า และไม่ส่งต่อไป AI
  if (topic === "general" && !partyName && looksLikeSystemQuestion(text)) {
    topic = "system-info";
  }

  if (
    topic === "general" && !partyName &&
    /(ข้อความ|กล่องข้อความ|แชท|สอบถามราคา)/.test(text) &&
    /(เข้ามา|ล่าสุด|วันนี้|ตอบกลับ|ทั้งหมด|รายการ|มีอะไร)/.test(text) &&
    !/^(ส่ง|ตอบ|ลบ|แก้ไข)ข้อความ/.test(text)
  ) {
    topic = "message-inbox";
  }

  const relations: string[] = [];
  if (partyName && (topic.startsWith("finance") || topic === "debt" || topic === "receipt-evidence")) {
    relations.push("named-party-finance-via-documents");
  }
  if (selfCompany && topic.startsWith("finance")) relations.push("self-company-finance-summary");

  let scope: QuestionFrame["scope"] = "unspecified";
  if (partyName) scope = "named-party";
  else if (shownRef) scope = "shown-ref";
  else if (selfCompany) scope = "self-company";
  else if (wantsList) scope = "visible-all";

  // เอกสารรายใบ/คู่ค้ารายเดียวชนะเฉพาะเมื่อไม่มีหัวข้อการเงินที่แข็งกว่าคุมประโยค
  if (topic === "general" || topic === "finance-aggregate") {
    if (/(ประวัติ|ไทม์ไลน์|ข้อมูล|โปรไฟล์|รายละเอียด|ข้อความ|แผนที่|พิกัด)/.test(text) && partyName) {
      if (topic === "general") topic = "partner-dossier";
    } else if (wantsList && PARTY_NOUN.test(text) && topic === "general") {
      topic = "partner-list";
    } else if (wantsList && /งาน|โครงการ/.test(text) && topic === "general") {
      topic = "job-list";
    } else if (wantsList && /(วัสดุ|material)/i.test(text) && topic === "general") {
      topic = "material-list";
    } else if (wantsList && /(เอกสาร|document)/i.test(text) && topic === "general") {
      // topic ที่ประกาศไว้อยู่แล้วแต่เดิมไม่มีตัวสร้าง — เปิดใช้ตามความหมาย
      topic = "document-list";
    }
  }

  const desired: QuestionFrame["desired"] =
    topic === "document-single" ? "single-document"
    : topic.startsWith("finance") || topic === "debt" ? (partyName ? "partner-dossier" : "amount")
    : topic === "partner-dossier" ? "partner-dossier"
    : wantsList ? "list"
    : "answer";

  return {
    raw: text,
    topic,
    party: { kind: partyKind, name: partyName },
    scope,
    conditions: { wantsAmount, wantsList, wantsSingle: !!partyName || shownRef, period },
    relations,
    desired,
  };
}

export interface CapabilityVerdict {
  adequate: boolean;
  reason: string;
  alternative?: string;
}

/**
 * ตรวจก่อนเรียกใช้จริง: capability นี้ให้ข้อมูลที่ตอบสิ่งที่ผู้ใช้ถามได้หรือไม่
 * (อิงชนิดข้อมูลที่ reader เดิมคืนจริง ไม่ใช่คำในประโยค)
 *  - finance-summary (proxy /api/admin/finance-summary): ยอดรวมระดับบริษัทจาก
 *    canonical docs + payment_allocations + company_debt_current + expenses +
 *    financial_statements (cash_verified/cash_basis) — ตอบงบ/เงินสดระดับบริษัทจริง
 *    แต่ไม่ตอบยอดเจาะจงคู่ค้า (ต้องประกอบจาก dossier ที่กรองหนี้ด้วย document_id)
 *  - partner.list: แถว companies เท่านั้น — ไม่มีตัวเลขเงินใด ๆ
 *  - debt.list: ยอดหนี้ตาม invoice_payment_summary ในขอบเขตที่มองเห็น — ไม่ใช่เงินสด
 *  - receipt.list: หลักฐานรับเงินรายแถว — ไม่ใช่ยอดคงเหลือ
 */
export function capabilityCanAnswer(frame: QuestionFrame, command: string): CapabilityVerdict {
  const t = frame.topic;
  const named = frame.party.kind === "named-party";
  const self = frame.party.kind === "self-company" || frame.scope === "self-company";

  if (command === "finance.summary") {
    if (t === "finance-statement" || t === "finance-cash" || t === "finance-aggregate") {
      if (named) return { adequate: false, reason: "finance.summary เป็นยอดรวมระดับบริษัท ไม่เจาะจงคู่ค้ารายที่ระบุ", alternative: "partner-dossier" };
      return { adequate: true, reason: "finance-summary คืน financial_statements (cash_verified/cash_basis) + totals จาก canonical จริง" };
    }
    return { adequate: false, reason: "คำถามไม่ใช่เรื่องการเงินรวมระดับบริษัท" };
  }

  if (command === "partner.list") {
    if (t === "partner-list" && frame.desired === "list") return { adequate: true, reason: "ต้องการรายการคู่ค้า/บริษัทที่มองเห็น" };
    if (t.startsWith("finance") || t === "debt") {
      return {
        adequate: false,
        reason: "partner.list คืนเฉพาะแถวบริษัท ไม่มีงบการเงิน ยอดเงินสด หรือยอดหนี้ — ตอบคำถามการเงินไม่ได้",
        alternative: named ? "partner-dossier" : "finance.summary",
      };
    }
    return { adequate: false, reason: "ประโยคไม่ได้ขอรายการคู่ค้า/บริษัท" };
  }

  if (command === "debt.list" || command === "debt.all" || command === "invoice.list") {
    if (t === "debt" && !named && frame.desired !== "partner-dossier") return { adequate: true, reason: "ต้องการยอดหนี้/รายการหนี้ในขอบเขตที่มองเห็น" };
    if (named) return { adequate: false, reason: "รายการหนี้รวมไม่เจาะจงคู่ค้ารายที่ระบุ — ต้องกรองด้วย document_id ของคู่ค้ารายนั้น (dossier)", alternative: "partner-dossier" };
    if (t === "finance-cash" || t === "finance-statement") return { adequate: false, reason: "ยอดหนี้ไม่ใช่เงินสดคงเหลือ/งบการเงิน", alternative: "finance.summary" };
    return { adequate: false, reason: "คำถามไม่ใช่เรื่องหนี้/ใบแจ้งหนี้รวบรวม" };
  }

  if (command === "receipt.list") {
    if (t === "receipt-evidence" && !named) return { adequate: true, reason: "ต้องการหลักฐานการชำระเงินของบัญชีนี้" };
    if (named) return { adequate: false, reason: "สลิปของคู่ค้ารายที่ระบุต้องประกอบจาก dossier ความสัมพันธ์ (receipts ของรายนั้น)", alternative: "partner-dossier" };
    if (t.startsWith("finance")) return { adequate: false, reason: "หลักฐานรายแถวไม่ใช่ยอดเงินสดคงเหลือ/งบการเงิน", alternative: "finance.summary" };
    return { adequate: false, reason: "คำถามไม่ใช่เรื่องหลักฐานการชำระ" };
  }

  if (command === "material.list") {
    return t === "material-list"
      ? { adequate: true, reason: "ต้องการรายการประเภทวัสดุ" }
      : { adequate: false, reason: "คำถามไม่ใช่เรื่องวัสดุ/สินค้า" };
  }

  if (command === "job.list") {
    return t === "job-list"
      ? { adequate: true, reason: "ต้องการรายการงาน/โครงการ" }
      : { adequate: false, reason: "คำถามไม่ใช่เรื่องงาน/โครงการ" };
  }

  if (command === "document.list") {
    if (t.startsWith("finance")) return { adequate: false, reason: "รายการเอกสารดิบไม่ตอบยอดงบการเงิน/เงินสด", alternative: "finance.summary" };
    return { adequate: true, reason: "ต้องการรายการเอกสารรวบรวม" };
  }

  if (command === "partner.timeline" || command === "partner.dossier") {
    if (named) return { adequate: true, reason: "ข้อมูล/หนี้/การชำระ/ข้อความของคู่ค้ารายที่ระบุ ประกอบจากความสัมพันธ์ document_id จริง" };
    return { adequate: false, reason: "ไม่มีชื่อคู่ค้ารายเดียวในประโยค — ไม่เดาราย" };
  }

  if (command === "document.single") {
    if (t.startsWith("finance")) return { adequate: false, reason: "เอกสารรายใบไม่ตอบยอดรวมงบการเงิน/เงินสด", alternative: "finance.summary" };
    if (t === "partner-list" || t === "job-list" || t === "material-list") return { adequate: false, reason: "ต้องการรายการรวบรวม ไม่ใช่เอกสารรายใบ" };
    if (t === "debt" && named) return { adequate: false, reason: "ยอดหนี้รายคู่ค้าต้องประกอบจาก dossier ไม่ใช่เอกสารรายใบ", alternative: "partner-dossier" };
    if (t === "document-single" || frame.party.kind === "shown-ref") return { adequate: true, reason: "เปิดเอกสารรายใบตามเลขเอกสาร/บริบทที่แสดงอยู่" };
    return { adequate: false, reason: "ประโยคไม่ได้ขอเอกสารรายใบ" };
  }

  return { adequate: true, reason: "ไม่มีข้อห้ามเฉพาะใน frame — ใช้เส้นทางเดิม" };
}

export const isFinanceFrame = (f: QuestionFrame): boolean =>
  f.topic === "finance-statement" || f.topic === "finance-cash" || f.topic === "finance-aggregate";
