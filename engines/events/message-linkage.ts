/**
 * MESSAGE → SOURCE LINKAGE (ทุกช่องทางเดียวกัน)
 *
 * ใช้ความสามารถเดิมของ DNA OS ในการเชื่อมโยงข้อความที่ได้รับเข้ากับข้อมูลต้นทาง:
 *   partner.find   → บุคคล/บริษัท (companies: ชื่อ, อีเมล, โทร, เลขภาษี, บัญชีธนาคาร)
 *   partner.timeline → เอกสาร (documents) และเหตุการณ์ต้นทาง (business_events)
 * ทุกการอ่านวิ่งผ่าน dispatcher ภายใต้ DataScope ที่ยืนยันแล้วของบัญชี —
 * ไม่มีตัวอ่านใหม่ ไม่มีตารางใหม่ และไม่ข้ามการตรวจสิทธิ์
 *
 * กติกา: คืนเฉพาะความสัมพันธ์ที่มีแถวจริงรองรับ ถ้าไม่พบให้ระบุว่าไม่พบหลักฐาน
 * ห้ามสร้างความสัมพันธ์ขึ้นเอง (ไม่เดาจากชื่อโดเมนอีเมลฟรี, ไม่เดาบริษัทจากคำในเนื้อหา)
 */
import { dispatch } from "@/engines/validation/dispatcher";
import type { DataScope } from "@/core/authority/data-scope";
import {
  classifyChannelMessage,
  redactSensitiveText,
  sanitizeChannelMessageBody,
  type ChannelMessageInput,
  type MessageClassification,
} from "./message-evidence";

export type MessageEvidenceLinkKind =
  | "owner_account"
  | "sender"
  | "recipient"
  | "person"
  | "company"
  | "document"
  | "transaction"
  | "business_event";

export interface MessageEvidenceLink {
  kind: MessageEvidenceLinkKind;
  label: string;
  detail: string;
  reference: string;
  date: string | null;
  status: string | null;
  amount: number | null;
}

export interface ChannelMessageEvidence {
  classification: MessageClassification;
  sanitizedBody: string;
  redactionCount: number;
  links: MessageEvidenceLink[];
  /** สิ่งที่ตรวจแล้วไม่พบ — ต้องรายงานตรง ๆ ไม่เติมความสัมพันธ์เอง */
  missing: string[];
  sourcesChecked: string[];
  /** เหตุการณ์/ความสัมพันธ์ที่ยืนยันได้จากแถวจริง (ไม่ใช่ข้อความที่อ้าง) */
  confirmed: string[];
  /** ผู้รับตรงกับบัญชีที่เชื่อมอยู่จริงหรือไม่ (null = ตรวจไม่ได้) */
  ownerMatched: boolean | null;
  scopeMode: string;
}

export interface ChannelMessageLinkageInput extends ChannelMessageInput {
  /** อีเมลของบัญชีที่เชื่อม Gmail ไว้ (ฝั่ง DNA OS) — ใช้ยืนยันผู้รับ */
  accountEmail?: string | null;
  scope: DataScope;
}

type PartnerRow = {
  id?: string;
  name?: string;
  partner_type_label?: string | null;
  phone?: string | null;
  email?: string | null;
  tax_id?: string | null;
  bank_name?: string | null;
  bank_account_no?: string | null;
  line_user_id?: string | null;
  is_individual?: boolean | null;
  status?: string | null;
};

type TimelineEntry = {
  date?: string;
  title?: string;
  subtitle?: string | null;
  status?: string | null;
  amount?: number | null;
  document_id?: string;
  document_number?: string;
  business_event_id?: string;
  artifacts?: { document_id?: string; document_number?: string; status?: string }[];
};

const FREE_MAIL_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "hotmail.com", "outlook.com", "live.com",
  "yahoo.com", "icloud.com", "me.com", "proton.me", "protonmail.com",
]);

function emailOf(value: string | null | undefined): string {
  const match = String(value ?? "").match(/[\w.+-]+@[\w.-]+\.\w+/);
  return match ? match[0].toLowerCase() : "";
}

