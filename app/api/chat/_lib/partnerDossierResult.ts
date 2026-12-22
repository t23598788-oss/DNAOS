/**
 * partnerDossierResult — ผู้เรียก/ตัวประกอบ (producer) เพียงตัวเดียวของ
 * `partnerDossierModel` (presentation/business-display/partnerDossier.ts)
 *
 * หน้าที่: รับ "แถวต้นทางที่อ่านมาแล้ว" (ไม่ fetch เอง) แล้วแปลงเป็น
 * BusinessDisplayModel ของคู่ค้ารายเดียว เพื่อส่งเข้า Workspace ผ่านช่อง
 * `ChatResult type:"sections"` ที่ WorkspaceFrame มีอยู่แล้ว (case "sections")
 * → BusinessDisplayRenderer → Inspector / DataTable / Viewer / MapView /
 * PartnerTimeline เดิม
 *
 * ที่มาแต่ละส่วน (ทั้งหมดเป็น reader/คำสั่งอ่านที่ระบบมีอยู่แล้ว):
 *   identity, เอกสาร, ข้อความ+ไฟล์แนบ, หลักฐานรับเงิน, ยอดหนี้
 *                                  → GET /api/admin/relationships/{company_id}
 *   summary + ลำดับเหตุการณ์        → engines/validation/dispatcher#partner.timeline
 *   ยอดคงค้างรายเอกสาร              → dispatcher#debt.all
 *   การชำระเงิน (allocations)        → dispatcher#invoice.payments
 *   รูปโปรไฟล์ LINE                 → GET /api/admin/partners/{id}/line-messages
 *
 * กติกา: ไม่มีข้อมูลจำลอง ไม่สร้าง id แทนของจริง ไม่คำนวณเงินใหม่ — แถวไหน
 * ไม่มีในระบบก็ไม่ถูกสร้างขึ้น (บล็อกนั้นแสดง EmptyState ตามจริง) และไม่มี
 * การตีความ/เดาค่าแทนข้อมูลที่หายไป
 */

import type { PartnerSummary, PartnerTimelineEntry } from "@/core/shared/types";
import type { BusinessDisplayModel } from "@/presentation/business-display/businessDisplayModel";
import {
  partnerDossierModel,
  type DossierDocumentRow,
  type DossierMessageRow,
  type DossierPartnerRow,
  type DossierPaymentRow,
} from "@/presentation/business-display/partnerDossier";

/** แถวจาก GET /api/admin/relationships/{id} — เฉพาะฟิลด์ที่ใช้จริง */
export interface RelationshipReadPayload {
  company?: { id: string; name: string | null; tax_id: string | null; phone: string | null } | null;
  lineName?: string | null;
  messages?: {
    id: string;
    line_user_id?: string | null;
    raw_type?: string | null;
    raw_text?: string | null;
    line_name?: string | null;
    direction?: string | null;
    created_at?: string | null;
    media_path?: string | null;
    media_url?: string | null;
  }[];
  documents?: {
    id: string;
    table?: "invoices" | "standalone_documents" | string;
    invoice_no?: string | null;
    document_no?: string | null;
    document_type?: string | null;
    invoice_status?: string | null;
    status?: string | null;
    gross_amount?: number | null;
    total_amount?: number | null;
    invoice_date?: string | null;
    document_date?: string | null;
    created_at?: string | null;
  }[];
  receipts?: {
    id: string;
    line_event_id?: string | null;
    media_path?: string | null;
    media_url?: string | null;
    document_type?: string | null;
    vendor_name?: string | null;
    amount?: number | null;
    document_date?: string | null;
    status?: string | null;
    created_at?: string | null;
  }[];
}

/** แถวจาก dispatcher#debt.all / debt.current (invoice_payment_summary) */
export interface DebtReadRow {
  id: string;
  document_id?: string | null;
  document_number?: string | null;
  principal_amount?: number | null;
  outstanding_amount?: number | null;
  invoice_status?: string | null;
  created_at?: string | null;
}

/** แถวจาก dispatcher#invoice.payments (payment_allocations) */
export interface AllocationReadRow {
  id: string;
  amount?: number | null;
  allocated_at?: string | null;
  /** invoices.id ที่ allocation นี้ตัดชำระ (คอลัมน์จริงของ payment_allocations) */
  invoice_id?: string | null;
  receipt_document_id?: string | null;
  invoices?: {
    invoice_no?: string | null;
    customer_company_id?: string | null;
    companies?: { name?: string | null } | null;
  } | null;
}

export interface PartnerDossierResultInput {
  /** แถว companies ของคู่ค้ารายนี้ (dispatcher#partner.profile → getPartnerById) */
  partner: DossierPartnerRow;
  /** summary + timeline ที่สร้างจากแถวเอกสาร/เหตุการณ์จริง */
  summary?: PartnerSummary | null;
  events?: PartnerTimelineEntry[];
  relationship?: RelationshipReadPayload | null;
  debts?: DebtReadRow[];
  allocations?: AllocationReadRow[];
  /** URL รูปโปรไฟล์ LINE ที่ผู้เรียก resolve มาแล้ว */
  linePictureUrl?: string | null;
  /** พิกัดจริงของคู่ค้ารายนี้ (ผู้เรียกอ่านจาก getPartnerLocations เดิม) */
  locations?: import("@/presentation/business-display/partnerDossier").DossierLocationRow[];
}

