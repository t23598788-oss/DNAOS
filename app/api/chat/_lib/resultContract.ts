/**
 * buildChatResult — RESPONSE CONTRACT (owner spec 2026-09-25 BUSINESS RESULT
 * PRESENTATION) + owner step "ui-baseline-workspace-2026-10-08" ข้อ 3–4:
 *   คำสั่งอ่าน (document.list, partner.find, partner.timeline) วิ่งผ่าน
 *   engines/validation/dispatcher#dispatch — registry gate + input validation
 *   + Rule-72 confirmation gate ของคำสั่งนั้น ๆ (อ่านล้วน ไม่มีเส้นทางเขียน)
 *   เอกสารอ่านจาก getDocumentDetail() → document_versions → document_artifacts
 *   (version snapshot ต้นฉบับ — ห้าม generateDoc() ทดแทนไฟล์ต้นฉบับ)
 *   finance_summary ยังคงอ่านผ่าน /api/admin/finance-summary (route อ่าน
 *   ที่ requireAuth เดิม — ไม่มีคำสั่ง finance ใน registry จึงยังไม่ผ่าน
 *   dispatcher · ไม่ใช่เส้นทางเขียนข้อมูล)
 *   confirmation/doc_html → board fields เดิม ไม่เปลี่ยน
 */
import type { ChatResult, ResultField, ResultSectionLike, ResultTable } from "./chatResultTypes";
import type { DisplayBlock, MediaBlockItem } from "@/presentation/business-display/businessDisplayModel";
import { sectionsToBlocks } from "./chatResultTypes";
import { formatMoney, type DocumentType } from "@/engines/documents/document-editor";
import { DOC_LABELS } from "@/engines/documents/engine";
import { dispatch } from "@/engines/validation/dispatcher";
import { partnerDossierFromReads } from "./partnerDossierResult";
import { connectionPanelBlocks } from "./connectionPanelResult";
import { getRecentAccountDocuments } from "@/services/canonical/document-list";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { A4_PAGE, countA4Sheets, renderA4FromStored } from "@/engines/documents/a4-master";
import type { DocData } from "@/engines/documents/types";
import { getDocumentDetail } from "@/services/canonical/document-detail";
import { capabilityCanAnswer, isFinanceFrame, parseQuestionFrame } from "./questionFrame";
import { accountFinanceResult } from "./accountFinance";
import { currentDataScope } from "@/core/authority/data-scope-context";
import type { CanonicalDocumentDetail } from "@/services/canonical/read-model";
import { getJobs, getPartnerLocations } from "@/services/supabase/queries";
import { emitExecutionEvent } from "@/core/runtime/trace";
// คำถาม "บัญชีของฉันเชื่อมต่อกับอะไรไว้แล้วบ้าง" อ่านสถานะจริงด้วยกลไกเดิมของ
// หน้า /workspace/plugins — ฟังก์ชันอ่าน (read-only) ชุดเดียวกับที่ pipeline ใช้:
// loadConnectors + listOwnedPlatformAccounts/getOwnedKodchatAccount/
// getOwnedPlatformAccount (บัญชีของเจ้าของเอง) + ตรวจ LINE verified.
// ช่องทางนี้ไม่ผ่าน AI/Regex ใหม่: เป็นข้อมูลบัญชีอ่านตรงแบบเดียวกับ job/document.
import { loadConnectors } from "@/core/connector-loader";
import { listOwnedPlatformAccounts, getOwnedPlatformAccount } from "@/engines/connect/platformAccounts";
import { getOwnedKodchatAccount } from "@/engines/connect/kodchatAccounts";
import { supabaseAdmin } from "@/services/supabase/queries";
import { CAPABILITIES, TOOLS } from "@/plugins/capabilities";

// ── intent matchers (pure function ตรวจ/ทดสอบง่าย — เรียกจาก buildChatResult เท่านั้น) ──

function isFinanceIntent(message: string): boolean {
  // อ่านทั้งประโยคผ่าน frame เดิมแทนการจับคำการเงินคำเดียว: หนี้/เอกสารรายใบที่มี
  // คำการเงินปนไม่ใช่ "สรุปการเงินระดับบริษัท" โดยอัตโนมัติ
  const f = parseQuestionFrame(message);
  if (f.topic === "document-single") return false;
  if (isFinanceFrame(f) && capabilityCanAnswer(f, "finance.summary").adequate) return true;
  // วลีเดิมที่ไม่มีในเฟรมหลัก (VAT/WHT/ภาษีล้วน) ยังคงเป็น finance aggregate เดิม
  return /(VAT|WHT|ภาษี|รายรับ|รายจ่าย)/i.test(message) && !f.party.name;
}

const DOC_KEYWORDS: [RegExp, DocumentType][] = [
  [/ใบแจ้งหนี้/, "invoice"],
  [/ใบรับเงิน|ใบเสร็จ/, "receipt"],
  [/ใบเสนอราคา/, "quotation"],
  [/ใบสั่งซื้อ/, "purchase_order"],
  [/ใบส่งของ|ใบส่งสินค้า/, "delivery_order"],
  [/ใบสำคัญจ่าย/, "payment_voucher"],
  [/ใบติดตามหนี้|ใบทวง/, "debt_notice"],
];

export function documentIntentType(message: string): DocumentType | null {
  if (!/(เปิด|ดู|โชว์|แสดง|ออกรายงาน)/.test(message)) return null;
  for (const [re, type] of DOC_KEYWORDS) if (re.test(message)) return type;
  return null;
}

// หัวข้อคำถามของคู่ค้ารายเดียว — วลีประวัติ/ไทม์ไลน์เดิม + วลีเชื้อเชิญประโยคเดียวกัน
// ที่ pipeline/company-info ใช้อยู่แล้ว (ข้อมูล|โปรไฟล์|รายละเอียด|ข้อความ|แผนที่|พิกัด
// + noun คู่ค้า) — แก้เฉพาะจุดเรียกเดิมให้เปิด dossier ของ timelineResult แทนที่จะ
// ตอบข้อความล้วน ไม่สร้าง classifier ใหม่และไม่แตะเอกสารรายใบ/list
const DOSSIER_TOPIC = /(ประวัติ|ไทม์ไลน์|ข้อมูล|โปรไฟล์|รายละเอียด|ข้อความ|แผนที่|พิกัด)/;
const DOSSIER_NOUN = /(บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์|บุคคล|นิติบุคคล)/;

export function partnerDossierIntentName(message: string): string | null {
  const text = message.trim();
  if (!text || text.length > 120) return null;
  // งบการเงิน/เงินสดระดับบริษัท (ไม่มีชื่อคู่ค้ารายเดียวชัด) ไม่ใช่คำขอ dossier —
  // frame เป็นผู้ตัดสินก่อน ไม่ให้คำว่า "บริษัท" ดึงเข้า partner lookup
  const frame = parseQuestionFrame(text);
  if (frame.topic === "message-inbox") return null;
  if (isFinanceFrame(frame) && !frame.party.name) return null;
  if (capabilityCanAnswer(frame, "partner.dossier").adequate === false && frame.party.kind === "none") return null;
  // เอกสารรายใบ/รายการรวบรวมเป็นเจ้าของของ documentResult/businessCommand เดิม
  if (documentIntentType(message) && documentNumberFromMessage(message)) return null;
  if (/(ทั้งหมด|รายการ|ล่าสุด|กี่ราย|กี่รายการ)/.test(text) && !DOSSIER_TOPIC.test(text)) return null;
  const m = text.match(/^(?:แสดง|เปิด|ดู|ขอดู|ขอ|ค้นหา|หา)?\s*(?:(?:ประวัติ|ไทม์ไลน์|ข้อมูล|โปรไฟล์|รายละเอียด|ข้อความ|แผนที่|พิกัด)\s*(?:ของ|:)?\s*)?(?:บริษัท|ลูกค้า|คู่ค้า|พาร์ทเนอร์)?\s*(.+)$/);
  if (!DOSSIER_TOPIC.test(text) && !DOSSIER_NOUN.test(text)) return null;
  if (!m) return null;
  const name = m[1].replace(/\s*(จริง|ด้วย|นะ|ครับ|ค่ะ|คะ|ให้หน่อย|หน่อย)\s*$/, "").trim();
  if (!name || name.length < 2) return null;
  // คำอ้างถึงรายการที่แสดงอยู่ไม่ใช่ชื่อคู่ค้า — ปล่อยให้ follow-up ใน route จัดการ
  if (/^(รายนี้|บริษัทนี้|คนนี้|อันนี้|ฉบับนี้|ใบนี้|รายการนี้|นี้|นั้น|เขา|เธอ|มัน)$/.test(name)) return null;
  if (/นี้$/.test(name) && name.length <= 8 && /(ข้อความ|แผนที่|พิกัด|ประวัติ|ข้อมูล|รายละเอียด)/.test(text) && !/(บริษัท|คู่ค้า|ลูกค้า|พาร์ทเนอร์)\s/.test(text)) {
    // "ข้อความของบริษัทนี้" — ชื่อที่เหลือคือ "นี้" ไม่ใช่ชื่อจริง
    if (name === "นี้" || name === "นั้น") return null;
  }
  // ประโยคสนทนาทั่วไปที่มี noun โดยบังเอิญไม่ใช่การถามคู่ค้า: ต้องมี topic/noun คู่
  // หรือเป็นชื่อต่อท้ายวลีหัวข้อชัดเจนเท่านั้น
  if (!DOSSIER_TOPIC.test(text) && !/(บริษัท|คู่ค้า|พาร์ทเนอร์)/.test(text)) return null;
  return name;
}

