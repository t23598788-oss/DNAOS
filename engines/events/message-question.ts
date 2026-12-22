/**
 * MESSAGE QUESTION → EVIDENCE (ทุกช่องทางเดียวกัน)
 *
 * กล่องคำสั่งในหน้าอ่านข้อความไม่ได้ตอบด้วยผลการจำแนกทั้งชุด แต่ต้องเข้าใจ
 * "คำถามจริง" ก่อนเลือกว่าจะตรวจอะไร:
 *   - ถามว่าบันทึกเป็นค่าใช้จ่ายแล้วหรือยัง → ตรวจรายการค่าใช้จ่ายจริงใน
 *     ขอบเขตของบัญชี (company_expenses → receipt_documents → companies)
 *   - ถามว่าใครส่ง/เกี่ยวกับบริษัทไหน → ใช้ผลเชื่อมโยงต้นทางที่มีแถวจริง
 *   - ถามว่าต้องทำอะไร/ต้องตอบกลับไหม → ใช้ผลจำแนกเฉพาะเรื่องนั้น
 *   - ถามว่าปลอดภัยไหม/มีข้อมูลอ่อนไหวไหม → ใช้ผลปิดข้อมูลอ่อนไหว
 *   - ถามสรุป → สรุปจากผู้ส่ง หัวเรื่อง เนื้อหา และสิ่งที่อ้างเท่านั้น
 *
 * ไฟล์นี้เป็น interpreter + scoped reader กลาง ไม่ผูกกับ Gmail และไม่ได้
 * สร้างเครื่องยนต์เฉพาะช่องทาง · ไม่เขียน DB · ไม่เดาความสัมพันธ์
 */
import type { DataScope } from "@/core/authority/data-scope";
import { scopeCanReadTenantData } from "@/core/authority/data-scope";
import { getVisibleCompanyIds, supabaseAdmin } from "@/services/supabase/queries";

export type MessageQuestionIntent =
  | "expense-recorded"
  | "payment-status"
  | "sender"
  | "action"
  | "safety"
  | "summary"
  | "general";

const EXPENSE_TOPIC = /(ค่าใช้จ่าย|รายจ่าย|ต้นทุน|ภาษีซื้อ|ลงบัญชี|บันทึก.*(บิล|ใบกำกับ|จ่าย)|expense)/i;
const EXPENSE_RECORD_ASK = /(บันทึก|ลงบัญชี|ขึ้นบัญชี|มีในระบบ|ในระบบ|หรือยัง|แล้วหรือยัง|แล้วไหม|ถูกบันทึก|ตรวจสอบ.*(บันทึก|มี))/i;
const PAYMENT_TOPIC = /(ชำระ|จ่ายเงิน|โอนเงิน|โอน|สลิป|ใบเสร็จ|หลักฐาน|ใบแจ้งหนี้|invoice|payment)/i;
const SENDER_TOPIC = /(ใครส่ง|ผู้ส่ง|มาจาก|จากใคร|บริษัทอะไร|ผู้รับ|ถึงใคร)/i;
const ACTION_TOPIC = /(ต้องทำ|ต้องตอบ|ต้องดำเนินการ|ตอบกลับ|ดำเนินการต่อ|action)/i;
const SAFETY_TOPIC = /(ปลอดภัย|น่าสงสัย|หลอกลวง|ฟิชชิง|สแปม|spam|phishing|otp|รหัส|ข้อมูลอ่อนไหว)/i;
const SUMMARY_TOPIC = /(สรุป|ภาพรวม|คืออะไร|เกี่ยวกับอะไร|เนื้อหา|ใจความ)/i;

/** อ่านเจตนาของคำถามจากคำที่ใช้จริง — ไม่ใช่การจำแนกข้อความทั้งฉบับ */
export function interpretMessageQuestion(text: string): MessageQuestionIntent {
  const q = String(text ?? "").trim();
  if (!q) return "general";
  // ถามว่าบันทึกเป็นค่าใช้จ่าย "แล้วหรือยัง" เท่านั้น — คำถามที่เพียงพูดถึง
  // ค่าใช้จ่ายในเนื้อหาอีเมลไม่ถือเป็นคำถามเรื่องการบันทึก
  if (EXPENSE_TOPIC.test(q) && EXPENSE_RECORD_ASK.test(q)) return "expense-recorded";
  if (SAFETY_TOPIC.test(q)) return "safety";
  if (ACTION_TOPIC.test(q)) return "action";
  if (SENDER_TOPIC.test(q)) return "sender";
  if (PAYMENT_TOPIC.test(q)) return "payment-status";
  if (SUMMARY_TOPIC.test(q)) return "summary";
  return "general";
}

