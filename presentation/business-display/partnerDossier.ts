/**
 * partnerDossier — ประกอบ BusinessDisplayModel ของ "บุคคล/คู่ค้ารายเดียวกัน"
 * จากแถวต้นทางที่ผู้เรียกอ่านมาแล้ว (ไม่มีการ fetch, ไม่มีข้อมูลจำลอง)
 *
 * กติกา:
 *  - ทุก id ของ item = id ของแถวต้นทางนั้น (partner.id, messages.id, documents.id,
 *    debts.id, payments.id) ไม่สร้าง id ใหม่แทนของจริง
 *  - ความสัมพันธ์ถูกเก็บไว้เป็นคอลัมน์/รหัสอ้างอิง ไม่ยุบรวมเป็นตารางก้อนเดียว:
 *      ข้อความ → ไฟล์แนบ (mediaRef), เอกสาร → ไฟล์ (artifact), ยอดคงค้าง → เอกสาร
 *      (document_id), การชำระเงิน → ใบเสร็จ/ใบแจ้งหนี้ (receipt/invoice id)
 *  - รูปโปรไฟล์ LINE และรูปจากข้อความใช้ Viewer kind="image", ไฟล์เอกสารใช้ kind="pdf"
 *    ผ่าน block kind "media" ที่ BusinessDisplayRenderer แสดงด้วย primitive เดิม
 *  - ถ้าไม่มีค่า จะไม่สร้างแถวปลอม (ค่า null แสดง "—" ตาม Inspector เดิม)
 */

import type { PartnerSummary, PartnerTimelineEntry } from "@/core/shared/types";
import type { BusinessDisplayModel, DisplayBlock } from "./businessDisplayModel";

export interface DossierPartnerRow {
  id: string;
  name: string;
  code?: string | null;
  partner_type_label?: string | null;
  is_individual?: boolean | null;
  phone?: string | null;
  email?: string | null;
  tax_id?: string | null;
  bank_name?: string | null;
  bank_account_no?: string | null;
  line_user_id?: string | null;
  status?: string | null;
  /** URL รูปโปรไฟล์ LINE ที่ผู้เรียก resolve มาแล้ว (line profile picture) */
  line_picture_url?: string | null;
}

export interface DossierMediaRef {
  path?: string | null;
  mime?: string | null;
  size?: number | null;
  /** URL ที่ผู้เรียก resolve มาแล้วจาก storage path เดียวกัน */
  src?: string;
}

export interface DossierMessageRow {
  id: string;
  /** inbound = ข้อความเข้า (ผู้ติดต่อ) · อื่น ๆ = ข้อความออก (เรา) */
  direction: string;
  body_text?: string | null;
  occurred_at?: string | null;
  contact_name?: string | null;
  message_type?: string | null;
  /** ช่องทางการสื่อสารที่แถวต้นทางระบุ (line_events → LINE) */
  channel?: string | null;
  media?: DossierMediaRef | null;
}

export interface DossierDocumentRow {
  id: string;
  /** เลขที่เอกสาร — receipt_documents ไม่มีเลขที่ จึงอ้างด้วย id ต้นทางแทน */
  document_number?: string;
  document_type: string;
  status?: string | null;
  issue_date?: string | null;
  amount?: number | null;
  artifact?: DossierMediaRef | null;
}

export interface DossierDebtRow {
  id: string;
  document_id?: string | null;
  document_number?: string | null;
  principal_amount?: number | null;
  outstanding_amount?: number | null;
  status?: string | null;
  due_date?: string | null;
}

export interface DossierPaymentRow {
  id: string;
  amount: number;
  allocated_at?: string | null;
  receipt_document_id?: string | null;
  invoice_document_id?: string | null;
}

export interface PartnerDossierInput {
  partner: DossierPartnerRow;
  summary?: PartnerSummary | null;
  events?: PartnerTimelineEntry[];
  messages?: DossierMessageRow[];
  documents?: DossierDocumentRow[];
  debts?: DossierDebtRow[];
  payments?: DossierPaymentRow[];
  /** พิกัดจริงของคู่ค้ารายนี้ (line_events location / customer_sites) — ไม่มี = ไม่สร้างแผนที่ */
  locations?: DossierLocationRow[];
  /** หัวข้อที่แสดง — ไม่ระบุ = ใช้ partner.name จากฐานข้อมูล */
  title?: string;
}

export interface DossierLocationRow {
  id: string;
  label: string;
  lat: number;
  lng: number;
  ref?: string;
}

function money(n: number | null | undefined): string {
  if (n === null || n === undefined) return "—";
  return n.toLocaleString("th-TH", { maximumFractionDigits: 2 });
}

function fmtDate(d: string | null | undefined): string {
  if (!d) return "—";
  const t = new Date(d.length <= 10 ? d + "T00:00:00" : d);
  if (Number.isNaN(t.getTime())) return d;
  return t.toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" });
}

function fmtTime(d: string | null | undefined): string | undefined {
  if (!d) return undefined;
  const t = new Date(d);
  if (Number.isNaN(t.getTime())) return d;
  return t.toLocaleString("th-TH", {
    year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
  });
}