function timelineIntentName(message: string): string | null {
  return partnerDossierIntentName(message);
}

// ── proxy ไป canonical API เดิม (cookie ของผู้เรียกคนเดิม) ─────────────────

class ReaderFailure extends Error {
  constructor(
    readonly code: "QUERY_FAILED" | "ACCESS_DENIED",
    readonly sourceReference: string,
    readonly httpStatus?: number,
  ) {
    super(code === "ACCESS_DENIED" ? "ไม่มีสิทธิ์อ่านข้อมูลนี้" : "อ่านข้อมูลจาก Business API ไม่สำเร็จ");
  }
}

async function proxyJson<T>(req: Request, path: string): Promise<T> {
  const toolId = `GET ${path}`;
  const sourceReference = path.split("?")[0];
  emitExecutionEvent({ event: "tool.selected", toolId, sourceReference, status: "selected" });
  const startedAt = Date.now();
  emitExecutionEvent({ event: "reader.started", toolId, sourceReference, status: "started" });
  try {
    const res = await fetch(new URL(path, req.url), {
      headers: { cookie: req.headers.get("cookie") ?? "" },
      cache: "no-store",
    });
    if (!res.ok) {
      const code = res.status === 401 || res.status === 403 ? "ACCESS_DENIED" : "QUERY_FAILED";
      throw new ReaderFailure(code, sourceReference, res.status);
    }
    let data: T;
    try {
      data = (await res.json()) as T;
    } catch {
      throw new ReaderFailure("QUERY_FAILED", sourceReference, res.status);
    }
    if (data && typeof data === "object" && "ok" in data && data.ok === false) {
      throw new ReaderFailure("QUERY_FAILED", sourceReference, res.status);
    }
    emitExecutionEvent({
      event: "reader.completed",
      toolId,
      sourceReference,
      status: "completed",
      durationMs: Date.now() - startedAt,
    });
    return data;
  } catch (error) {
    emitExecutionEvent({
      event: "reader.completed",
      toolId,
      sourceReference,
      status: "failed",
      durationMs: Date.now() - startedAt,
    });
    if (error instanceof ReaderFailure) throw error;
    throw new ReaderFailure("QUERY_FAILED", sourceReference);
  }
}

function dispatchFailure(command: string, violations: string[]): ChatResult {
  const accessDenied = violations.some((violation) =>
    /DATA_SCOPE_REQUIRED|NO_VERIFIED_ACTOR|ปฏิเสธ|ไม่มีสิทธิ์/i.test(violation),
  );
  const queryFailed = violations.some((violation) => /^query error:/i.test(violation));
  const code = accessDenied ? "ACCESS_DENIED" : queryFailed ? "QUERY_FAILED" : "INVALID_REQUEST";
  return {
    type: "error",
    code,
    sourceReference: `registry/command-registry.json#${command}`,
    message: code === "ACCESS_DENIED"
      ? "บัญชีนี้ไม่มีสิทธิ์อ่านข้อมูลที่ร้องขอ"
      : code === "QUERY_FAILED"
        ? "อ่านข้อมูลจาก Canonical Reader ไม่สำเร็จ"
        : "คำสั่งอ่านข้อมูลไม่ผ่านการตรวจสอบ",
  };
}

function localMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

const cell = (n: number | null | undefined): string =>
  n === null || n === undefined ? "—" : formatMoney(Number(n));

// ── finance_summary ─────────────────────────────────────────────────────────

export type FinanceSummaryResponse = {
  ok?: boolean;
  months?: { month: string; revenue_documented: number; payments_allocated: number; fuel_bills: number }[];
  totals?: Record<string, number>;
  revenue_basis?: string;
  payment_basis?: string;
  honesty_note?: string;
  financial_statements?: {
    profit_and_loss?: { revenue_documented?: number; expenses_recorded?: number; gross_cash_margin?: number; net_document_margin?: number };
    statement_of_financial_position?: { cash_verified?: number; receivables_known?: number; pending_verification_assets?: number; liabilities_known?: number | null; equity_known?: number | null; data_gap_note?: string };
    cash_basis?: { cash_in_verified?: number; cash_out_recorded?: number; net_cash_movement?: number };
  };
};

const FINANCE_COLUMNS: ResultTable["columns"] = [
  { key: "d1", label: "วันที่" },
  { key: "d2", label: "บริษัท/รายการ" },
  { key: "d3", label: "เลขเอกสาร" },
  { key: "d4", label: "ก่อน VAT" },
  { key: "d5", label: "VAT" },
  { key: "d6", label: "WHT" },
  { key: "d7", label: "ยอดสุทธิ" },
  { key: "d8", label: "ชำระแล้ว" },
  { key: "d9", label: "คงเหลือ" },
];

type DocumentListRow = {
  id: string;
  document_number: string;
  party_name: string;
  issue_date: string | null;
  canonical: {
    subtotal: number | null;
    vat_amount: number | null;
    wht_amount: number | null;
    net_payable: number | null;
    paid_amount: number | null;
    outstanding: number | null;
  } | null;
};

async function financeTable(req: Request, month: string): Promise<ResultTable> {
  const rows: { date: string; cells: string[] }[] = [];
  for (const type of ["invoice", "receipt", "purchase_order", "delivery_order", "payment_voucher", "debt_notice"]) {
    const list = await proxyJson<{ documents?: DocumentListRow[] }>(
      req,
      `/api/admin/documents?type=${type}&perPage=100`,
    );
    for (const d of list?.documents ?? []) {
      if (!d.issue_date || !d.issue_date.startsWith(month)) continue;
      if (!d.canonical) continue;
      rows.push({
        date: d.issue_date,
        cells: [
          d.issue_date,
          d.party_name || "—",
          d.document_number || "—",
          cell(d.canonical.subtotal),
          cell(d.canonical.vat_amount),
          cell(d.canonical.wht_amount),
          cell(d.canonical.net_payable),
          cell(d.canonical.paid_amount),
          cell(d.canonical.outstanding),
        ],
      });
    }
  }
  rows.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
  return { columns: FINANCE_COLUMNS, rows: rows.slice(0, 50).map((r) => r.cells) };
}

export async function financeResult(req: Request): Promise<Extract<ChatResult, { type: "finance_summary" }> | null> {
  const fin = await proxyJson<FinanceSummaryResponse>(req, "/api/admin/finance-summary");
  if (!fin.ok) throw new ReaderFailure("QUERY_FAILED", "/api/admin/finance-summary", 200);
  const month = localMonth();
  const m = fin.months?.find((x) => x.month === month);
  const totals = fin.totals ?? {};
  const summary: ResultField[] = [];
  const push = (id: string, label: string, v: unknown) => {
    if (v === null || v === undefined) return;
    summary.push({ id, label, value: cell(Number(v)) });
  };
  if (m) {
    push("m1", `รายได้เดือนนี้ (${month})`, m.revenue_documented);
    push("m2", "รับชำระเดือนนี้ (จัดสรรแล้ว)", m.payments_allocated);
    push("m3", "ค่าน้ำมันเดือนนี้", m.fuel_bills);
  }
  push("t1", "VAT ขาย (สะสมทั้งระบบ)", totals.revenue_vat_output);
  push("t2", "WHT ขาย (สะสมทั้งระบบ)", totals.revenue_wht_output);
  push("t3", "VAT ซื้อ (สะสม)", totals.vat_input);
  push("t4", "หนี้ค้างชำระรวม (ledger)", totals.outstanding_debt);
  const fs = fin.financial_statements;
  if (fs?.cash_basis) {
    push("c1", "เงินสดรับที่ยืนยันแล้ว (cash_in_verified)", fs.cash_basis.cash_in_verified);
    push("c2", "เงินสดจ่ายที่บันทึกแล้ว (cash_out_recorded)", fs.cash_basis.cash_out_recorded);
    push("c3", "เงินสดสุทธิเคลื่อนไหว (net_cash_movement)", fs.cash_basis.net_cash_movement);
  }
  if (fs?.statement_of_financial_position) {
    push("c4", "เงินสดที่ยืนยันในงบฐานะการเงิน (cash_verified)", fs.statement_of_financial_position.cash_verified);
    push("c5", "ลูกหนี้/ยอดค้างรับที่ทราบ (receivables_known)", fs.statement_of_financial_position.receivables_known);
  }
  if (fs?.statement_of_financial_position?.data_gap_note) {
    summary.push({ id: "c6", label: "ข้อจำกัดงบฐานะการเงิน", value: String(fs.statement_of_financial_position.data_gap_note) });
  }
  const notes = [fin.revenue_basis, fin.payment_basis, fin.honesty_note].filter(Boolean) as string[];
  const table = await financeTable(req, month);
  return { type: "finance_summary", title: `สรุปการเงินเดือน ${month}`, summary, notes, table };
}

// ── document ────────────────────────────────────────────────────────────────

// ── document ────────────────────────────────────────────────────────────────

type DocRow = {
  id?: string;
  document_type?: string;
  document_number?: string;
  issue_date?: string | null;
  party_name?: string;
  net_amount?: number;
};