/**
 * คำถามต่อเนื่องที่พิมพ์ในหน้าข้อความเดิม (เช่น "แล้วบันทึกหรือยัง") —
 * ต้องคงบริบทเดิม ไม่ตกไปเส้นทางคำสั่งทั่วไปของ Workspace
 */
const FOLLOW_UP = /^(แล้ว|ต่อ|เมื่อกี้|อันนี้|รายการนี้|อันนั้น|จากที่|สรุปแล้ว|ใช่ไหม|จริงไหม|ยังไงต่อ|ต่อเลย)/;

export function isMessageFollowUp(text: string): boolean {
  const q = String(text ?? "").trim();
  if (!q) return false;
  if (FOLLOW_UP.test(q)) return true;
  return q.length <= 40 && /(หรือยัง|แล้วหรือยัง|หรือไม่|ไหม|มั้ย|หรือเปล่า|เท่าไร|เท่าไหร่)/.test(q);
}

const AMOUNT_PATTERN = /(?:฿\s*(\d[\d,]*(?:\.\d{1,2})?)|(\d[\d,]*(?:\.\d{1,2})?)\s*(?:บาท|thb|฿))/gi;

/** ยอดเงินที่ปรากฏในข้อความ (ใช้เป็นหลักฐานจับคู่รายการจริงเท่านั้น) */
export function extractAmounts(text: string): number[] {
  const found = new Set<number>();
  for (const match of String(text ?? "").matchAll(AMOUNT_PATTERN)) {
    const raw = (match[1] ?? match[2] ?? "").replace(/,/g, "");
    const value = Number(raw);
    if (Number.isFinite(value) && value > 0) found.add(Math.round(value * 100) / 100);
  }
  return [...found];
}

export interface ExpenseEvidenceQuery {
  amounts: number[];
  /** เลขที่ใบกำกับ/เลขอ้างอิงที่พบในข้อความ */
  references: string[];
}

export interface ExpenseEvidenceRow {
  id: string;
  date: string | null;
  vendor: string | null;
  amount: number | null;
  documentType: string | null;
  reference: string | null;
}

export type ExpenseEvidenceOutcome =
  | {
      status: "ok";
      /** จำนวนบริษัทที่บัญชีนี้มองเห็นจริง */
      companyCount: number;
      /** จำนวนแถวค่าใช้จ่ายที่ตรวจในขอบเขตนี้ */
      checked: number;
      matches: ExpenseEvidenceRow[];
      matchedBy: "amount" | "reference" | "none";
    }
  | { status: "denied"; reason: string };

type ExpenseRow = {
  id?: unknown;
  document_type?: unknown;
  amount?: unknown;
  amount_pre_vat?: unknown;
  vendor_name?: unknown;
  expense_date?: unknown;
  tax_invoice_no?: unknown;
  receipt_document_id?: unknown;
};

function asNumber(value: unknown): number | null {
  const n = typeof value === "number" ? value : Number(String(value ?? ""));
  return Number.isFinite(n) ? n : null;
}

/**
 * ตรวจรายการค่าใช้จ่ายจริงตามสิทธิ์ของบัญชี:
 * company_expenses ไม่มี organization_id ของตัวเอง — แถวจะถูกนับเฉพาะเมื่อ
 * โยงกับ receipt_documents ของบริษัทที่บัญชีนี้มองเห็นได้ (กลไกเดียวกับ
 * accountFinance) · platform scope เห็นได้ตามนิยามของ platform เท่านั้น
 */
