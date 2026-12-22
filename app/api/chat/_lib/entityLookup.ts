/**
 * ENTITY LOOKUP (non-AI) — ตอบคำถามสั้น ๆ ที่เป็นชื่อบุคคล/นิติบุคคล/ชื่อ LINE/
 * อีเมล/เลขภาษี/โทร/ธนาคาร จากข้อมูลจริงของบัญชีที่ล็อกอินอยู่
 *
 * ไม่มีตัวอ่านใหม่: คำค้นวิ่งผ่าน dispatcher (`partner.find`, `partner.timeline`,
 * `job.list` — registry-gated read commands ที่ผูก DataScope อยู่แล้ว) และบทสนทนา
 * LINE อ่านผ่าน RPC เดิม `line_workspace_messages_for_owner` ตัวเดียวกับที่
 * Workspace account panel ใช้ ไม่มี AI ในเส้นทางนี้ และไม่มีการเขียนข้อมูล
 *
 * ทุกแถวที่ส่งกลับมีแหล่งที่มา + รหัสอ้างอิง + วันเวลา + สถานะจริง ถ้าไม่มี
 * หลักฐานก็รายงานว่าไม่พบ/ไม่มีข้อมูล ไม่เดาและไม่เติมเจ้าของให้แถวที่พิสูจน์ไม่ได้
 */
import { dispatch } from "@/engines/validation/dispatcher";
import { supabaseAdmin } from "@/services/supabase/queries";
import { hasQuestionPhrase, looksLikeSystemQuestion } from "./questionFrame";
import type { ChatResult } from "./chatResultTypes";