const DOC_COLUMNS: ResultTable["columns"] = [
  { key: "no", label: "เลขเอกสาร" },
  { key: "date", label: "วันที่" },
  { key: "party", label: "ลูกค้า/คู่ค้า" },
  { key: "amt", label: "ยอด" },
];

/**
 * DocData สำหรับแบบฟอร์ม A4 จาก snapshot จริงชุดเดียวกับ Document Library
 * (app/api/workspace/document-library): ฟิลด์เอกสาร/รายการ/ยอดมาจาก
 * version snapshot + แถวเอกสารต้นทางที่ getDocumentDetail อ่านมาแล้วเท่านั้น
 * ไม่มี generateDoc ไม่คำนวณยอดใหม่ — ยอดบันทึกไว้ไม่ครบ = null (แสดงไม่ได้)
 */
function storedDocDataFromDetail(docType: DocumentType, detail: CanonicalDocumentDetail): DocData | null {
  const snapshot = (detail.version?.snapshot ?? {}) as Record<string, unknown>;
  const fin = (snapshot.financial ?? null) as Record<string, unknown> | null;
  if (!fin || fin.subtotal === undefined || fin.vat_amount === undefined || fin.total_amount === undefined) return null;
  const items = detail.line_items.map((item) => ({
    description: String(item.description ?? item.item_description ?? ""),
    qty: Number(item.qty ?? item.quantity ?? 0),
    unit: String(item.unit ?? item.unit_label ?? ""),
    unitPrice: Number(item.unit_price ?? item.price ?? 0),
    lineTotal:
      item.line_total === null || item.line_total === undefined ? undefined : Number(item.line_total),
  }));
  return {
    type: docType,
    docNumber: String(snapshot.document_no ?? detail.identity.document_no ?? ""),
    date: String(snapshot.issue_date ?? detail.identity.created_at ?? "") || undefined,
    status: detail.identity.document_status ?? undefined,
    reference: String(snapshot.reference ?? "") || undefined,
    notes: String(snapshot.note ?? "") || undefined,
    items,
    precomputedSummary: {
      subtotal: Number(fin.subtotal),
      vatRate: Number(fin.vat_rate ?? 0),
      vat: Number(fin.vat_amount),
      total: Number(fin.total_amount),
    },
    paidAmount: fin.paid_amount === undefined || fin.paid_amount === null ? undefined : Number(fin.paid_amount),
  };
}

export function documentNumberFromMessage(message: string): string | null {
  // Covers the real document-number shapes in this system: INV-D10-20260922012005,
  // REC-20260805-812, QT-2026… (leading letters, 1–4 dash-separated segments of
  // letters/digits). Requires a LETTER-led token so a date like 2026-09-22 can
  // never be mistaken for a document number.
  const m = message.match(/\b([A-Za-z]{1,6}(?:-[A-Za-z0-9]+){1,4})\b/);
  return m ? m[1] : null;
}

export async function documentResult(
  req: Request,
  docType: DocumentType,
  message: string,
): Promise<ChatResult | null> {
  // READ through the dispatcher (owner ข้อ 3): registry-gated command, input
  // validated, no write path — never a POST/write route.
  const listResult = await dispatch("document.list", {});
  if (!listResult.ok) return dispatchFailure("document.list", listResult.violations);
  if (!Array.isArray(listResult.data)) return dispatchFailure("document.list", ["invalid reader response"]);
  const matches = (listResult.data as DocRow[]).filter(
    (d) => String(d.document_type ?? "").toLowerCase() === docType,
  );
  if (matches.length === 0) {
    return {
      type: "table",
      title: `ไม่พบ${DOC_LABELS[docType]?.th ?? "เอกสาร"} (อ่านสำเร็จ ไม่มีรายการ)`,
      table: { columns: DOC_COLUMNS, rows: [] },
    };
  }

  // (owner 2026-10-08): NEVER auto-pick the first match. If the message names
  // a document number, open exactly that one; if exactly one match exists,
  // open it; otherwise return a picker table so the human chooses.
  const wantedNumber = documentNumberFromMessage(message);
  let doc: DocRow | undefined;
  if (wantedNumber) doc = matches.find((d) => String(d.document_number ?? "") === wantedNumber);
  else if (matches.length === 1) doc = matches[0];
  if (!doc) {
    // คำสั่งเปิดดูเอกสารรายใบยังระบุฉบับไม่ได้ (ระบุเลขที่ไม่มีในรายการของบัญชี
    // หรือมีหลายฉบับโดยไม่ระบุเลข) — ไม่เดาฉบับแรกและไม่แปลงเอกสารเป็นตาราง
    // เลือกเอกสาร/เปลี่ยนหน้า: ตอบในพื้นที่สนทนาเดิมว่าระบุเลขเอกสารก่อน
    const label = DOC_LABELS[docType]?.th ?? "เอกสาร";
    return {
      type: "text",
      text: wantedNumber
        ? `ไม่พบ${label}เลขที่ ${wantedNumber} ในรายการเอกสารของบัญชีนี้ครับ — ระบุเลขเอกสารที่ถูกต้องเพื่อเปิดฉบับนั้นในแชทนี้ โดยไม่เปลี่ยนหน้า`
        : `พบ${label} ${matches.length} ฉบับ — ระบุเลขเอกสารในข้อความถัดไปเพื่อเปิดฉบับที่ต้องการในแชทนี้ โดยไม่เปลี่ยนหน้า`,
    };
  }
  if (!doc.id) {
    return { type: "error", code: "QUERY_FAILED", message: "รายการเอกสารไม่มีรหัสต้นทาง", sourceReference: "engines/validation/dispatcher.ts#document.list" };
  }

  // (owner ข้อ 4): read the ORIGINAL persisted document — getDocumentDetail()
  // pulls document_versions (snapshot) + document_artifacts (files) exactly as
  // stored. generateDoc() is deliberately NOT called here anymore.
  const kind = docType === "invoice" ? "invoice" : "standalone_document";
  const detailToolId = "canonical.document-detail";
  const detailSource = "services/canonical/document-detail.ts#getDocumentDetail";
  emitExecutionEvent({ event: "tool.selected", toolId: detailToolId, sourceReference: detailSource, status: "selected" });
  const detailStartedAt = Date.now();
  emitExecutionEvent({ event: "reader.started", toolId: detailToolId, sourceReference: detailSource, status: "started" });
  let detail: CanonicalDocumentDetail | null;
  try {
    detail = await getDocumentDetail(kind, doc.id);
  } catch {
    emitExecutionEvent({
      event: "reader.completed",
      toolId: detailToolId,
      sourceReference: detailSource,
      status: "failed",
      durationMs: Date.now() - detailStartedAt,
    });
    throw new ReaderFailure("QUERY_FAILED", detailSource);
  }
  emitExecutionEvent({
    event: "reader.completed",
    toolId: detailToolId,
    sourceReference: detailSource,
    status: "completed",
    durationMs: Date.now() - detailStartedAt,
  });
  if (!detail) {
    return {
      type: "table",
      title: "ไม่พบเอกสารต้นฉบับที่เลือก",
      table: { columns: DOC_COLUMNS, rows: [] },
    };
  }

  // Open the REAL file — only artifacts belonging to the version this reader
  // actually selected (highest version_no, as returned in detail.version) —
  // never another version's file. newest created_at wins because that is the
  // latest produced file OF THAT VERSION (not "first row of a search").
  const versionId = detail.version?.id ?? null;
  const versionArtifacts = versionId
    ? detail.generated_artifacts.filter((a) => String(a.document_version_id ?? "") === versionId)
    : [];
  const artifact =
    versionArtifacts.length > 0
      ? [...versionArtifacts].sort((a, b) =>
          String(b.created_at ?? "").localeCompare(String(a.created_at ?? "")),
        )[0]
      : null;
  const label = DOC_LABELS[docType]?.th ?? "เอกสาร";
  if (artifact?.storage_path) {
    // เดิมคืน type:"file" → WorkspaceFrame แสดงเพียงแถวลิงก์เปิด/ดาวน์โหลด ทำให้
    // เอกสารไม่ปรากฏในพื้นที่สนทนา. ตอนนี้ส่งไฟล์ต้นฉบับของ version นี้เป็น
    // media block ผ่าน Viewer เดิม (PDF inline / รูปภาพ) — ไฟล์เปิดผ่าน
    // /api/workspace/account-file ซึ่งเป็นเส้นทางเจ้าของไฟล์เดิมของ Document
    // Library (ตรวจเจ้าของเอกสารทุกครั้ง ไม่เชื่อ path จาก payload)
    const mime = String(artifact.mime_type ?? "");
    const media: "pdf" | "image" | null =
      String(artifact.kind ?? "").toLowerCase() === "pdf" || mime === "application/pdf"
        ? "pdf"
        : mime.startsWith("image/")
          ? "image"
          : null;
    if (media) {
      const filePath = String(artifact.storage_path);
      return {
        type: "sections",
        blocks: [
          {
            kind: "media",
            id: "document-file",
            title: `${label} ${doc.document_number ?? detail.identity.document_no ?? ""}`.trim(),
            items: [
              {
                kind: "media",
                id: `artifact-${String(artifact.id ?? filePath)}`,
                media,
                name: `${doc.document_number || detail.identity.document_no || "เอกสาร"}_${String(artifact.kind ?? "file")}`,
                src: `/api/workspace/account-file?path=${encodeURIComponent(filePath)}`,
                mime: mime || (media === "pdf" ? "application/pdf" : undefined),
                size: Number(artifact.size_bytes ?? 0) || undefined,
                ref: filePath,
              },
            ],
          },
        ],
      };
    }
    // ไฟล์ต้นฉบับชนิดอื่นที่ Viewer เปิด inline ไม่ได้ — ไม่เดา ไม่แปลงเป็นตาราง:
    // คงผลลัพธ์ไฟล์เดิมไว้ (แถวลิงก์เปิด/ดาวน์โหลดผ่าน /api/admin/upload เดิม)
    return {
      type: "file",
      name: `${doc.document_number || detail.identity.document_no || "เอกสาร"}_${String(artifact.kind ?? "file")}`,
      path: String(artifact.storage_path),
      mime: mime || "application/octet-stream",
      size: Number(artifact.size_bytes ?? 0),
    };
  }

  // ไม่มีไฟล์ต้นฉบับของ version นี้ → แสดงแบบฟอร์ม A4 จริงจากค่า snapshot ที่
  // บันทึกไว้ (renderA4FromStored ของ DocumentPreview/Document Library เดิม)
  // ไม่ใช่ตารางสรุป snapshot: อ่านแม่แบบ A4 ต้นฉบับจาก public/ ตรง ๆ บนเซิร์ฟเวอร์
  // และเติมเฉพาะค่าใน snapshot + ฟิลด์เอกสารต้นทางที่ getDocumentDetail อ่านมาแล้ว
  // (ยอดจาก snapshot.financial เท่านั้น — ไม่มี = แสดงแบบฟอร์มไม่ได้โดยไม่เดา)
  const stored = storedDocDataFromDetail(docType, detail);
  if (stored) {
    try {
      const masterHtml = readFileSync(join(process.cwd(), "public", "documents", "dna-os-a4-master.html"), "utf8");
      const html = renderA4FromStored(masterHtml, stored);
      return {
        type: "document",
        title: `${label} ${doc.document_number ?? detail.identity.document_no ?? ""}`.trim(),
        html,
        docData: stored,
        documentPageWidth: A4_PAGE.width,
        documentPageHeight: A4_PAGE.height,
        documentSheets: countA4Sheets(html),
      };
    } catch {
      // snapshot ไม่ครบยอดที่บันทึกไว้ → ไม่แต่งแบบฟอร์มและไม่แปลงเป็นตาราง:
      // เอกสารฉบับนี้แสดงใน Viewer ไม่ได้ (ระบุเหตุตรง ๆ ในข้อความผลลัพธ์เดิม)
    }
  }
  return {
    type: "text",
    text: `ไม่พบไฟล์ต้นฉบับและยอดที่บันทึกไว้ใน version snapshot ของ${label} ${doc.document_number ?? detail.identity.document_no ?? ""} — แสดงแบบฟอร์มเอกสารไม่ได้เพื่อไม่ให้เดายอดขึ้นจอ`,
  };
}