function documentRows(rel: RelationshipReadPayload | null | undefined): DossierDocumentRow[] {
  const invoices: DossierDocumentRow[] = (rel?.documents ?? []).map((d) => {
    const isInvoice = d.table !== "standalone_documents";
    return {
      id: d.id,
      document_number: d.invoice_no ?? d.document_no ?? undefined,
      document_type: isInvoice ? "invoice" : String(d.document_type ?? "document"),
      status: d.invoice_status ?? d.status ?? null,
      issue_date: d.invoice_date ?? d.document_date ?? d.created_at ?? null,
      amount: d.gross_amount ?? d.total_amount ?? null,
      artifact: null,
    };
  });
  // receipt_documents = หลักฐานรับเงินที่ระบบบันทึกไว้จริง (vendor/ยอด/วันที่ ของ
  // เอกสารต้นฉบับ) — ไม่ใช่ตารางใหม่ ไม่ใช่ยอดที่คำนวณขึ้นเอง
  const receipts: DossierDocumentRow[] = (rel?.receipts ?? []).map((r) => ({
    id: r.id,
    document_type: String(r.document_type ?? "receipt"),
    status: r.status ?? null,
    issue_date: r.document_date ?? r.created_at ?? null,
    amount: r.amount ?? null,
    artifact: r.media_path || r.media_url
      ? { path: r.media_path ?? null, src: r.media_url ?? undefined, mime: null, size: null }
      : null,
  }));
  return [...invoices, ...receipts];
}

function messageRows(rel: RelationshipReadPayload | null | undefined): DossierMessageRow[] {
  return (rel?.messages ?? []).map((m) => ({
    id: m.id,
    // direction ที่บันทึกไว้จริง (inbound = ข้อความของผู้ติดต่อ) — ค่า default
    // ของ line_events คือ inbound ตาม schema เดิม ไม่ใช่การเดาเจตนา
    direction: m.direction ?? "inbound",
    body_text: m.raw_text ?? null,
    occurred_at: m.created_at ?? null,
    contact_name: m.line_name ?? rel?.lineName ?? null,
    message_type: m.raw_type ?? null,
    // แถวทั้งหมดใน relationship payload มาจาก line_events (ช่องทาง LINE) —
    // ไม่ได้เดาช่องทางจากข้อความ
    channel: "LINE",
    media: m.media_path || m.media_url
      ? { path: m.media_path ?? null, mime: null, size: null, src: m.media_url ?? undefined }
      : null,
  }));
}

interface DossierDebtOut {
  id: string;
  document_id: string | null;
  document_number: string | null;
  principal_amount: number | null;
  outstanding_amount: number | null;
  status: string | null;
  due_date: string | null;
}

function debtRows(debts: DebtReadRow[] | undefined, documents: DossierDocumentRow[]): DossierDebtOut[] {
  const partnerDocIds = new Set(documents.map((d) => d.id));
  return (debts ?? [])
    // ความสัมพันธ์จริงคือ invoices.id (document_id) ของเอกสารคู่ค้ารายนี้ —
    // เลือกด้วยรหัสต้นทางเท่านั้น ไม่ได้เดาจากชื่อ
    .filter((d) => partnerDocIds.has(String(d.document_id ?? d.id)))
    .map((d) => ({
      id: d.id,
      document_id: d.document_id ?? null,
      document_number: d.document_number ?? null,
      principal_amount: d.principal_amount ?? null,
      outstanding_amount: d.outstanding_amount ?? null,
      status: d.invoice_status ?? null,
      due_date: null,
    }));
}

function paymentRows(
  allocations: AllocationReadRow[] | undefined,
  documents: DossierDocumentRow[],
  relationship: RelationshipReadPayload | null | undefined,
): DossierPaymentRow[] {
  const invoiceNumberById = new Map(
    documents
      .filter((d) => d.document_type === "invoice")
      .map((d) => [d.id, d.document_number ?? d.id]),
  );
  const receiptIds = new Set((relationship?.receipts ?? []).map((r) => r.id));
  return (allocations ?? [])
    // ความสัมพันธ์จริง: allocation อ้าง invoices.id ที่ตัดชำระ หรือReceipt
    // ต้นทาง (receipt_document_id) ที่เป็นเอกสารของคู่ค้ารายนี้ — ไม่ได้เดาจากชื่อ
    // (embed invoices:invoice_id(...) ของ PostgREST คืน null ในฐานข้อมูลนี้
    // จึงต้องใช้รหัสคอลัมน์ตรง ไม่ใช่การตีความ)
    .filter((a) => (a.invoice_id ? invoiceNumberById.has(String(a.invoice_id)) : false)
      || (a.receipt_document_id ? receiptIds.has(String(a.receipt_document_id)) : false))
    .map((a) => ({
      id: a.id,
      amount: Number(a.amount ?? 0),
      allocated_at: a.allocated_at ?? null,
      receipt_document_id: a.receipt_document_id ?? null,
      invoice_document_id:
        (a.invoice_id ? invoiceNumberById.get(String(a.invoice_id)) : undefined)
        ?? a.invoices?.invoice_no
        ?? null,
    }));
}

/**
 * ประกอบ display model ของคู่ค้ารายเดียวจากแถวต้นทางที่อ่านมาแล้ว
 * คืน null เมื่อไม่มีแถวคู่ค้าเลย (ผู้เรียกจะไม่แสดงอะไรแทนการสร้างข้อมูล)
 */
export function partnerDossierFromReads(input: PartnerDossierResultInput): BusinessDisplayModel | null {
  const partner = input.partner;
  if (!partner?.id) return null;
  const rel = input.relationship ?? null;
  const documents = documentRows(rel);
  return partnerDossierModel({
    partner: { ...partner, line_picture_url: input.linePictureUrl ?? partner.line_picture_url ?? null },
    summary: input.summary ?? null,
    events: input.events ?? [],
    messages: messageRows(rel),
    documents,
    debts: debtRows(input.debts, documents),
    payments: paymentRows(input.allocations, documents, rel),
    locations: input.locations ?? [],
    title: partner.name || undefined,
  });
}