type PartnerRow = {
  id?: string;
  name?: string;
  partner_type_label?: string | null;
  phone?: string | null;
  address?: string | null;
  tax_id?: string | null;
  contact_name?: string | null;
  email?: string | null;
  bank_name?: string | null;
  bank_account_no?: string | null;
  line_user_id?: string | null;
  is_individual?: boolean | null;
  status?: string | null;
  created_at?: string | null;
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

type MessageRow = {
  message_id?: string;
  line_user_id?: string | null;
  line_name?: string | null;
  external_account_id?: string | null;
  external_account_label?: string | null;
  body_text?: string | null;
  direction?: string | null;
  message_type?: string | null;
  occurred_at?: string | null;
  status?: string | null;
  contact_status?: string | null;
};

const MAX_LOOKUP_LENGTH = 90;

/** คำที่เป็นกริยาคำสั่ง/สรุป — เส้นทางเดิม (pipeline/resultContract) เป็นเจ้าของ */
const COMMAND_WORDS =
  /(สรุป|รายงาน|สร้าง|ส่ง|ลบ|แก้ไข|เพิ่ม|ยกเลิก|ยืนยัน|เปิด|ประวัติ|ไทม์ไลน์|การเงิน|ลูกหนี้|ใบแจ้งหนี้|ใบเสร็จ|ใบเสนอราคา|ตั้งค่า|สถานะระบบ|สวัสดี|ขอบคุณ)/i;

const CONVERSATIONAL = /^(สวัสดี|หวัดดี|hello|hi|hey|ขอบคุณ|thank you|thanks|ok|โอเค|ครับ|ค่ะ)[\s!.]*$/i;

/** คำบอกเจตนาค้นหา — ตัดออกก่อนใช้เป็นคำค้น */
const LOOKUP_CUE = /^(ค้นหา|ค้น|หา|ดูข้อมูล|แสดงข้อมูล|ข้อมูล|ดู|แสดง)\s*/i;

/** ชนิดตัวตนที่บอกเจตนาค้นหาได้ชัด */
const ENTITY_NOUN =
  /(บริษัท|นิติบุคคล|บุคคล|คู่ค้า|ลูกค้า|ร้าน|ผู้ขาย|โรงโม่|บ่อทราย|บ่อดิน|ไลน์|line|อีเมล|เมล|ธนาคาร|เลขภาษี|เบอร์|โทรศัพท์|เลขบัญชี|ชื่อ)/i;

const norm = (v: unknown) => String(v ?? "").toLowerCase().replace(/\s+/g, "");
const digits = (v: unknown) => String(v ?? "").replace(/\D/g, "");
const dateOnly = (v: string | null | undefined) => (v ? String(v).slice(0, 10) : "—");
const money = (n: number | null | undefined) =>
  n === null || n === undefined ? null : `${Number(n).toLocaleString("th-TH", { maximumFractionDigits: 2 })} THB`;

const COLUMNS = [
  { key: "item", label: "รายการ" },
  { key: "detail", label: "รายละเอียด" },
  { key: "status", label: "สถานะ" },
  { key: "date", label: "วันที่" },
  { key: "ref", label: "แหล่งที่มา / รหัสอ้างอิง" },
];

function table(title: string, rows: string[][]): ChatResult {
  return { type: "table", title, table: { columns: COLUMNS, rows } };
}

/** ค่าที่มีรูปเป็นตัวระบุตัวตน: อีเมล / LINE id / เบอร์ / เลขภาษี / เลขบัญชี */
function identifierLike(text: string): boolean {
  return (
    /[\w.+-]+@[\w.-]+\.\w+/.test(text) ||
    /^U[0-9a-f]{32}$/i.test(text.trim()) ||
    text.replace(/\D/g, "").length >= 6
  );
}

type LookupIntent = { keyword: string; explicit: boolean };

/**
 * คืนเจตนาค้นหาเฉพาะเมื่อข้อความพิสูจน์ได้ว่าเป็นการถามหาตัวตน:
 *   - เป็นตัวระบุ (อีเมล/เบอร์/เลขภาษี/เลขบัญชี/LINE id)
 *   - มีคำบอกประเภทตัวตนหรือคำสั่งค้นหาอย่างชัดเจน
 *   - เป็นชื่อล้วนสั้น ๆ ที่ไม่มีคำถาม/อนุภาคประโยค
 * ข้อความอื่นคืน null เพื่อให้เส้นทางเดิม (registry → pipeline) ทำงาน
 */
function lookupIntent(text: string): LookupIntent | null {
  const q = text.trim().replace(/\s+/g, " ");
  if (!q || q.length > MAX_LOOKUP_LENGTH || q.includes("\n")) return null;
  if (CONVERSATIONAL.test(q)) return null;
  if (COMMAND_WORDS.test(q)) return null;
  if (identifierLike(q)) return { keyword: q, explicit: true };

  const stripNoun = (value: string) =>
    value.replace(ENTITY_NOUN, " ").replace(/\s+/g, " ").trim();

  const cue = q.match(LOOKUP_CUE);
  if (cue) {
    const rest = stripNoun(q.slice(cue[0].length)) || q.slice(cue[0].length).trim();
    if (rest) return { keyword: rest, explicit: true };
  }
  if (ENTITY_NOUN.test(q) && ENTITY_NOUN.test(q.replace(/^\S+\s*/, ""))) {
    const names = stripNoun(q.replace(ENTITY_NOUN, " "));
    if (names) return { keyword: names, explicit: true };
  }
  // ประโยคคำถาม (อะไร/คือ/ไหม/…) หรือคำถามเกี่ยวกับตัวระบบ ไม่ใช่ชื่อล้วน
  // — ต้องไม่ถูกส่งเป็น keyword ของ partner.find/job.list
  if (!hasQuestionPhrase(q) && !looksLikeSystemQuestion(q) && q.split(" ").length <= 6) {
    return { keyword: q, explicit: false };
  }
  return null;
}

/** บทสนทนา LINE ของบัญชีนี้ที่ชื่อผู้ติดต่อตรงกับคำค้น (owner-scoped RPC เดิม) */
async function lineConversationRows(
  ownerId: string,
  keyword: string,
): Promise<string[][]> {
  if (!ownerId) return [];
  const { data, error } = await supabaseAdmin().rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: ownerId,
    p_limit: 1000,
  });
  if (error) throw new Error(error.message);
  const rows = (Array.isArray(data) ? data : []) as MessageRow[];
  const kw = norm(keyword);
  const kwDigits = digits(keyword);

  const matched = rows.filter((m) => {
    if (norm(m.line_name).includes(kw)) return true;
    if (kw.length >= 4 && norm(m.line_user_id).includes(kw)) return true;
    return kwDigits.length >= 6 && digits(m.line_user_id).includes(kwDigits);
  });

  const byContact = new Map<string, { latest: MessageRow; count: number }>();
  const ordered = [...matched].sort(
    (a, b) => Date.parse(b.occurred_at ?? "") - Date.parse(a.occurred_at ?? ""),
  );
  for (const m of ordered) {
    const key = `${m.external_account_id ?? ""}:${m.line_user_id ?? ""}`;
    const existing = byContact.get(key);
    if (existing) existing.count += 1;
    else byContact.set(key, { latest: m, count: 1 });
  }

  return [...byContact.values()].slice(0, 10).map(({ latest, count }) => {
    const body = (latest.body_text ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    return [
      `บทสนทนา LINE · ${latest.line_name ?? latest.line_user_id ?? "ไม่ทราบชื่อ"}`,
      [
        latest.line_user_id ? `LINE ID ${latest.line_user_id}` : "ไม่มี LINE user id",
        latest.external_account_label ?? latest.external_account_id,
        `${count} ข้อความที่ตรง`,
        body ? `ล่าสุด: ${body}` : null,
        "ยังไม่มีหลักฐานผูกกับบริษัท (company_line_links ว่าง)",
      ]
        .filter(Boolean)
        .join(" · "),
      latest.contact_status ?? latest.status ?? "—",
      latest.occurred_at ?? "—",
      `messages:${latest.message_id ?? "—"} · line_workspace_messages_for_owner`,
    ];
  });
}