// ── canonical detail → read-only HTML (version snapshot ต้นฉบับ) ─────────────

const esc = (v: unknown): string =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function renderCanonicalDetailHtml(detail: CanonicalDocumentDetail): string {
  const id = detail.identity;
  const f = detail.financials;
  const money = (n: number | null | undefined): string =>
    n === null || n === undefined || Number.isNaN(Number(n)) ? "—" : formatMoney(Number(n));
  const head = `<table style="width:100%;border-collapse:collapse;margin-bottom:12px">
    <tr><td style="padding:4px 8px;color:#888">เลขเอกสาร</td><td><b>${esc(id.document_no ?? "—")}</b></td>
        <td style="padding:4px 8px;color:#888">ประเภท</td><td>${esc(id.document_type)}</td></tr>
    <tr><td style="padding:4px 8px;color:#888">สถานะ</td><td>${esc(id.document_status ?? "—")}</td>
        <td style="padding:4px 8px;color:#888">บันทึกเมื่อ</td><td>${esc((id.created_at ?? "").slice(0, 10) || "—")}</td></tr></table>`;
  const completeness =
    f.data_completeness === "LEGACY_PARTIAL"
      ? `<p style="color:#b26a00">เอกสารฉบับนี้เก็บแบบ LEGACY_PARTIAL — แสดงเฉพาะค่าที่มีจริงใน version snapshot (ไม่เดา ไม่คำนวณใหม่)</p>`
      : "";
  const items =
    detail.line_items_source === "unavailable" || detail.line_items.length === 0
      ? `<p style="color:#888">ไม่มีรายการบรรทัดใน version snapshot (line_items_source: ${esc(detail.line_items_source)})</p>`
      : `<table style="width:100%;border-collapse:collapse"><thead><tr style="border-bottom:2px solid #ccc">
          <th style="text-align:left;padding:4px">รายการ</th><th style="text-align:right;padding:4px">จำนวน</th>
          <th style="text-align:left;padding:4px">หน่วย</th><th style="text-align:right;padding:4px">ราคา/หน่วย</th>
        </tr></thead><tbody>${detail.line_items
          .map(
            (it, i) => `<tr style="border-bottom:1px solid #eee">
              <td style="padding:4px">${esc(it.description ?? it.item_description ?? `รายการ ${i + 1}`)}</td>
              <td style="text-align:right;padding:4px">${esc(it.qty ?? it.quantity ?? "—")}</td>
              <td style="padding:4px">${esc(it.unit ?? it.unit_label ?? "—")}</td>
              <td style="text-align:right;padding:4px">${money(Number(it.unit_price ?? it.price ?? NaN))}</td></tr>`,
          )
          .join("")}</tbody></table>`;
  const totals = `<table style="width:100%;border-collapse:collapse;margin-top:12px">
    <tr><td style="padding:3px 8px;color:#888">ก่อน VAT</td><td style="text-align:right">${money(f.subtotal)}</td>
        <td style="padding:3px 8px;color:#888">VAT</td><td style="text-align:right">${money(f.vat_amount)}</td></tr>
    <tr><td style="padding:3px 8px;color:#888">WHT</td><td style="text-align:right">${money(f.wht_amount)}</td>
        <td style="padding:3px 8px;color:#888">ยอดสุทธิ (${esc(f.receivable_basis)})</td><td style="text-align:right"><b>${money(f.net_payable ?? f.gross_amount ?? f.total_amount_persisted)}</b></td></tr>
    <tr><td style="padding:3px 8px;color:#888">ชำระแล้ว</td><td style="text-align:right">${money(f.paid_amount)}</td>
        <td style="padding:3px 8px;color:#888">คงเหลือ</td><td style="text-align:right">${money(f.outstanding)}</td></tr></table>`;
  const artifacts = detail.generated_artifacts.length
    ? `<p style="margin-top:10px"><b>ไฟล์ต้นฉบับที่บันทึกไว้ (document_artifacts):</b><ul>${detail.generated_artifacts
        .map(
          (a) =>
            `<li>${esc(a.kind ?? "file")} — ${esc(a.mime_type ?? "unknown")}${a.size_bytes ? ` (${esc(a.size_bytes)} bytes)` : ""} · version ${esc(a.document_version_id ?? "—")}</li>`,
        )
        .join("")}</ul></p>`
    : "";
  return `<div style="font-family:sans-serif">${completeness}${head}${items}${totals}${artifacts}</div>`;
}

// ── timeline ────────────────────────────────────────────────────────────────