export async function readExpenseEvidence(
  scope: DataScope | null | undefined,
  query: ExpenseEvidenceQuery,
): Promise<ExpenseEvidenceOutcome> {
  if (!scope || !scopeCanReadTenantData(scope)) {
    return { status: "denied", reason: "ไม่มีขอบเขตข้อมูลที่ยืนยันแล้วสำหรับอ่านรายการค่าใช้จ่าย" };
  }

  let scopedReceiptIds: Set<string> | null = null;
  let companyCount = 0;
  try {
    const visible = await getVisibleCompanyIds(scope);
    if (visible !== null) {
      companyCount = visible.size;
      // ไม่มีบริษัทของบัญชีนี้ = ไม่มีรายการให้ตรวจ (ไม่ใช่ยอดทั้งระบบ)
      if (visible.size === 0) {
        return { status: "ok", companyCount: 0, checked: 0, matches: [], matchedBy: "none" };
      }
      const { data: receiptRows, error } = await supabaseAdmin()
        .from("receipt_documents")
        .select("id")
        .in("customer_company_id", [...visible]);
      if (error) return { status: "denied", reason: "อ่านหลักฐานสลิปของบัญชีนี้ไม่ได้" };
      scopedReceiptIds = new Set(
        (receiptRows ?? []).map((row: { id?: unknown }) => String(row.id ?? "")).filter(Boolean),
      );
    }
  } catch {
    return { status: "denied", reason: "อ่านขอบเขตบริษัทของบัญชีนี้ไม่ได้" };
  }

  const { data, error } = await supabaseAdmin()
    .from("company_expenses")
    .select("id, document_type, amount, amount_pre_vat, vendor_name, expense_date, tax_invoice_no, receipt_document_id")
    .order("expense_date", { ascending: false })
    .limit(1000);
  if (error) return { status: "denied", reason: "อ่านรายการค่าใช้จ่ายของบัญชีนี้ไม่ได้" };

  const rows = (data ?? []) as ExpenseRow[];
  const scoped = scopedReceiptIds
    ? rows.filter((row) => Boolean(row.receipt_document_id) && scopedReceiptIds!.has(String(row.receipt_document_id)))
    : rows;

  const amounts = query.amounts.filter((n) => Number.isFinite(n) && n > 0);
  const references = query.references
    .map((ref) => String(ref ?? "").trim().toLowerCase())
    .filter((ref) => ref.length >= 4);

  const byAmount = scoped.filter((row) => {
    if (amounts.length === 0) return false;
    const values = [asNumber(row.amount), asNumber(row.amount_pre_vat)].filter(
      (n): n is number => n !== null,
    );
    return values.some((value) => amounts.some((want) => Math.abs(value - want) < 0.01));
  });

  const byReference = references.length === 0
    ? []
    : scoped.filter((row) => {
        const reference = String(row.tax_invoice_no ?? "").trim().toLowerCase();
        return Boolean(reference) && references.some((ref) => reference.includes(ref) || ref.includes(reference));
      });

  const chosen = byAmount.length > 0 ? byAmount : byReference;
  const matchedBy = byAmount.length > 0 ? "amount" : byReference.length > 0 ? "reference" : "none";

  return {
    status: "ok",
    companyCount,
    checked: scoped.length,
    matchedBy,
    matches: chosen.slice(0, 10).map((row) => ({
      id: String(row.id ?? ""),
      date: typeof row.expense_date === "string" ? row.expense_date : null,
      vendor: typeof row.vendor_name === "string" && row.vendor_name.trim() ? row.vendor_name.trim() : null,
      amount: asNumber(row.amount),
      documentType: typeof row.document_type === "string" ? row.document_type : null,
      reference: typeof row.tax_invoice_no === "string" && row.tax_invoice_no.trim() ? row.tax_invoice_no.trim() : null,
    })),
  };
}

/** เลขที่อ้างอิงที่ตรวจได้จากหัวเรื่อง/เนื้อหา (ใช้จับคู่กับค่าใช้จ่ายเท่านั้น) */
export function extractReferences(text: string): string[] {
  const found = new Set<string>();
  const patterns = [
    /(?:เลขที่|invoice\s*(?:no\.?|number)?|ใบกำกับ(?:ภาษี)?เลขที่|reference|ref\.?|transaction\s*id|หมายเลข)[\s:#]*([A-Za-z0-9][A-Za-z0-9\-/]{3,})/gi,
  ];
  for (const pattern of patterns) {
    for (const match of String(text ?? "").matchAll(pattern)) {
      const value = String(match[1] ?? "").trim();
      if (value.length >= 4) found.add(value);
    }
  }
  return [...found].slice(0, 5);
}