/** งานของบัญชีนี้ที่ชื่อโครงการ/ผู้ติดต่อตรงกับคำค้น (dispatcher job.list + owner axis) */
async function jobRows(keyword: string): Promise<string[][]> {
  const res = await dispatch("job.list", {});
  if (!res.ok || !Array.isArray(res.data)) return [];
  const kw = norm(keyword);
  return (res.data as Record<string, unknown>[])
    .filter((j) => norm(j.project_name).includes(kw) || norm(j.contact_name).includes(kw))
    .slice(0, 10)
    .map((j) => [
      `งาน · ${String(j.project_name ?? "—")}`,
      [j.contact_name, j.job_status].filter(Boolean).join(" · ") || "—",
      String(j.job_status ?? "—"),
      dateOnly(j.created_at as string | null),
      `jobs:${String(j.id ?? "—")} · services/supabase/queries.ts#getJobs`,
    ]);
}

/** แถวโปรไฟล์บุคคล/นิติบุคคลจากแถวจริงใน companies */
function partnerRows(p: PartnerRow): string[][] {
  const rows: string[][] = [
    [
      p.is_individual ? "บุคคล" : "นิติบุคคล",
      [p.name, p.partner_type_label].filter(Boolean).join(" · ") || "—",
      p.status || "—",
      dateOnly(p.created_at),
      `companies:${p.id ?? "—"}`,
    ],
  ];
  const field = (
    label: string,
    column: string,
    value: string | null | undefined,
    empty: string,
  ) => {
    rows.push([
      label,
      value || empty,
      "—",
      "—",
      `companies:${p.id ?? "—"} · field:${column}`,
    ]);
  };
  field("เลขภาษี", "tax_id", p.tax_id, "ไม่มีเลขภาษีในข้อมูล");
  field("โทรศัพท์", "phone", p.phone, "ไม่มีเบอร์โทรในข้อมูล");
  field("อีเมล", "email", p.email, "ไม่มีอีเมลในข้อมูล");
  field("LINE", "line_user_id", p.line_user_id, "ไม่มี LINE user id ในข้อมูล");
  field("ธนาคาร", "bank_name", p.bank_name, "ไม่มีชื่อธนาคารในข้อมูล");
  field("เลขบัญชี", "bank_account_no", p.bank_account_no, "ไม่มีเลขบัญชีในข้อมูล");
  return rows;
}

async function partnerTimelineRows(partnerId: string): Promise<string[][]> {
  const res = await dispatch("partner.timeline", { partner_id: partnerId });
  if (!res.ok || !res.data || typeof res.data !== "object") return [];
  const entries = ((res.data as { timeline?: TimelineEntry[] }).timeline ?? []).slice(0, 30);
  return entries.map((e) => {
    const documentId = e.document_id ?? e.artifacts?.find((a) => a.document_id)?.document_id;
    const reference = e.document_number
      ? `documents:${documentId ?? "—"} · ${e.document_number}`
      : e.business_event_id
        ? `business_events:${e.business_event_id}`
        : "business_events:—";
    return [
      e.title ?? e.document_number ?? e.business_event_id ?? "เหตุการณ์",
      [e.subtitle, money(e.amount)].filter(Boolean).join(" · ") || "—",
      e.status ?? "—",
      dateOnly(e.date),
      reference,
    ];
  });
}