export async function timelineResult(req: Request, name: string): Promise<Extract<ChatResult, { type: "timeline" }> | ChatResult | null> {
  // READ through the dispatcher (owner ข้อ 3) — both commands are registry-
  // declared read commands with real QUERY_MAP handlers; no write path.
  const findResult = await dispatch("partner.find", { keyword: name });
  if (!findResult.ok) return dispatchFailure("partner.find", findResult.violations);
  if (!Array.isArray(findResult.data)) return dispatchFailure("partner.find", ["invalid reader response"]);
  type PartnerRow = { id?: string; name?: string };
  const found = findResult.data as PartnerRow[];
  if (found.length === 0) {
    return {
      type: "table",
      title: "ไม่พบคู่ค้าที่ตรงกัน (อ่านสำเร็จ ไม่มีรายการ)",
      table: { columns: [{ key: "status", label: "สถานะ" }], rows: [] },
    };
  }

  // (owner 2026-10-08): NEVER auto-pick the first partner. Exact full-name
  // match wins; otherwise hand the human a picker table to choose.
  let partner: PartnerRow | undefined;
  const exact = found.filter((p) => String(p.name ?? "").trim() === name.trim());
  if (exact.length === 1) partner = exact[0];
  else if (found.length === 1) partner = found[0];
  if (!partner) {
    return {
      type: "table",
      title: `พบ ${found.length} รายที่ตรงกับ "${name}" — ระบุชื่อเต็มเพื่อดูประวัติ`,
      table: {
        columns: [{ key: "name", label: "ชื่อ" }],
        rows: found.slice(0, 20).map((p) => [String(p.name ?? "—")]),
      },
    };
  }
  if (!partner.id) {
    return { type: "error", code: "QUERY_FAILED", message: "รายการคู่ค้าไม่มีรหัสต้นทาง", sourceReference: "engines/validation/dispatcher.ts#partner.find" };
  }
  const tl = await dispatch("partner.timeline", { partner_id: String(partner.id) });
  if (!tl.ok) return dispatchFailure("partner.timeline", tl.violations);
  if (!tl.data || typeof tl.data !== "object") return dispatchFailure("partner.timeline", ["invalid reader response"]);
  const data = tl.data as {
    summary: Extract<ChatResult, { type: "timeline" }>["summary"];
    timeline: Extract<ChatResult, { type: "timeline" }>["items"];
  };

  // ── DATA → PRESENTATION (READ ONLY, 2026-12-09) ─────────────────────────
  // คำถามเดิม ("ประวัติ/ไทม์ไลน์ของ X") แต่ผู้ใช้ต้องเห็น "ทุกชนิดข้อมูลของ
  // คู่ค้ารายเดียวกัน": ตัวตน รูปโปรไฟล์/รูปแชท/ไฟล์ เอกสาร ยอดคงค้าง
  // การชำระเงิน และเหตุการณ์ — เรียงตามเวลาจริง พร้อม id ต้นทางทุกแถว.
  // ทุกส่วนอ่านจาก reader/คำสั่งอ่านที่มีอยู่แล้วเท่านั้น (ไม่สร้าง reader ใหม่
  // และไม่แตะ auth/routing): relationship workspace route เดิมให้ messages +
  // documents + receipts, dispatcher ให้ debts/payments/profile. ถ้าบางส่วน
  // อ่านไม่ได้ (เช่น session ไม่มีสิทธิ์) จะไม่แต่งข้อมูลแทน — บล็อกนั้นว่าง.
  const partnerId = String(partner.id);
  const [profile, debts, allocations, relationship, lineContacts] = await Promise.all([
    dispatch("partner.profile", { partner_id: partnerId }).catch(() => null),
    dispatch("debt.all", {}).catch(() => null),
    dispatch("invoice.payments", {}).catch(() => null),
    proxyJson<import("./partnerDossierResult").RelationshipReadPayload>(
      req,
      `/api/admin/relationships/${encodeURIComponent(partnerId)}`,
    ).catch(() => null),
    proxyJson<{ contacts?: { line_picture?: string | null }[] }>(
      req,
      `/api/admin/partners/${encodeURIComponent(partnerId)}/line-messages`,
    ).catch(() => null),
  ]);

  const profileRow =
    profile?.ok && profile.data && typeof profile.data === "object"
      ? (profile.data as import("@/presentation/business-display/partnerDossier").DossierPartnerRow)
      : { id: partnerId, name: String(partner.name ?? name) };

  const dossier = partnerDossierFromReads({
    partner: profileRow,
    summary: data.summary ?? null,
    events: data.timeline ?? [],
    relationship,
    debts: debts?.ok && Array.isArray(debts.data) ? (debts.data as import("./partnerDossierResult").DebtReadRow[]) : [],
    allocations:
      allocations?.ok && allocations.data && typeof allocations.data === "object"
        ? ((allocations.data as { allocations?: unknown }).allocations as import("./partnerDossierResult").AllocationReadRow[] | undefined) ?? []
        : [],
    linePictureUrl: lineContacts?.contacts?.find((c) => c.line_picture)?.line_picture ?? null,
    locations: await getPartnerLocations(partnerId, currentDataScope() ?? undefined).catch(() => []),
  });

  // ส่งผ่านช่อง "sections" เดิมของ Workspace (WorkspaceFrame case "sections")
  if (dossier && dossier.blocks.length > 0) {
    return { type: "sections", blocks: dossier.blocks };
  }
  // ไม่มีแถวคู่ค้าให้ประกอบ → ผลลัพธ์ timeline เดิม (ไม่สร้างข้อมูลแทน)
  return { type: "timeline", title: `ประวัติ ${partner.name ?? name}`, summary: data.summary ?? null, items: data.timeline ?? [] };
}

// ── local AI command → canonical render paths เดิม ──────────────────────────
// (LOCAL AI RUNTIME mission, 2026-10-11) — ไม่มี renderer/data path ใหม่:
// finance/timeline/document ใช้ function เดิมของไฟล์นี้ · ที่เหลือวิ่งผ่าน
// engines/validation/dispatcher (registry-gated read command) แล้วแสดงตาราง