function displayNameOf(value: string | null | undefined): string {
  const raw = String(value ?? "").replace(/<[^>]*>/g, "").replace(/["']/g, "").trim();
  return raw.length > 1 ? raw : "";
}

function splitAddresses(value: string | null | undefined): string[] {
  return String(value ?? "")
    .split(/[,;]/)
    .map((part) => emailOf(part))
    .filter(Boolean);
}

function maskAccount(account: string | null | undefined): string | null {
  const digits = String(account ?? "").replace(/\D/g, "");
  if (digits.length < 4) return null;
  return `••••${digits.slice(-4)}`;
}

function dateOnly(value: string | null | undefined): string | null {
  return value ? String(value).slice(0, 10) : null;
}

function norm(value: unknown): string {
  return String(value ?? "").toLowerCase().replace(/\s+/g, "");
}

function partnerLinks(partner: PartnerRow, why: string): MessageEvidenceLink[] {
  const id = String(partner.id ?? "");
  if (!id) return [];
  const isPerson = partner.is_individual === true;
  const links: MessageEvidenceLink[] = [
    {
      kind: isPerson ? "person" : "company",
      label: partner.name ?? "ไม่ทราบชื่อ",
      detail: [
        why,
        partner.email ? `อีเมล ${partner.email}` : null,
        partner.phone ? `โทร ${partner.phone}` : null,
        partner.tax_id ? `เลขภาษี ${partner.tax_id}` : null,
      ].filter(Boolean).join(" · "),
      reference: `companies:${id}`,
      date: null,
      status: partner.status ?? null,
      amount: null,
    },
  ];
  if (partner.bank_name || partner.bank_account_no) {
    links.push({
      kind: "transaction",
      label: `บัญชีการเงิน${partner.bank_name ? ` · ${partner.bank_name}` : ""}`,
      detail: partner.bank_account_no
        ? `เลขบัญชี ${maskAccount(partner.bank_account_no)} (ปิดเลขบางส่วน)`
        : "มีชื่อธนาคารในข้อมูล ไม่มีเลขบัญชี",
      reference: `companies:${id} · field:bank_account_no`,
      date: null,
      status: null,
      amount: null,
    });
  }
  return links;
}

function timelineLinks(partnerId: string, entries: TimelineEntry[]): MessageEvidenceLink[] {
  const links: MessageEvidenceLink[] = [];
  for (const entry of entries.slice(0, 12)) {
    const documentId = entry.document_id ?? entry.artifacts?.find((artifact) => artifact.document_id)?.document_id;
    const isDocument = Boolean(entry.document_number ?? documentId);
    links.push({
      kind: isDocument ? "document" : "business_event",
      label: entry.title ?? entry.document_number ?? entry.business_event_id ?? "เหตุการณ์",
      detail: [entry.subtitle, entry.status].filter(Boolean).join(" · ") || "ไม่มีรายละเอียดเพิ่มเติม",
      reference: isDocument
        ? `documents:${documentId ?? "—"}${entry.document_number ? ` · ${entry.document_number}` : ""}`
        : `business_events:${entry.business_event_id ?? "—"}`,
      date: dateOnly(entry.date),
      status: entry.status ?? null,
      amount: typeof entry.amount === "number" ? entry.amount : null,
    });
  }
  return links;
}

interface PartnerLookup {
  rows: PartnerRow[];
  /** true = dispatcher ปฏิเสธเพราะยังไม่มี scope ที่ยืนยันได้ (ไม่ใช่ "ไม่พบข้อมูล") */
  denied: boolean;
}

async function findPartners(keyword: string, scope: DataScope): Promise<PartnerLookup> {
  if (!keyword) return { rows: [], denied: false };
  const result = await dispatch("partner.find", { keyword }, false, scope);
  if (!result.ok) {
    const denied = result.violations.some((violation) => violation.startsWith("DATA_SCOPE_REQUIRED"));
    return { rows: [], denied };
  }
  return { rows: Array.isArray(result.data) ? (result.data as PartnerRow[]) : [], denied: false };
}

/**
 * อ่านข้อความช่องทางใดก็ได้ แล้วเชื่อมกับข้อมูลต้นทางของเจ้าของบัญชี
 * (ไม่อ่านตารางที่ไม่มีเจ้าของ เช่น bank_notifications/expense ทั้งระบบ)
 */
export async function linkChannelMessage(
  input: ChannelMessageLinkageInput,
): Promise<ChannelMessageEvidence> {
  const classification = classifyChannelMessage(input);
  const sanitized = sanitizeChannelMessageBody(input.body ?? "");
  const redactedSubject = redactSensitiveText(input.subject ?? "");
  const redactionCount = sanitized.redacted + redactedSubject.redacted;
  const sanitizedBody = sanitized.text || redactedSubject.text;

  const senderEmail = emailOf(input.from);
  const senderName = displayNameOf(input.from);
  const recipientEmails = [...new Set([
    ...splitAddresses(input.to),
    ...splitAddresses(input.cc),
  ])];
  const accountEmail = emailOf(input.accountEmail);
  const ownerMatched = accountEmail
    ? recipientEmails.includes(accountEmail)
    : recipientEmails.length > 0 ? null : null;

  const links: MessageEvidenceLink[] = [];
  const missing: string[] = [];
  const confirmed: string[] = [];
  const sourcesChecked = [
    "companies (partner.find)",
    "documents + business_events (partner.timeline)",
  ];

  if (accountEmail) {
    links.push({
      kind: "owner_account",
      label: accountEmail,
      detail: "บัญชี Gmail ที่เชื่อมกับ DNA OS ของผู้ใช้ที่ล็อกอิน",
      reference: `connect_external_accounts:gmail:${accountEmail}`,
      date: null,
      status: "connected",
      amount: null,
    });
    if (ownerMatched === true) confirmed.push(`ผู้รับมีบัญชี ${accountEmail} ของเจ้าของบัญชีอยู่ในรายการผู้รับ`);
    else if (recipientEmails.length > 0) missing.push(`ไม่พบ ${accountEmail} ในรายการผู้รับ/สำเนาของอีเมลนี้`);
  }

  if (senderEmail || senderName) {
    links.push({
      kind: "sender",
      label: senderName || senderEmail,
      detail: [senderEmail ? `อีเมล ${senderEmail}` : null, "ผู้ส่งตาม Message Header"]
        .filter(Boolean).join(" · "),
      reference: "gmail:payload.headers.From",
      date: null,
      status: null,
      amount: null,
    });
  }
  for (const recipient of recipientEmails.slice(0, 5)) {
    links.push({
      kind: "recipient",
      label: recipient,
      detail: "ผู้รับ/สำเนาตาม Message Header",
      reference: "gmail:payload.headers.To/Cc",
      date: null,
      status: null,
      amount: null,
    });
  }

  let partners: PartnerRow[] = [];
  let matchedBy = "";
  let denied = false;
  if (senderEmail) {
    const lookup = await findPartners(senderEmail, input.scope);
    partners = lookup.rows;
    denied = denied || lookup.denied;
    if (partners.length > 0) matchedBy = `ผู้ส่งตรงกับอีเมลในทะเบียนคู่ค้า (${senderEmail})`;
  }
  if (partners.length === 0 && !denied && senderName) {
    const lookup = await findPartners(senderName, input.scope);
    partners = lookup.rows;
    denied = denied || lookup.denied;
    if (partners.length > 0) matchedBy = `ชื่อผู้ส่งตรงกับทะเบียนคู่ค้า (${senderName})`;
  }
  if (partners.length === 0 && !denied && senderEmail) {
    const domain = senderEmail.split("@")[1] ?? "";
    if (domain && !FREE_MAIL_DOMAINS.has(domain)) {
      const lookup = await findPartners(domain, input.scope);
      partners = lookup.rows;
      denied = denied || lookup.denied;
      if (partners.length > 0) matchedBy = `โดเมนผู้ส่งตรงกับอีเมลของคู่ค้า (${domain})`;
    }
  }

  const exactByEmail = senderEmail
    ? partners.filter((partner) => norm(partner.email) === norm(senderEmail))
    : [];

  if (denied) {
    missing.push(
      "ยังตรวจสอบข้อมูลต้นทางไม่ได้: บัญชีนี้ยังไม่มีขอบเขตข้อมูลองค์กรที่ยืนยันแล้ว (DATA_SCOPE_REQUIRED) — ยังไม่ถือว่าพบหรือไม่พบความสัมพันธ์",
    );
  } else if (partners.length === 0) {
    missing.push(
      `ไม่พบผู้ส่งในทะเบียนบุคคล/บริษัทของบัญชีนี้ (ตรวจ companies.email / ชื่อ จาก "${senderEmail || senderName || "ไม่ระบุผู้ส่ง"}")`,
    );
    missing.push("จึงยังยืนยันความสัมพันธ์กับเอกสาร ธุรกรรม หรือเหตุการณ์ต้นทางไม่ได้");
  } else {
    const selected = exactByEmail.length === 1 ? exactByEmail[0]
      : partners.length === 1 ? partners[0]
      : null;

    if (selected?.id) {
      links.push(...partnerLinks(selected, matchedBy));
      confirmed.push(`ยืนยันผู้ส่ง/บริษัทจากแถวจริง: ${selected.name ?? selected.id} (companies:${selected.id})`);

      const timeline = await dispatch("partner.timeline", { partner_id: String(selected.id) }, false, input.scope);
      const entries = timeline.ok && timeline.data && typeof timeline.data === "object"
        ? ((timeline.data as { timeline?: TimelineEntry[] }).timeline ?? [])
        : [];
      const eventLinks = timelineLinks(String(selected.id), entries);
      if (eventLinks.length > 0) {
        links.push(...eventLinks);
        const docs = eventLinks.filter((link) => link.kind === "document").length;
        const events = eventLinks.filter((link) => link.kind === "business_event").length;
        confirmed.push(`พบเอกสาร ${docs} รายการ และเหตุการณ์ต้นทาง ${events} รายการของ ${selected.name ?? "คู่ค้ารายนี้"}`);
      } else {
        missing.push(`ไม่พบเอกสารหรือเหตุการณ์ต้นทางที่ผูกกับ ${selected.name ?? "คู่ค้ารายนี้"}`);
      }
    } else {
      // หลายราย = แสดงทุกราย ไม่เดารายแรก
      for (const partner of partners.slice(0, 8)) {
        links.push(...partnerLinks(partner, `ตรงกับคำค้นของผู้ส่ง (${matchedBy})`));
      }
      missing.push(`พบ ${partners.length} รายที่ตรงกับผู้ส่ง — ยังไม่ยืนยันว่าเป็นรายใดรายเดียว จึงไม่ผูกเอกสาร/เหตุการณ์`);
    }
  }

  return {
    classification,
    sanitizedBody,
    redactionCount,
    links,
    missing: [...new Set(missing)],
    sourcesChecked,
    confirmed: [...new Set(confirmed)],
    ownerMatched,
    scopeMode: input.scope?.mode ?? "none",
  };
}