export function partnerDossierModel(input: PartnerDossierInput): BusinessDisplayModel {
  const p = input.partner;
  const messages = input.messages ?? [];
  const documents = input.documents ?? [];
  const debts = input.debts ?? [];
  const payments = input.payments ?? [];
  const events = input.events ?? [];
  const blocks: DisplayBlock[] = [];

  // 1) ตัวตนของคู่ค้า — fields/Inspector เดิม
  blocks.push({
    kind: "fields",
    id: `partner.fields.${p.id}`,
    title: "ข้อมูลคู่ค้า",
    fields: [
      { kind: "field", id: `partner.name.${p.id}`, label: "ชื่อ", value: p.name },
      {
        kind: "field",
        id: `partner.type.${p.id}`,
        label: "ประเภท",
        value: p.partner_type_label ?? (p.is_individual === true ? "บุคคล" : p.is_individual === false ? "นิติบุคคล" : "—"),
      },
      { kind: "field", id: `partner.code.${p.id}`, label: "รหัส", value: p.code ?? "—" },
      { kind: "field", id: `partner.phone.${p.id}`, label: "โทรศัพท์", value: p.phone ?? "—" },
      { kind: "field", id: `partner.email.${p.id}`, label: "อีเมล", value: p.email ?? "—" },
      { kind: "field", id: `partner.tax.${p.id}`, label: "เลขผู้เสียภาษี", value: p.tax_id ?? "—" },
      { kind: "field", id: `partner.bank.${p.id}`, label: "ธนาคาร", value: p.bank_name ?? "—" },
      { kind: "field", id: `partner.account.${p.id}`, label: "เลขบัญชี", value: p.bank_account_no ?? "—" },
      { kind: "field", id: `partner.line.${p.id}`, label: "LINE userId", value: p.line_user_id ?? "—" },
      { kind: "field", id: `partner.status.${p.id}`, label: "สถานะ", value: p.status ?? "—" },
    ],
  });

  // 2) รูป/ไฟล์ของรายเดียวกัน — รูปโปรไฟล์ LINE, รูปจากข้อความ, ไฟล์เอกสาร
  const mediaItems = [];
  if (p.line_picture_url) {
    mediaItems.push({
      kind: "media" as const,
      id: `partner.picture.${p.id}`,
      media: "image" as const,
      name: "line-profile-picture",
      src: p.line_picture_url,
      caption: "รูปโปรไฟล์ LINE",
      ref: `partner:${p.id}`,
    });
  }
  for (const m of messages) {
    if (!m.media) continue;
    const isPdf = (m.media.mime ?? "").includes("pdf") || (m.media.path ?? "").toLowerCase().endsWith(".pdf");
    mediaItems.push({
      kind: "media" as const,
      id: `message.media.${m.id}`,
      media: isPdf ? ("pdf" as const) : ("image" as const),
      name: m.media.path ?? `message-${m.id}`,
      src: m.media.src,
      mime: m.media.mime ?? undefined,
      size: m.media.size ?? undefined,
      caption: `จากข้อความ · ${fmtTime(m.occurred_at) ?? m.occurred_at ?? "ไม่ระบุเวลา"}`,
      ref: `message:${m.id}`,
    });
  }
  for (const d of documents) {
    if (!d.artifact) continue;
    mediaItems.push({
      kind: "media" as const,
      id: `document.artifact.${d.id}`,
      media: "pdf" as const,
      name: d.artifact.path ?? `${d.document_type} ${d.document_number ?? d.id}`,
      src: d.artifact.src,
      mime: d.artifact.mime ?? undefined,
      size: d.artifact.size ?? undefined,
      caption: `${d.document_type} ${d.document_number ?? d.id}`,
      ref: `document:${d.id}`,
    });
  }
  blocks.push({
    kind: "media",
    id: `partner.media.${p.id}`,
    title: "รูปและไฟล์ของคู่ค้ารายนี้",
    items: mediaItems,
  });

  // 3) ข้อความต้นฉบับตามลำดับเวลา — id = messages.id, ไฟล์แนบอ้างถึง media item เดียวกัน
  blocks.push({
    kind: "conversation",
    id: `partner.messages.${p.id}`,
    title: "ข้อความต้นฉบับ",
    messages: messages.map((m) => ({
      id: m.id,
      role: m.direction === "inbound" ? ("user" as const) : ("assistant" as const),
      text: m.body_text ?? "",
      at: fmtTime(m.occurred_at),
      sender: m.contact_name ?? undefined,
      channel: m.channel ?? undefined,
      avatarRef: p.line_picture_url ? `partner:${p.id}` : undefined,
      mediaRef: m.media ? `message:${m.id}` : undefined,
    })),
  });

  // 4) เอกสาร — คง id และเลขที่เอกสารไว้ตรวจสอบย้อนกลับ
  blocks.push({
    kind: "table",
    id: `partner.documents.${p.id}`,
    title: "เอกสาร",
    columns: [
      { key: "id", label: "document_id" },
      { key: "number", label: "เลขที่" },
      { key: "type", label: "ชนิด" },
      { key: "status", label: "สถานะ" },
      { key: "date", label: "วันที่" },
      { key: "amount", label: "ยอด" },
    ],
    rows: documents.map((d) => [
      d.id,
      d.document_number ?? d.id,
      d.document_type,
      d.status ?? "—",
      fmtDate(d.issue_date),
      money(d.amount),
    ]),
  });

  // 5) ยอดคงค้าง — อ้างถึงเอกสารต้นทางด้วย document_id
  blocks.push({
    kind: "table",
    id: `partner.debts.${p.id}`,
    title: "ยอดคงค้าง",
    columns: [
      { key: "id", label: "debt_id" },
      { key: "document", label: "เอกสาร" },
      { key: "principal", label: "เงินต้น" },
      { key: "outstanding", label: "คงเหลือ" },
      { key: "status", label: "สถานะ" },
      { key: "due", label: "ครบกำหนด" },
    ],
    rows: debts.map((d) => [
      d.id,
      d.document_number ?? d.document_id ?? "—",
      money(d.principal_amount),
      money(d.outstanding_amount),
      d.status ?? "—",
      fmtDate(d.due_date),
    ]),
  });

  // 6) การชำระเงิน — อ้างถึงใบเสร็จและใบแจ้งหนี้ต้นทาง
  blocks.push({
    kind: "table",
    id: `partner.payments.${p.id}`,
    title: "การชำระเงิน",
    columns: [
      { key: "id", label: "payment_id" },
      { key: "date", label: "วันที่" },
      { key: "amount", label: "ยอด" },
      { key: "receipt", label: "ใบเสร็จ" },
      { key: "invoice", label: "ใบแจ้งหนี้" },
    ],
    rows: payments.map((x) => [
      x.id,
      fmtDate(x.allocated_at),
      money(x.amount),
      x.receipt_document_id ?? "—",
      x.invoice_document_id ?? "—",
    ]),
  });

  // 6.5) แผนที่ — พิกัดจริงจาก line_events/customer_sites เท่านั้น: xy คำนวณจากการ
  // normalize lat/lng ของชุดนี้ลงกรอบ 0-100 ที่ชั้นประกอบนี้ (presentation ไม่รู้
  // provider) และเก็บ lat/lng/ref ไว้ใต้แผนที่เพื่อตรวจย้อนกลับ — ไม่มีพิกัดจริง
  // = ข้ามบล็อกนี้ ไม่ปักหมุดเดา
  const locations = (input.locations ?? []).filter((l) => Number.isFinite(l.lat) && Number.isFinite(l.lng) && l.lat !== 0 && l.lng !== 0);
  if (locations.length > 0) {
    const lats = locations.map((l) => l.lat); const lngs = locations.map((l) => l.lng);
    const minLat = Math.min(...lats); const maxLat = Math.max(...lats);
    const minLng = Math.min(...lngs); const maxLng = Math.max(...lngs);
    const spanLat = maxLat - minLat || 1; const spanLng = maxLng - minLng || 1;
    const pad = (v: number) => Math.min(92, Math.max(8, v));
    blocks.push({
      kind: "map",
      id: `partner.map.${p.id}`,
      title: "แผนที่ / พิกัดจริง",
      markers: locations.map((l, i) => ({
        kind: "map" as const,
        id: `partner.map.${p.id}.${l.id}`,
        label: l.label,
        x: locations.length === 1 ? 50 : pad(8 + ((l.lng - minLng) / spanLng) * 84),
        y: locations.length === 1 ? 50 : pad(92 - ((l.lat - minLat) / spanLat) * 84),
        ref: l.ref ?? `location:${l.id}`,
        lat: l.lat,
        lng: l.lng,
      })),
    });
  }

  // 7) เหตุการณ์/เอกสารตามลำดับเวลา — PartnerSummaryCard + PartnerTimelineList เดิม
  blocks.push({
    kind: "timeline",
    id: `partner.timeline.${p.id}`,
    title: "ลำดับเหตุการณ์",
    summary: input.summary ?? null,
    items: events,
  });

  // 8) รหัสอ้างอิงต้นทางของทั้งชุด (ตรวจย้อนกลับได้โดยไม่ต้องเปิดดีไซน์ใหม่)
  blocks.push({
    kind: "lines",
    id: `partner.refs.${p.id}`,
    title: "รหัสอ้างอิงต้นทาง",
    items: [
      { kind: "text", id: `ref.partner.${p.id}`, text: `partner.id = ${p.id}`, mono: true, tone: "muted" },
      { kind: "text", id: `ref.partner.line.${p.id}`, text: `line_user_id = ${p.line_user_id ?? "—"}`, mono: true, tone: "muted" },
      ...messages.slice(0, 5).map((m, i) => ({
        kind: "text" as const,
        id: `ref.message.${m.id}.${i}`,
        text: `messages.id = ${m.id}`,
        mono: true,
        tone: "muted" as const,
      })),
    ],
  });

  return {
    id: `partner.dossier.${p.id}`,
    title: input.title ?? p.name,
    domain: "partner",
    blocks,
  };
}