export async function dispatcherTableResult(
  command: string,
  payload: Record<string, unknown>,
): Promise<ChatResult | null> {
  const r = await dispatch(command, payload);
  if (!r.ok) return dispatchFailure(command, r.violations);

  // FINANCIAL RESULTS (mission 2026-12-24, corrected): extract using the actual
  // response contracts BEFORE the generic array/field extraction below. Each
  // command is validated against its own shape. No debt balance calculation and
  // no aggregation of truncated rows. Internal IDs stay out of visible output;
  // company/contact names come from verified joined fields only.
  if (command === "debt.list" || command === "debt.all") {
    const raw = r.data;
    const list = Array.isArray(raw)
      ? raw
      : (raw && typeof raw === "object" && Array.isArray((raw as Record<string, unknown>).debts)
          ? ((raw as Record<string, unknown>).debts as unknown[])
          : null);
    if (!Array.isArray(list)) return dispatchFailure(command, ["invalid reader response"]);
    if (list.length === 0) {
      return { type: "table", title: "ไม่มีรายการ", table: { columns: [{ key: "status", label: "สถานะ" }], rows: [["ไม่มีรายการ"]] } };
    }
    const rows = list.filter((row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row)).slice(0, 20);
    if (rows.length === 0) return dispatchFailure(command, ["invalid reader response"]);
    const total = list.length;
    const debtRows = rows.map((row) => [
      String(row.document_number ?? row.document_no ?? "—"),
      row.principal_amount === null || row.principal_amount === undefined ? "—" : `${Number(row.principal_amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
      row.paid_amount === null || row.paid_amount === undefined ? "—" : `${Number(row.paid_amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
      row.outstanding_amount === null || row.outstanding_amount === undefined ? "—" : `${Number(row.outstanding_amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
      String(row.invoice_status ?? row.derived_status ?? row.status ?? "—"),
    ]);
    return {
      type: "table",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      table: {
        columns: [
          { key: "document", label: "เลขที่เอกสาร" },
          { key: "principal", label: "ยอดเรียกเก็บ" },
          { key: "paid", label: "รับแล้ว" },
          { key: "outstanding", label: "คงเหลือ (ยอดจริง)" },
          { key: "status", label: "สถานะ" },
        ],
        rows: debtRows,
      },
    };
  }

  if (command === "invoice.payments") {
    const raw = r.data;
    if (!raw || typeof raw !== "object" || !Array.isArray((raw as Record<string, unknown>).allocations)) {
      return dispatchFailure(command, ["invalid reader response"]);
    }
    const list = (raw as Record<string, unknown>).allocations as unknown[];
    if (list.length === 0) {
      return { type: "table", title: "ไม่มีรายการ", table: { columns: [{ key: "status", label: "สถานะ" }], rows: [["ไม่มีรายการ"]] } };
    }
    const rows = list.filter((row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row)).slice(0, 20);
    if (rows.length === 0) return dispatchFailure(command, ["invalid reader response"]);
    const total = list.length;
    const allocRows = rows.map((row) => {
      const inv = Array.isArray(row.invoices) ? (row.invoices as Record<string, unknown>[])[0] : (row.invoices as Record<string, unknown> | null);
      const invoiceNo = String(inv?.invoice_no ?? "—");
      const company = String((inv?.companies as Record<string, unknown> | null)?.name ?? "").trim();
      return [
        String(row.allocated_at ?? "—").slice(0, 10),
        row.amount === null || row.amount === undefined ? "—" : `${Number(row.amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
        company ? `${invoiceNo} · ${company}` : invoiceNo,
        row.receipt_document_id ? "มีใบเสร็จ" : "—",
      ];
    });
    // Connect allocations to original payment evidence via authorized receipt.get.
    const uniqueRids = [...new Set(rows.map((r) => (r.receipt_document_id ? String(r.receipt_document_id) : null)).filter(Boolean))] as string[];
    const mediaItems: MediaBlockItem[] = [];
    for (const rid of uniqueRids) {
      const gr = await dispatch("receipt.get", { receipt_id: rid });
      const rc = gr.ok && gr.data && typeof gr.data === "object"
        ? ((gr.data as any).receipt ?? null)
        : null;
      if (!rc || !rc.media_path) continue;
      const mime = String(rc.media_mime_type ?? "");
      const mp = String(rc.media_path);
      mediaItems.push({
        kind: "media",
        id: `alloc-media-${mediaItems.length}`,
        media: mime.startsWith("image/") ? "image" : "pdf",
        name: [rc.sender_name, rc.vendor_name].filter(Boolean).join(" · ") || "หลักฐาน",
        src: `/api/workspace/account-file?path=${encodeURIComponent(mp)}`,
        mime: mime || "application/octet-stream",
        ref: `receipt_documents:${rid}`,
      });
    }
    const tableBlock: DisplayBlock = {
      kind: "table",
      id: "invoice.payments",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      columns: [
        { key: "date", label: "วันที่จัดสรร" },
        { key: "amount", label: "จำนวนเงิน" },
        { key: "invoice", label: "ใบแจ้งหนี้ / คู่ค้า" },
        { key: "receipt", label: "ใบเสร็จ" },
      ],
      rows: allocRows,
    };
    if (mediaItems.length > 0) {
      return {
        type: "sections",
        blocks: [
          tableBlock,
          { kind: "media", id: "alloc.media", title: "หลักฐานต้นฉบับ", items: mediaItems },
        ],
      };
    }
    return {
      type: "table",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      table: {
        columns: [
          { key: "date", label: "วันที่จัดสรร" },
          { key: "amount", label: "จำนวนเงิน" },
          { key: "invoice", label: "ใบแจ้งหนี้ / คู่ค้า" },
          { key: "receipt", label: "ใบเสร็จ" },
        ],
        rows: allocRows,
      },
    };
  }

  if (command === "debt.trackings") {
    const raw = r.data;
    const list = Array.isArray(raw) ? raw : null;
    if (!Array.isArray(list)) return dispatchFailure(command, ["invalid reader response"]);
    if (list.length === 0) {
      return { type: "table", title: "ไม่มีรายการ", table: { columns: [{ key: "status", label: "สถานะ" }], rows: [["ไม่มีรายการ"]] } };
    }
    const rows = list.filter((row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row)).slice(0, 20);
    if (rows.length === 0) return dispatchFailure(command, ["invalid reader response"]);
    const total = list.length;
    const trackRows = rows.map((row) => {
      const p = row.partners as Record<string, unknown> | null;
      const name = String(p?.name ?? "—");
      const freeze = [row.freeze_from, row.freeze_until].filter(Boolean).join(" → ") || "—";
      return [
        name,
        row.principal_amount === null || row.principal_amount === undefined ? "—" : `${Number(row.principal_amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
        String(row.interest_start_at ?? "—").slice(0, 10),
        freeze,
      ];
    });
    return {
      type: "table",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      table: {
        columns: [
          { key: "partner", label: "คู่ค้า" },
          { key: "amount", label: "ยอดติดตาม" },
          { key: "start", label: "วันเริ่ม" },
          { key: "freeze", label: "ช่วงแช่แข็ง" },
        ],
        rows: trackRows,
      },
    };
  }

  if (command === "expense.list") {
    const raw = r.data;
    if (!raw || typeof raw !== "object" || !Array.isArray((raw as Record<string, unknown>).expenses)) {
      return dispatchFailure(command, ["invalid reader response"]);
    }
    const list = (raw as Record<string, unknown>).expenses as unknown[];
    if (list.length === 0) {
      return { type: "table", title: "ไม่มีรายการ", table: { columns: [{ key: "status", label: "สถานะ" }], rows: [["ไม่มีรายการ"]] } };
    }
    const rows = list.filter((row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row)).slice(0, 20);
    if (rows.length === 0) return dispatchFailure(command, ["invalid reader response"]);
    const total = list.length;
    const expRows = rows.map((row) => [
      String(row.expense_date ?? row.created_at ?? "—").slice(0, 10),
      String(row.document_type ?? "—"),
      String(row.vendor_name ?? "—"),
      row.amount === null || row.amount === undefined ? "—" : `${Number(row.amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`,
      row.quantity === null || row.quantity === undefined ? "—" : String(row.quantity),
      String(row.submitted_by_name ?? "—"),
      row.receipt_document_id ? "มีใบเสร็จ" : "—",
    ]);
    const uniqueRids = [...new Set(rows.map((r) => (r.receipt_document_id ? String(r.receipt_document_id) : null)).filter(Boolean))] as string[];
    const mediaItems: MediaBlockItem[] = [];
    for (const rid of uniqueRids) {
      const gr = await dispatch("receipt.get", { receipt_id: rid });
      const rc = gr.ok && gr.data && typeof gr.data === "object"
        ? ((gr.data as any).receipt ?? null)
        : null;
      if (!rc || !rc.media_path) continue;
      const mime = String(rc.media_mime_type ?? "");
      const mp = String(rc.media_path);
      mediaItems.push({
        kind: "media",
        id: `exp-media-${mediaItems.length}`,
        media: mime.startsWith("image/") ? "image" : "pdf",
        name: [rc.sender_name, rc.vendor_name].filter(Boolean).join(" · ") || "หลักฐาน",
        src: `/api/workspace/account-file?path=${encodeURIComponent(mp)}`,
        mime: mime || "application/octet-stream",
        ref: `receipt_documents:${rid}`,
      });
    }
    const tableBlock: DisplayBlock = {
      kind: "table",
      id: "expense.list",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      columns: [
        { key: "date", label: "วันที่" },
        { key: "type", label: "ประเภท" },
        { key: "vendor", label: "ผู้ขาย/ร้าน" },
        { key: "amount", label: "จำนวนเงิน" },
        { key: "qty", label: "จำนวน" },
        { key: "submitted", label: "ผู้ส่ง" },
        { key: "receipt", label: "ใบเสร็จ" },
      ],
      rows: expRows,
    };
    if (mediaItems.length > 0) {
      return {
        type: "sections",
        blocks: [
          tableBlock,
          { kind: "media", id: "exp.media", title: "หลักฐานต้นฉบับ", items: mediaItems },
        ],
      };
    }
    return {
      type: "table",
      title: `แสดง ${rows.length} รายการ จากทั้งหมด ${total} รายการ`,
      table: {
        columns: [
          { key: "date", label: "วันที่" },
          { key: "type", label: "ประเภท" },
          { key: "vendor", label: "ผู้ขาย/ร้าน" },
          { key: "amount", label: "จำนวนเงิน" },
          { key: "qty", label: "จำนวน" },
          { key: "submitted", label: "ผู้ส่ง" },
          { key: "receipt", label: "ใบเสร็จ" },
        ],
        rows: expRows,
      },
    };
  }

  if (command === "receipt.latest" || command === "receipt.get") {
    const raw = r.data as Record<string, unknown> | null;
    const hasReceiptKey = !!raw && typeof raw === "object" && Object.prototype.hasOwnProperty.call(raw, "receipt");
    const receipt = hasReceiptKey ? (raw as Record<string, unknown>).receipt : raw;
    if (receipt === null || receipt === undefined) {
      return { type: "text", text: "ไม่พบหลักฐานรับเงิน" };
    }
    if (typeof receipt !== "object" || Array.isArray(receipt)) {
      return dispatchFailure(command, ["invalid reader response"]);
    }
    const rcp = receipt as Record<string, unknown>;
    const mime = String(rcp.media_mime_type ?? "");
    const mediaPath = rcp.media_path ? String(rcp.media_path) : null;
    const blocks: DisplayBlock[] = [
      {
        kind: "fields",
        id: "receipt.detail",
        title: "รายละเอียดหลักฐาน",
        fields: [
          { kind: "field", id: "date", label: "วันที่", value: String(rcp.document_date ?? rcp.transaction_datetime ?? "—").slice(0, 10) },
          { kind: "field", id: "type", label: "ประเภท", value: String(rcp.document_type ?? "—") },
          { kind: "field", id: "party", label: "ผู้ส่ง/ผู้ขาย", value: [rcp.sender_name, rcp.vendor_name, rcp.partner_name].filter(Boolean).join(" · ") || "—" },
          { kind: "field", id: "amount", label: "จำนวนเงิน", value: rcp.amount === null || rcp.amount === undefined ? "—" : `${Number(rcp.amount).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB` },
          { kind: "field", id: "status", label: "สถานะ", value: String(rcp.status ?? "—") },
          { kind: "field", id: "reference", label: "เลขที่อ้างอิง", value: String(rcp.reference_number ?? "—") },
        ],
      },
    ];
    if (mediaPath) {
      const mediaItem: MediaBlockItem = {
        kind: "media",
        id: "receipt.media-0",
        media: mime.startsWith("image/") ? "image" : "pdf",
        name: [rcp.sender_name, rcp.vendor_name].filter(Boolean).join(" · ") || "หลักฐาน",
        src: `/api/workspace/account-file?path=${encodeURIComponent(mediaPath)}`,
        mime: mime || "application/octet-stream",
        ref: `receipt_documents:${String(rcp.id)}`,
      };
      blocks.push({
        kind: "media",
        id: "receipt.media",
        title: "หลักฐานต้นฉบับ",
        items: [mediaItem],
      });
    }
    return { type: "sections", blocks };
  }

  // DATA-TO-PRESENTATION ALIGNMENT (2026-12-09): canonical readers คืนได้ทั้ง
  // list ตรง ๆ (partner.list/job.list/debt.list) และ envelope ของจริง
  // ({receipts,total} ของ receipt.list, {expenses} ของ expense.list,
  // {allocations} ของ invoice.payments). เดิมสัญญาผลลัพธ์ปฏิเสธ envelope →
  // ข้อมูลที่มีจริง 494/149/4 แถวไปไม่ถึง renderer เลย ทั้งที่ปลายทางเป็น
  // table block เดิมได้ทั้งหมด. ที่นี่จึงเลือก array ตัวแรกจาก envelope แทน
  // การสร้าง reader/คำสั่งใหม่
  const data = r.data;
  const list: unknown[] | null = Array.isArray(data)
    ? data
    : data && typeof data === "object"
      ? ((Object.values(data as Record<string, unknown>).find((v) => Array.isArray(v)) as unknown[] | undefined) ?? null)
      : null;
  if (!list) return dispatchFailure(command, ["invalid reader response"]);
  // ผลอ่านสำเร็จแต่ไม่มีรายการ → แสดงตารางว่างตรง ๆ (ซื่อสัตย์ว่าอ่านแล้วจริง)
  // ไม่ใช่ null (กัน fallback ไปแปลงเป็นคำตอบอย่างอื่น)
  if (list.length === 0) {
    return {
      type: "table",
      title: `ไม่มีรายการ`,
      table: { columns: [{ key: "status", label: "สถานะ" }], rows: [["ไม่มีรายการ"]] },
    };
  }
  const rows = list.filter(
    (row): row is Record<string, unknown> => !!row && typeof row === "object" && !Array.isArray(row),
  ).slice(0, 20);
  if (rows.length === 0) return dispatchFailure(command, ["invalid reader response"]);
  const keys = Object.keys(rows[0])
    .filter((k) => rows[0][k] === null || typeof rows[0][k] !== "object")
    .slice(0, 6);
  if (keys.length === 0) return null;
  const envelopeTotal = data && typeof data === "object" && !Array.isArray(data)
    ? (data as Record<string, unknown>).total
    : undefined;
  const total = typeof envelopeTotal === "number" ? envelopeTotal : list.length;

  const tableRows = rows.map((row) => keys.map((k) => (row[k] === null || row[k] === undefined ? "—" : String(row[k]))));
  const columns = keys.map((k) => ({ key: k, label: k }));
  // การเงิน/วัสดุ/งาน: ประกอบเป็น sections (fields สรุปยอดรวมจากแถวที่อ่านแล้ว +
  // table รายละเอียด) แทนตารางดิบ — ยอดรวมคำนวณจากแถวที่ dispatcher คืนเท่านั้น
  // (ไม่คำนวณเงินใหม่จากต้นทาง) หมวดอื่นคงตารางเดิม
  // Generic financial aggregation of truncated rows is forbidden: no summing here.
  if (command === "material.list") {
    return {
      type: "sections",
      blocks: [
        {
          kind: "fields",
          id: "material.summary",
          title: "วัสดุ/สินค้า (material_types จริง)",
          fields: [
            { kind: "field" as const, id: "material.count", label: "จำนวนประเภท", value: `${total} รายการ` },
          ],
        },
        { kind: "table", id: command, title: `รายการ (${total} รายการ)`, columns, rows: tableRows },
      ],
    };
  }
  return {
    type: "table",
    title: `รายการ (${total} รายการ)`,
    table: { columns, rows: tableRows },
  };
}

type AccountListCommand = "job.list" | "document.list" | "account.connections";

export function accountListCommand(message: string): AccountListCommand | null {
  switch (message.trim()) {
    case "ดูงาน":
    case "ดูรายการงาน":
      return "job.list";
    case "ดูเอกสาร":
    case "ดูรายการเอกสาร":
      return "document.list";
    case "บัญชีของฉันเชื่อมต่อกับอะไรไว้แล้วบ้าง":
      return "account.connections";
    default:
      return null;
  }
}

const CONNECTION_STATE_LABEL: Record<string, string> = {
  connected: "เชื่อมต่อแล้ว",
  partial: "เชื่อมต่อแล้ว · ยังไม่เปิดใช้งาน",
  error: "การเชื่อมต่อล้มเหลว",
  not_connected: "ยังไม่เชื่อมต่อ",
};

/**
 * สถานะการเชื่อมต่อของบัญชีปัจจุบัน — อ่านด้วยกลไกชุดเดียวกับหน้า
 * /workspace/plugins (loadConnectors + บัญชีของเจ้าของผ่าน platformAccounts /
 * kodchatAccounts + ตรวจ LINE token_verified_at) ใช้รหัสผู้ใช้ที่ยืนยันตัวตนแล้ว
 * จาก route เดิมเท่านั้น — ไม่ผ่าน AI, ไม่แตะข้อมูลลับ: คืนเฉพาะชื่อบริการ /
 * บัญชีภายนอก / สถานะ normalized แบบที่หน้านั้นแสดง. fail-closed: อ่านไม่ได้ =
 * error result (ไม่หลุดไป AI Gateway)
 */
async function accountConnectionsResult(accountId: string): Promise<ChatResult> {
  const sourceReference = "core/connector-loader.ts#loadConnectors";
  const startedAt = Date.now();
  emitExecutionEvent({ event: "tool.selected", toolId: "account.connections", sourceReference, status: "selected" });
  emitExecutionEvent({ event: "reader.started", toolId: "account.connections", sourceReference, status: "started" });
  try {
    const db = supabaseAdmin();
    const connectors = await loadConnectors(db);
    const bySlug = new Map(connectors.map((c) => [c.slug, c]));
    const ownSlug = new Map<string, string | null>();
    const external = new Map<string, { id: string; label: string | null }[]>();
    const lineAccounts = await listOwnedPlatformAccounts(db, accountId, "line");
    let lineVerified: boolean | null = false;
    if (lineAccounts.length > 0) {
      external.set("line", lineAccounts.map((a) => ({ id: a.externalAccountId, label: a.label })));
      const { data, error } = await db
        .from("line_channels")
        .select("channel_id")
        .in("channel_id", lineAccounts.map((a) => a.externalAccountId))
        .not("token_verified_at", "is", null)
        .limit(1);
      lineVerified = error ? null : Boolean(data?.length);
    }
    const kodchat = await getOwnedKodchatAccount(db, accountId);
    if (kodchat) {
      ownSlug.set("kodchat", kodchat.connectorSlug);
      external.set("kodchat", [{ id: kodchat.externalAccountId, label: kodchat.label }]);
    }
    for (const provider of ["facebook", "tiktok"] as const) {
      const own = await getOwnedPlatformAccount(db, accountId, provider);
      if (own) {
        ownSlug.set(provider, own.connectorSlug);
        external.set(provider, [{ id: own.externalAccountId, label: own.label }]);
      }
    }
    const stateOf = (connector: { status: string; enabled: boolean } | undefined | null, unavailable = false): string =>
      unavailable ? "ยังยืนยันสถานะไม่ได้"
      : !connector ? "not_connected"
      : connector.status === "error" ? "error"
      : connector.status === "connected" ? (connector.enabled ? "connected" : "partial")
      : "not_connected";
    const rows: string[][] = [];
    for (const tool of TOOLS) {
      if (["database", "cloud", "development", "automation"].includes(tool.capability)) continue;
      const isAccountScoped = ["kodchat", "facebook", "tiktok"].includes(tool.id);
      const connector = tool.id === "line"
        ? (lineVerified ? { status: "connected", enabled: true } : null)
        : isAccountScoped ? bySlug.get(ownSlug.get(tool.id) ?? "")
        : bySlug.get(tool.id);
      const unavailable = tool.id === "line" && lineVerified === null;
      const accounts = external.get(tool.id) ?? [];
      // คำถามถามเฉพาะที่เชื่อมต่อไว้แล้ว: บริการที่ไม่มีแถว connector และไม่มี
      // บัญชีของเจ้าของรายนี้ ไม่ใช่รายการเชื่อมต่อ จึงไม่แสดง
      if (!connector && accounts.length === 0 && !unavailable) continue;
      const state = stateOf(connector, unavailable);
      const displayName = tool.id === "line" ? "LINE Official Account" : tool.id === "facebook" ? "Facebook Page" : tool.name;
      const familyLabel = CAPABILITIES[tool.capability]?.label ?? tool.capability;
      const accountText = accounts.map((a) => a.label ?? a.id).filter(Boolean).join(", ") || "—";
      rows.push([displayName, accountText, CONNECTION_STATE_LABEL[state] ?? state, familyLabel]);
    }
    emitExecutionEvent({
      event: "reader.completed", toolId: "account.connections", sourceReference, status: "completed",
      durationMs: Date.now() - startedAt, recordCount: rows.length,
    });
    return {
      type: "table",
      title: "บริการที่บัญชีนี้เชื่อมต่อไว้ (สถานะจริงชุดเดียวกับ /workspace/plugins)",
      table: rows.length ? {
        columns: [
          { key: "service", label: "บริการ" },
          { key: "account", label: "บัญชีที่เชื่อมต่อ" },
          { key: "status", label: "สถานะ" },
          { key: "family", label: "หมวด" },
        ],
        rows,
      } : {
        columns: [{ key: "status", label: "สถานะ" }],
        rows: [["ยังไม่มีบริการเชื่อมต่อในบัญชีนี้"]],
      },
    };
  } catch {
    emitExecutionEvent({
      event: "reader.completed", toolId: "account.connections", sourceReference, status: "failed",
      durationMs: Date.now() - startedAt,
    });
    return { type: "error", code: "QUERY_FAILED", message: "อ่านสถานะการเชื่อมต่อไม่สำเร็จ", sourceReference };
  }
}

export async function accountListResult(accountId: string, toolId: AccountListCommand): Promise<ChatResult> {
  if (toolId === "account.connections") return accountConnectionsResult(accountId);
  const jobs = toolId === "job.list";
  const label = jobs ? "งาน" : "เอกสาร";
  const sourceReference = jobs ? "services/supabase/queries.ts#getJobs" : "services/canonical/document-list.ts#getRecentAccountDocuments";
  const startedAt = Date.now();
  emitExecutionEvent({ event: "tool.selected", toolId, sourceReference, status: "selected" });
  emitExecutionEvent({ event: "reader.started", toolId, sourceReference, status: "started" });
  try {
    const rows = jobs
      ? (await getJobs(undefined, { accountId, limit: 20 })).map(row =>
          [row.project_name, row.job_status, row.created_at?.slice(0, 10) ?? "—"])
      : (await getRecentAccountDocuments(accountId, 20)).map(row =>
          [row.title, row.status ?? "—", row.createdAt?.slice(0, 10) ?? "—"]);
    emitExecutionEvent({
      event: "reader.completed", toolId, sourceReference, status: "completed",
      durationMs: Date.now() - startedAt, recordCount: rows.length,
    });
    return {
      type: "table",
      title: `${label}ของบัญชีนี้`,
      table: rows.length ? {
        columns: [
          { key: "title", label: jobs ? "ชื่องาน" : "เลขเอกสาร" },
          { key: "status", label: "สถานะ" },
          { key: "created_at", label: "วันที่บันทึก" },
        ],
        rows,
      } : {
        columns: [{ key: "status", label: "สถานะ" }],
        rows: [[`ยังไม่มี${label}ของบัญชีนี้`]],
      },
    };
  } catch {
    emitExecutionEvent({
      event: "reader.completed", toolId, sourceReference, status: "failed",
      durationMs: Date.now() - startedAt,
    });
    return { type: "error", code: "QUERY_FAILED", message: `อ่าน${label}ของบัญชีไม่สำเร็จ`, sourceReference };
  }
}

export async function directReadResult(
  message: string,
): Promise<ChatResult | null> {
  const commands: Record<string, string> = {
    "ดูเอกสาร": "document.list",
    "ดูงาน": "job.list",
    "ดูรายการงาน": "job.list",
  };

  const command = commands[message.trim()];
  if (!command) return null;

  return await dispatcherTableResult(command, {}) ?? {
    type: "error",
    code: "QUERY_FAILED",
    message: "ไม่สามารถแสดงผลข้อมูลได้",
    sourceReference: command,
  };
}

async function localAiCommandResult(
  req: Request,
  message: string,
  cmd: import("./localAiBridge").LocalAiCommand,
): Promise<ChatResult | null> {
  switch (cmd.action) {
    case "finance.summary":
      return financeResult(req);
    case "partner.timeline": {
      const name = String(cmd.payload.name ?? "").trim();
      return name ? timelineResult(req, name) : null;
    }
    case "document.list": {
      const valid: DocumentType[] = ["invoice", "receipt", "quotation", "purchase_order", "delivery_order", "payment_voucher", "debt_notice"];
      const type = valid.find((v) => v === String(cmd.payload.type ?? "")) ?? null;
      return type ? documentResult(req, type, message) : null;
    }
    case "job.active":
      return dispatcherTableResult("job.active", {});
    case "job.list":
      return dispatcherTableResult("job.list", {});
    case "draft.list":
      return dispatcherTableResult("draft.list", {});
    case "debt.list":
      return dispatcherTableResult("debt.list", {});
    case "invoice.latest":
      return dispatcherTableResult("invoice.latest", {});
    default:
      return null;
  }
}

// ── entry ───────────────────────────────────────────────────────────────────

type PipelineLike = {
  text?: string;
  /** pipeline ตัดสินใจเส้นทางไว้แล้ว (deterministic) — composer ไม่จำแนกเจตนาซ้ำ */
  command?: string;
  pulse_node?: string;
  confirm_token?: string;
  confirm_action?: string;
  flex_preview?: unknown;
  doc_html?: string;
  workspace?: { sections?: ResultSectionLike[] };
  /** ผลลัพธ์แบบ structured ที่ pipeline ประกอบเอง (เช่น narrative ของ system guide) */
  cline_result?: unknown;
};

export async function buildChatResult(
  req: Request,
  message: string,
  pipeline: PipelineLike,
  localCommand?: import("./localAiBridge").LocalAiCommand | null,
): Promise<ChatResult | null> {
  // Rule 72 preview — confirmation (html/flex = preview ตัวจริงจาก board เดิม)
  if (pipeline.confirm_token) {
    return {
      type: "confirmation",
      text: pipeline.text ?? "",
      action: String(pipeline.confirm_action ?? ""),
      token: String(pipeline.confirm_token),
      html: pipeline.doc_html,
    };
  }
  if (pipeline.doc_html) {
    return { type: "document", title: "เอกสาร", html: pipeline.doc_html };
  }
  // คำตอบเชิงธุรกิจที่ pipeline ประกอบเอง (system guide) — ส่งต่อทั้งก้อน
  // ไม่แปลงเป็นตาราง/field-value และไม่เติมข้อมูลจาก reader ใด
  const composed = pipeline.cline_result;
  if (composed && typeof composed === "object" && (composed as { type?: unknown }).type === "narrative") {
    return composed as ChatResult;
  }
  // Existing board sections remain the fallback only when no canonical reader answers.
  const sectionBlocks = pipeline.workspace?.sections?.length
    ? sectionsToBlocks(pipeline.workspace.sections)
    : [];
  try {
    // LOCAL AI intent bridge (LOCAL AI RUNTIME mission, 2026-10-11): command
    // ที่ Local AI แปลได้มาก่อนหน้า เข้าสู่ path canonical เดิมตัวนี้โดยตรง
    // (finance_result / timeline_result / document_result / dispatcher) —
    // ไม่มี renderer ใหม่ ไม่มี data path ใหม่
    if (localCommand) {
      const r = await localAiCommandResult(req, message, localCommand);
      if (r) return r;
    }
    // คำถามวิธีใช้/เชื่อมต่อ/ตั้งค่าบริการ → องค์ประกอบของหน้าจอเดิม
    // /workspace/plugins (รายการบริการเดียวกับหน้านั้น + ขั้นตอน/ลิงก์ชุดเดิม +
    // ลิงก์เปิดหน้าต่างเชื่อมต่อจริง) แสดงผ่านช่อง sections เดิม.
    // ไม่พบบริการในรายการ หรือไม่ใช่คำถามลักษณะนี้ = ไม่แตะเส้นทางเดิม
    const connectionBlocks = connectionPanelBlocks(message);
    if (connectionBlocks.length > 0) {
      return { type: "sections", blocks: connectionBlocks };
    }
    // pipeline ระบุคำสั่งได้แล้ว (command/pulse_node) — ไม่จำแนกเจตนาซ้ำในชั้นนี้
    // และไม่เรียก reader ซ้ำกับที่ pipeline เรียกไปแล้ว
    const pipelineDecided = Boolean(pipeline.command || pipeline.pulse_node);
    if (!pipelineDecided && isFinanceIntent(message)) {
      // เส้นทางการเงินใน Workspace: platform ใช้ finance-summary เดิมเท่านั้น
      // บัญชีทั่วไปอ่านเฉพาะของตัวเองภายใต้ Account Scope; ถ้าไม่มีสิทธิ์/ไม่มี
      // ข้อมูลของตัวเอง ให้หยุดที่ผล denied นี้ ห้ามตกไป timeline/partner.find
      const scopeNow = currentDataScope();
      if (scopeNow?.mode === "platform") {
        const r = await financeResult(req);
        if (r) return r;
      } else if (scopeNow?.profileId) {
        const acct = await accountFinanceResult(scopeNow, scopeNow.profileId);
        return acct.result;
      } else {
        return {
          type: "error",
          code: "ACCESS_DENIED",
          message: "ไม่มีสิทธิ์อ่านข้อมูลการเงินของบัญชีนี้",
          sourceReference: "app/api/chat/_lib/accountFinance.ts#accountFinanceResult",
        };
      }
    }
    const name = pipelineDecided ? null : timelineIntentName(message);
    if (name) {
      const r = await timelineResult(req, name);
      if (r) return r;
    }
    const docType = pipelineDecided ? null : documentIntentType(message);
    if (docType) {
      const r = await documentResult(req, docType, message);
      if (r) return r;
    }
  } catch (error) {
    if (error instanceof ReaderFailure) {
      return {
        type: "error",
        code: error.code,
        message: error.message,
        sourceReference: error.sourceReference,
      };
    }
    return {
      type: "error",
      code: "QUERY_FAILED",
      message: "อ่านข้อมูลจาก Canonical Reader ไม่สำเร็จ",
      sourceReference: "app/api/chat/_lib/resultContract.ts#buildChatResult",
    };
  }
  if (sectionBlocks.length) return { type: "sections", blocks: sectionBlocks };
  return null;
}


export async function messageInboxResult(
  request: Request
): Promise<ChatResult> {
  try {
    const data = await proxyJson<{
      messages: Record<string, unknown>[];
      count: number;
    }>(request, "/api/workspace/messages");

    if (!Array.isArray(data.messages)) {
      throw new Error("Invalid message result");
    }

    const rows = [...data.messages]
      .sort((a, b) =>
        Date.parse(String(b.occurred_at ?? "")) -
        Date.parse(String(a.occurred_at ?? ""))
      )
      .slice(0, 30)
      .map(m => [
        String(m.occurred_at ?? "—"),
        String(m.direction ?? "—"),
        String(m.body_text ?? "—"),
        "canonical_messages:" +
          String(m.message_id ?? m.id ?? "—")
      ]);

    return {
      type: "table",
      title: `ข้อความ LINE OA ล่าสุด (${rows.length}/${data.messages.length}) — ยังไม่จำแนกคำถามราคาและสถานะตอบกลับ`,
      table: {
        columns: [
          { key: "date", label: "เวลา" },
          { key: "direction", label: "ทิศทาง" },
          { key: "text", label: "ข้อความ" },
          { key: "ref", label: "แหล่งข้อมูล" }
        ],
        rows
      }
    };
  } catch (error) {
    return {
      type: "error",
      code: error instanceof ReaderFailure
        ? error.code : "QUERY_FAILED",
      message: "อ่านข้อมูลข้อความไม่สำเร็จ",
      sourceReference: "/api/workspace/messages"
    };
  }
}