/**
 * คืนผลลัพธ์แบบตารางเมื่อคำถามมีข้อมูลจริงให้แสดง (หรือเป็น lookup ที่ค้นแล้วไม่พบ)
 * คืน null เมื่อข้อความไม่ใช่ lookup — ปล่อยให้เส้นทางเดิมของ /api/chat ทำงานต่อ
 */
async function findPartners(keyword: string, whole?: string): Promise<PartnerRow[]> {
  const found = await dispatch("partner.find", { keyword });
  const rows = found.ok && Array.isArray(found.data) ? (found.data as PartnerRow[]) : [];
  if (rows.length > 0 || !whole || whole === keyword) return rows;
  const retry = await dispatch("partner.find", { keyword: whole });
  return retry.ok && Array.isArray(retry.data) ? (retry.data as PartnerRow[]) : [];
}

/**
 * คืนผลลัพธ์แบบตารางเฉพาะเมื่อมีข้อมูลจริงให้แสดง
 * คืน null เมื่อข้อความไม่ใช่เจตนาค้นหา หรือค้นแล้วไม่พบทั้งที่บทสนทนาดูเหมือนชื่อ —
 * ปล่อยให้เส้นทางเดิมของ /api/chat ตัดสินคำตอบ
 */
export async function entityLookupResult(
  message: string,
  ownerId: string,
): Promise<ChatResult | null> {
  const intent = lookupIntent(message);
  if (!intent) return null;

  const keyword = intent.keyword;
  const partners = await findPartners(keyword, message.trim());
  const kw = norm(keyword);
  const exact = partners.filter((p) => norm(p.name) === kw);
  const selected = exact.length === 1 ? exact[0] : partners.length === 1 ? partners[0] : null;

  const rows: string[][] = [];
  let title = `ผลค้นหาจากฐานข้อมูล: "${keyword}"`;

  if (selected?.id) {
    // พบตัวตนเดียว: แสดงโปรไฟล์ + ไทม์ไลน์ของตัวตนนั้น ไม่ดึงกลุ่มข้อมูลอื่น
    rows.push(...partnerRows(selected));
    rows.push(...(await partnerTimelineRows(String(selected.id))));
  } else if (partners.length > 1) {
    title = `พบ ${partners.length} รายที่ตรงกับ "${keyword}" — พิมพ์ชื่อเต็มเพื่อดูข้อมูล`;
    rows.push(
      ...partners.slice(0, 20).map((p) => [
        p.is_individual ? "บุคคล" : "นิติบุคคล",
        [p.name, p.partner_type_label, p.tax_id].filter(Boolean).join(" · "),
        p.status || "—",
        dateOnly(p.created_at),
        `companies:${p.id ?? "—"}`,
      ]),
    );
  } else {
    // ไม่พบตัวตน: ไล่ทีละชั้น (งาน → บทสนทนา LINE) ไม่ยิงทุกกลุ่มพร้อมกัน
    const jobs = await jobRows(keyword);
    if (jobs.length > 0) {
      rows.push(...jobs);
    } else {
      try {
        rows.push(...(await lineConversationRows(ownerId, keyword)));
      } catch {
        rows.push([
          "บทสนทนา LINE",
          "อ่านบทสนทนาของบัญชีไม่สำเร็จ",
          "QUERY_FAILED",
          "—",
          "line_workspace_messages_for_owner",
        ]);
      }
    }
  }

  if (rows.length === 0) {
    // ชื่อล้วนที่ค้นไม่พบ = ไม่ยืนยันเจตนา ให้เส้นทางเดิมตอบ ไม่เดาว่า "ไม่พบข้อมูล"
    if (!intent.explicit) return null;
    return table(`ไม่พบข้อมูล: "${keyword}"`, [
      [
        "ไม่พบข้อมูล",
        `ไม่พบบุคคล/นิติบุคคล/งาน/บทสนทนา LINE ที่ตรงกับ "${keyword}" ตามสิทธิ์ของบัญชีนี้`,
        "—",
        "—",
        "companies + jobs + line_workspace_messages_for_owner",
      ],
    ]);
  }

  return table(title, rows);
}
