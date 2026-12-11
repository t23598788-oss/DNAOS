/**
 * Gmail plugin — คำอธิบายการเชื่อมต่อ/ขอบเขตข้อมูล/เส้นทางประมวลผล (UI + route ใช้ร่วมกัน)
 *
 * ที่มา: หน้า Workspace Plugin เดิมมีLINE / Kob Chat / Facebook / TikTok แต่ไม่มี
 * Gmail ทั้งที่ระบบมี OAuth app + Edge functions ที่อ่านอีเมลอยู่แล้ว (bank-email-sync,
 * subscription-email-sync). โมดูลนี้เป็น "ข้อมูลอ่านอย่างเดียว" ที่อธิบายของจริง:
 *
 *   - ไม่มี credential/token ใด ๆ ในไฟล์นี้ และไม่เรียก API
 *   - scope ที่แสดง = scope ที่ connector ประกาศไว้จริง (gmail.readonly)
 *   - ปลายทางที่แสดง = ตาราง/engine ที่มีอยู่ในโค้ดแล้ว (ไม่ใช่แผน)
 *
 * กติกา: ห้ามสัญญาความสามารถที่ยังไม่มีโค้ดรองรับ — ถ้ายังไม่ต่อ ให้เขียนว่าไม่ต่อ
 */

export const GMAIL_PROVIDER = "gmail" as const;

/** ค่าที่ต้องมีใน connector ของ OAuth app (ไม่ใช่ของ connector รายบัญชี) */
export type GmailOAuthAppConfig = {
  authorizeUrl: string;
  tokenUrl: string;
  clientId: string;
  redirectUri: string;
  scope: string;
};

export type GmailDataScope = {
  label: string;
  scope: string;
  reads: string;
  purpose: string;
};

/** ขอบเขตการรับข้อมูล — ตรงกับ scope เดียวที่ connector ขอจริง */
export const GMAIL_SCOPES: GmailDataScope[] = [
  {
    label: "อ่านข้อความอีเมล (อ่านอย่างเดียว)",
    scope: "https://www.googleapis.com/auth/gmail.readonly",
    reads: "หัวข้อ ผู้ส่ง ผู้รับ และเนื้อความของข้อความที่ตรงเงื่อนไขผู้ส่งที่ระบบกำหนด",
    purpose: "ยืนยันธุรกรรมธนาคารและติดตามค่าบริการรายเดือน",
  },
];

export type GmailProcessingStage = {
  stage: string;
  mechanism: string;
  where: string;
};

/** กลไกประมวลผลจริง (ชื่อฟังก์ชัน/engine ที่มีในรีโป) */
export const GMAIL_PROCESSING: GmailProcessingStage[] = [
  {
    stage: "รับโทเค็น",
    mechanism: "app/api/internal/gmail/token (bridge) + supabase/functions/_shared/gmail-client.ts",
    where: "Connector lifecycle: ทุกการอ่านต้องผ่าน requireConnector (status=connected + enabled)",
  },
  {
    stage: "คัดกรองอีเมลธนาคาร",
    mechanism: "supabase/functions/bank-email-sync — Gmail query from:kasikornbank.com แล้ว parseKBizEmail() (regex)",
    where: "ตาราง public.bank_notifications",
  },
  {
    stage: "คัดกรองค่าบริการรายเดือน",
    mechanism: "supabase/functions/subscription-email-sync — 8 กฎผู้ให้บริการ, regex-first (ไม่เรียก LLM ใน cloud)",
    where: "ตาราง public.subscription_services (+ company_expenses เมื่ออ่านยอดได้)",
  },
  {
    stage: "ยืนยันตัวตนบัญชี",
    mechanism: "users/me/profile ของ Gmail API ที่ callback OAuth (identity_url)",
    where: "public.connect_external_accounts.owner_user_id + audit_logs",
  },
];

export type GmailSiloTarget = {
  silo: string;
  tables: string;
  purpose: string;
};

/** Silo ปลายทาง */
export const GMAIL_SILOS: GmailSiloTarget[] = [
  {
    silo: "หลักฐานธนาคาร / การเงิน",
    tables: "bank_notifications (gmail_message_id, raw_subject, raw_body, reference_number, amount)",
    purpose: "หลักฐานธนาคารอิสระแทนสลิป — ใช้ยืนยันการโอนและ reverse-match กับสลิป/ใบสั่งซื้อ",
  },
  {
    silo: "ต้นทุนและโครงสร้างพื้นฐาน",
    tables: "subscription_services → company_expenses (document_type=subscription)",
    purpose: "ต้นทุน SaaS รายเดือน หมวดค่าใช้จ่าย และงบของบัญชี",
  },
  {
    silo: "ความสัมพันธ์บัญชีต้นทาง (Connect)",
    tables: "connect_external_accounts (owner_user_id, credential_ref)",
    purpose: "ผูกอีเมลที่ยืนยันแล้วกับ Canonical User และกำหนดขอบเขตว่าใครอ่านของใคร",
  },
];

export type GmailDownstream = {
  consumer: string;
  what: string;
};

/** ความสามารถที่นำข้อมูลไปใช้ต่อ (ของจริงในโค้ด) */
export const GMAIL_DOWNSTREAM: GmailDownstream[] = [
  {
    consumer: "Payment Verification (Rule 115)",
    what: "process-classified-image.ts / receipt-reconcile-sweep ใช้ bank_notifications เป็นหลักฐานธนาคารก่อน auto-confirm สลิป",
  },
  {
    consumer: "ใบสั่งซื้อและแจ้งลูกค้า",
    what: "bank-email-sync จับคู่ business_events สถานะ awaiting_payment → payment_confirmed แล้วแจ้งลูกค้าผ่าน LINE",
  },
  {
    consumer: "จ่ายพันธมิตร",
    what: "matchPendingPartnerPayableOnNewEmail → partner_payable_requests.completed + bank_email_verified",
  },
  {
    consumer: "รายงานการเงิน",
    what: "/api/admin/finance-summary, services/canonical/transaction-detail, accountFinance (งบของบัญชี)",
  },
];

/** คู่มือตั้งค่า (แสดงในหน้าตั้งค่า plugin) */
export const GMAIL_SETUP_STEPS: { title: string; text: string }[] = [
  {
    title: "1. กดปุ่มอนุญาต",
    text: "ระบบจะพาไปหน้าอนุญาตของ Google ตาม OAuth app เดิมของ DNA OS (บัญชีที่ลงชื่อคือบัญชีที่จะเชื่อม ไม่ใช่ของผู้อื่น)",
  },
  {
    title: "2. เลือกบัญชีและยอมรับสิทธิ์ที่ระบบขอ",
    text: "สิทธิ์ที่ขอคือ gmail.modify + gmail.labels เท่านั้น (ไม่ขอสิทธิ์ลบถาวร mail.google.com) — การอนุญาตไม่ได้หมายความว่าระบบจะส่ง ลบ หรือประมวลผลอีเมลอัตโนมัติ ทุกคำสั่งต้องมาจากผู้ใช้เป็นครั้ง ๆ",
  },
  {
    title: "3. กลับมาที่หน้านี้",
    text: "หลังอนุญาต ระบบตรวจ users/me/profile เพื่อยืนยันว่าอีเมลใดถูกเชื่อม แล้วบันทึกความสัมพันธ์กับบัญชีของคุณ",
  },
];

export const GMAIL_NOTES = {
  readOnly:
    "DNA OS อ่านอีเมลตามเงื่อนไขผู้ส่งที่กำหนดเท่านั้น และเก็บเนื้อความไว้เป็นหลักฐาน (สูงสุด 4,000 ตัวอักษรต่อฉบับ)",
  ownership:
    "การเชื่อมต่อผูกกับบัญชีผู้ใช้ที่ลงชื่อ (owner_user_id) — ผู้ใช้อื่นมองไม่เห็นและใช้ connector นี้ไม่ได้",
  duplicate:
    "ถ้าบัญชีนี้เชื่อม Gmail ไว้แล้ว ระบบจะใช้ connector เดิม ไม่สร้างซ้ำ",
} as const;

export type GmailConnectionView = {
  ok: boolean;
  provider: typeof GMAIL_PROVIDER;
  registered: boolean;
  connected: boolean;
  credential_status: "disconnected" | "connecting" | "connected" | "error" | null;
  email: string | null;
  connector_slug: string | null;
  identity_verified_at: string | null;
  scope: string;
  /** สิทธิ์ที่ Google grant จริงครั้งล่าสุด (tokenBody.scope) — ว่าง = ยังไม่มี grant ชุดใหม่ */
  granted_scope: string;
  last_error: string | null;
  authorize_ready: boolean;
  blocked_reason: string | null;
  /** การตั้งค่าติดตามรายบัญชี — ทุกหมวดปิดเป็นค่าเริ่มต้น */
  tracking: GmailTrackingSettings;
};

/**
 * หมวดข้อมูลที่ผู้ใช้เลือกติดตามได้รายบัญชี (DNA-000238).
 *
 * กติกาความจริง (ห้ามสัญญาเกินโค้ด): ค่าเริ่มต้นทุกหมวด = false (ไม่เปิด
 * ประมวลผลอัตโนมัติ). `supported` = มีผู้บริโภครายบัญชีจริงในโค้ดที่อ่าน
 * ค่านี้ — ปัจจุบันมีเฉพาะ `messages` (Workspace Inbox adapter). หมวดที่
 * supported=false เก็บค่าไว้ได้ แต่ไม่มีการประมวลผลรายบัญชีใด ๆ เกิดขึ้น
 * และจะไม่ใช้ connector/กล่องอีเมลระดับ platform แทนบัญชีของผู้ใช้.
 */
export type GmailTrackingCategoryId =
  | "messages"
  | "contacts"
  | "finance"
  | "subscriptions"
  | "documents"
  | "news";

export type GmailTrackingSettings = Record<GmailTrackingCategoryId, boolean>;

export const GMAIL_TRACKING_DEFAULTS: GmailTrackingSettings = {
  messages: false,
  contacts: false,
  finance: false,
  subscriptions: false,
  documents: false,
  news: false,
};

export type GmailTrackingCategory = {
  id: GmailTrackingCategoryId;
  label: string;
  reads: string;
  supported: boolean;
  note: string;
};

export const GMAIL_TRACKING_CATEGORIES: GmailTrackingCategory[] = [
  {
    id: "messages",
    label: "ข้อความและอีเมล",
    reads: "หัวข้อ ผู้ส่ง และเนื้อความอีเมลในกล่องจดหมายของคุณ (อ่านอย่างเดียว)",
    supported: true,
    note: "ใช้งานผ่าน Workspace Inbox เมื่อเปิดหมวดนี้และ connector ของบัญชีคุณผ่านการอนุญาต + เปิดใช้งานแล้วเท่านั้น",
  },
  {
    id: "contacts",
    label: "ผู้ติดต่อและตัวตนบุคคล",
    reads: "ชื่อและที่อยู่อีเมลของผู้ส่ง/ผู้รับ",
    supported: false,
    note: "ยังไม่รองรับรายบัญชี — ยังไม่มีตัวประมวลผลผู้ติดต่อจาก Gmail รายบัญชี",
  },
  {
    id: "finance",
    label: "ธุรกรรมทางการเงิน",
    reads: "อีเมลยืนยันธุรกรรมธนาคาร",
    supported: false,
    note: "ยังไม่รองรับรายบัญชี — งานธนาคารระดับ platform เดิมไม่ถูกใช้แทนบัญชีของคุณ และไม่ถูกแก้ในรอบนี้",
  },
  {
    id: "subscriptions",
    label: "ค่าบริการและ Subscription",
    reads: "อีเมลใบแจ้งค่าบริการรายเดือน",
    supported: false,
    note: "ยังไม่รองรับรายบัญชี — งาน subscription ระดับ platform เดิมไม่ถูกใช้แทนบัญชีของคุณ และไม่ถูกแก้ในรอบนี้",
  },
  {
    id: "documents",
    label: "เอกสารและใบแจ้งหนี้",
    reads: "เอกสารและใบแจ้งหนี้ที่แนบหรืออ้างในอีเมล",
    supported: false,
    note: "ยังไม่รองรับรายบัญชี — ยังไม่มีตัวประมวลผลเอกสารจาก Gmail รายบัญชี",
  },
  {
    id: "news",
    label: "ข่าวสารและบริการที่ติดตาม",
    reads: "จดหมายข่าวและการแจ้งเตือนจากบริการที่ติดตาม",
    supported: false,
    note: "ยังไม่รองรับรายบัญชี — ยังไม่มีตัวประมวลผลข่าวสารจาก Gmail รายบัญชี",
  },
];

/** อ่านค่าตั้งค่าจาก config ของแถวบัญชี — ค่าที่ไม่ใช่ boolean=true ถือว่าปิดทั้งหมด (fail-closed) */
export function readGmailTrackingSettings(config: unknown): GmailTrackingSettings {
  const out: GmailTrackingSettings = { ...GMAIL_TRACKING_DEFAULTS };
  if (!config || typeof config !== "object" || Array.isArray(config)) return out;
  const tracking = (config as Record<string, unknown>).tracking;
  if (!tracking || typeof tracking !== "object" || Array.isArray(tracking)) return out;
  const record = tracking as Record<string, unknown>;
  for (const category of GMAIL_TRACKING_CATEGORIES) {
    out[category.id] = record[category.id] === true;
  }
  return out;
}

/**
 * ตรวจค่าจากคำขอของผู้ใช้ — ต้องเป็น object เท่านั้น; แต่ละหมวดยอมรับเฉพาะ
 * boolean true (อย่างอื่น = false). คีย์ที่ไม่รู้จักถูกตัดทิ้ง ไม่ถูกบันทึก.
 */
export function parseGmailTrackingInput(value: unknown): GmailTrackingSettings | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const out: GmailTrackingSettings = { ...GMAIL_TRACKING_DEFAULTS };
  for (const category of GMAIL_TRACKING_CATEGORIES) {
    out[category.id] = record[category.id] === true;
  }
  return out;
}

// ── DNA-000239: สิทธิ์รายบัญชี (แยก "สิทธิ์" ออกจาก "คำสั่งดำเนินงาน") ──────────
// การได้ grant จาก Google ไม่เปิดการส่ง/ลบ/ประมวลผลใด ๆ อัตโนมัติ — ทุก
// operation ต้องมาจากคำขอชัดเจนของผู้ใช้ต่อครั้ง และผ่าน scope gate ก่อนเสมอ.
// ชุดที่ขอที่น้อยที่สุด: gmail.modify (อ่าน/แต่ง/ส่ง/ร่าง/ถังขยะ/watch/history/
// ไฟล์แนบ) + gmail.labels (สร้าง/แก้/ลบป้ายกำกับ). ไม่ขอ mail.google.com
// จึงไม่มี permanent delete (messages.delete/threads.delete/batchDelete).

export type GmailScopeId = "readonly" | "modify" | "compose" | "send" | "labels" | "metadata" | "mail";

export const GMAIL_SCOPE_URLS: Record<GmailScopeId, string> = {
  readonly: "https://www.googleapis.com/auth/gmail.readonly",
  modify: "https://www.googleapis.com/auth/gmail.modify",
  compose: "https://www.googleapis.com/auth/gmail.compose",
  send: "https://www.googleapis.com/auth/gmail.send",
  labels: "https://www.googleapis.com/auth/gmail.labels",
  metadata: "https://www.googleapis.com/auth/gmail.metadata",
  mail: "https://mail.google.com/",
};

export const GMAIL_REQUESTED_SCOPE_IDS: GmailScopeId[] = ["modify", "labels"];

export const GMAIL_REQUESTED_SCOPES: string = GMAIL_REQUESTED_SCOPE_IDS.map((id) => GMAIL_SCOPE_URLS[id]).join(" ");

export const GMAIL_ACCOUNT_SCOPES: { id: GmailScopeId; label: string; scope: string; note: string }[] = [
  {
    id: "modify",
    label: "อ่าน เขียน ส่ง จัดการร่าง ป้ายกำกับสถานะ และถังขยะ (ไม่ลบถาวร)",
    scope: GMAIL_SCOPE_URLS.modify,
    note: "ครอบคลุม messages/drafts/attachments/history/watch/trash ผ่าน Gmail API — ใช้เฉพาะเมื่อผู้ใช้สั่งเป็นครั้ง ๆ เท่านั้น",
  },
  {
    id: "labels",
    label: "สร้าง แก้ไข และลบป้ายกำกับ",
    scope: GMAIL_SCOPE_URLS.labels,
    note: "labels.create/update/delete ต้องการ scope นี้โดยตรง (modify ไม่ครอบคลุมการจัดการป้ายกำกับ)",
  },
];

/** normalize scope token: รูปแบบไม่มี www และ bare "gmail.modify" คืออันเดียวกัน */
export function normalizeGmailScopeUrl(value: string): string {
  const raw = value.trim();
  if (!raw) return "";
  if (/^[a-z][a-z0-9_.-]*$/i.test(raw) && (raw.startsWith("gmail.") || raw === "openid" || raw === "email" || raw === "profile")) {
    return raw.startsWith("gmail.") ? `https://www.googleapis.com/auth/${raw}` : raw;
  }
  return raw.replace("://googleapis.com/", "://www.googleapis.com/");
}

export function parseGmailScopeString(value: unknown): string[] {
  if (typeof value !== "string") return [];
  const out: string[] = [];
  for (const part of value.split(/\s+/)) {
    const normalized = normalizeGmailScopeUrl(part);
    if (normalized && !out.includes(normalized)) out.push(normalized);
  }
  return out;
}

/**
 * ชุดสิทธิ์ที่ grant จริงจาก config ของ connector รายบัญชี.
 * - มี key `granted_scope` อยู่ (แม้เป็น "" ) = ใช้ค่านั้นเท่านั้น (ว่าง = ชุดว่าง เสมอ)
 * - ไม่มี key เลย (connector เก่าก่อน DNA-000239) = fallback อ่านจาก `scope` เดิม
 *   (legacy readonly) — ไม่ใช่การ grant ใหม่ และไม่ครอบ write actions
 */
export function grantedGmailScopeUrls(config: unknown): string[] {
  if (!config || typeof config !== "object" || Array.isArray(config)) return [];
  const record = config as Record<string, unknown>;
  if (Object.prototype.hasOwnProperty.call(record, "granted_scope")) {
    return parseGmailScopeString(record.granted_scope);
  }
  return parseGmailScopeString(record.scope);
}

export function gmailScopeGrantedByUrls(urls: readonly string[], scopeId: GmailScopeId): boolean {
  const set = new Set(urls.map(normalizeGmailScopeUrl));
  if (set.has(GMAIL_SCOPE_URLS.mail)) return true;
  if (set.has(GMAIL_SCOPE_URLS.modify) && scopeId !== "modify" && scopeId !== "labels" && scopeId !== "mail") return true;
  return set.has(GMAIL_SCOPE_URLS[scopeId]);
}

export function gmailScopeGranted(config: unknown, scopeId: GmailScopeId): boolean {
  return gmailScopeGrantedByUrls(grantedGmailScopeUrls(config), scopeId);
}

export function gmailAnyScopeGranted(config: unknown, scopeIds: readonly GmailScopeId[]): boolean {
  const urls = grantedGmailScopeUrls(config);
  return scopeIds.some((id) => gmailScopeGrantedByUrls(urls, id));
}

export function gmailFullyGranted(config: unknown): boolean {
  return gmailScopeGranted(config, "modify") && gmailScopeGranted(config, "labels");
}

export type GmailCapabilityAction = {
  action: string;
  label: string;
  detail: string;
  /** scope ใด scope หนึ่งที่ grant ไว้ก็เพียงพอสำหรับ action นี้ (any-of) */
  scopeIds: GmailScopeId[];
};

export type GmailCapabilityGroup = {
  id: string;
  title: string;
  actions: GmailCapabilityAction[];
};

/** Catalog 9 ความสามารถ — แหล่งเดียวกับ UI (Form) และ allowlist/scope-gate (gmailAccount) */
export const GMAIL_CAPABILITY_GROUPS: GmailCapabilityGroup[] = [
  {
    id: "receiveRead",
    title: "รับและอ่านอีเมล",
    actions: [
      { action: "listMessages", label: "รายการข้อความ", detail: "ค้นหา/แสดงรายการข้อความด้วย q, labelIds, maxResults, pageToken (สูงสุด 100 ต่อคำขอ ไม่วนหน้าอัตโนมัติ)", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "getMessage", label: "อ่านข้อความฉบับเดียว", detail: "format full/minimal/metadata/raw", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "listThreads", label: "รายการเธรด", detail: "เธรดตาม q/labelIds (สูงสุด 100 ต่อคำขอ)", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "getThread", label: "อ่านเธรดฉบับเดียว", detail: "ข้อความทั้งหมดในเธรด", scopeIds: ["readonly", "modify", "metadata"] },
    ],
  },
  {
    id: "composeSend",
    title: "เขียนและส่งอีเมล",
    actions: [
      { action: "sendMessage", label: "ส่งอีเมลใหม่", detail: "สร้าง raw RFC822 จาก to/subject/body/ไฟล์แนบที่ผู้ใช้ระบุ แล้ว messages.send", scopeIds: ["send", "modify", "compose"] },
    ],
  },
  {
    id: "replyForward",
    title: "ตอบกลับและส่งต่อ",
    actions: [
      { action: "replyMessage", label: "ตอบกลับข้อความเดิม", detail: "อ้าง threadId + In-Reply-To/References จากฉบับต้นทาง (อ่านต้นทางด้วย token ของบัญชีเจ้าของ)", scopeIds: ["send", "modify", "compose"] },
      { action: "forwardMessage", label: "ส่งต่อข้อความเดิม", detail: "สร้างฉบับใหม่หัวข้อ Fwd: พร้อมเนื้อต้นทาง ไปยังผู้รับที่ผู้ใช้ระบุ", scopeIds: ["send", "modify", "compose"] },
    ],
  },
  {
    id: "drafts",
    title: "จัดการฉบับร่าง",
    actions: [
      { action: "createDraft", label: "สร้างฉบับร่าง", detail: "drafts.create", scopeIds: ["compose", "modify"] },
      { action: "updateDraft", label: "แก้ไขฉบับร่าง", detail: "drafts.update", scopeIds: ["compose", "modify"] },
      { action: "listDrafts", label: "รายการฉบับร่าง", detail: "drafts.list (สูงสุด 100 ต่อคำขอ)", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "getDraft", label: "อ่านฉบับร่าง", detail: "drafts.get", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "sendDraft", label: "ส่งฉบับร่าง", detail: "drafts.send — เกิดเฉพาะเมื่อผู้ใช้สั่งครั้งนี้เท่านั้น", scopeIds: ["send", "compose", "modify"] },
      { action: "deleteDraft", label: "ลบฉบับร่าง (ถาวรเฉพาะร่าง)", detail: "drafts.delete ลบเฉพาะฉบับร่าง ไม่ใช่อีเมลในกล่องจดหมาย", scopeIds: ["compose", "modify"] },
    ],
  },
  {
    id: "attachments",
    title: "รับส่งและอ่านไฟล์แนบ",
    actions: [
      { action: "getAttachment", label: "อ่านไฟล์แนบ", detail: "attachments.get คืนข้อมูล base64url ตามที่ Gmail ส่งกลับ", scopeIds: ["readonly", "modify"] },
    ],
  },
  {
    id: "search",
    title: "ค้นหาอีเมล",
    actions: [
      { action: "listMessages", label: "ค้นหาด้วย Gmail query (q)", detail: "ใช้ไวยากรณ์ค้นหาของ Gmail ผ่าน messages.list — ไม่มีการวนหน้า/ดึงต่อเนื่องอัตโนมัติ", scopeIds: ["readonly", "modify", "metadata"] },
    ],
  },
  {
    id: "labelsStatus",
    title: "จัดการป้ายกำกับและสถานะข้อความ",
    actions: [
      { action: "modifyMessage", label: "เพิ่ม/ถอดป้ายกำกับข้อความ", detail: "messages.modify addLabelIds/removeLabelIds", scopeIds: ["modify"] },
      { action: "batchModify", label: "เพิ่ม/ถอดป้ายกำกับหลายฉบับ", detail: "messages.batchModify สูงสุด 100 รหัสต่อคำขอ", scopeIds: ["modify"] },
      { action: "listLabels", label: "รายการป้ายกำกับ", detail: "labels.list", scopeIds: ["labels", "readonly", "metadata", "modify"] },
      { action: "createLabel", label: "สร้างป้ายกำกับ", detail: "labels.create", scopeIds: ["labels"] },
      { action: "updateLabel", label: "แก้ไขป้ายกำกับ", detail: "labels.update", scopeIds: ["labels"] },
      { action: "deleteLabel", label: "ลบป้ายกำกับ", detail: "labels.delete (metadata ของป้าย ไม่ใช่อีเมล)", scopeIds: ["labels"] },
    ],
  },
  {
    id: "watchHistory",
    title: "ติดตามการเปลี่ยนแปลงของกล่องจดหมาย",
    actions: [
      { action: "watchMailbox", label: "เริ่ม watch กล่องจดหมาย", detail: "users.watch ต้องมี Pub/Sub topic จริง (GMAIL_PUBSUB_TOPIC หรือ params.topicName) — เก็บ historyId/expiration/labelIds ไว้ใน connector ของเจ้าของเท่านั้น ยังไม่มี push consumer ในรอบนี้", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "stopWatch", label: "หยุด watch", detail: "users.stopWatch", scopeIds: ["modify"] },
      { action: "listHistory", label: "รายการการเปลี่ยนแปลง", detail: "users.history.list ด้วย startHistoryId", scopeIds: ["readonly", "modify", "metadata"] },
      { action: "getProfile", label: "โปรไฟล์กล่องจดหมาย", detail: "users.getProfile (messagesTotal/threadsTotal/historyId)", scopeIds: ["readonly", "modify", "metadata"] },
    ],
  },
  {
    id: "trashManage",
    title: "จัดการอีเมลและถังขยะ",
    actions: [
      { action: "trashMessage", label: "ย้ายลงถังขยะ", detail: "messages.trash (กู้คืนได้ด้วย untrash) — เกิดเฉพาะเมื่อผู้ใช้สั่ง", scopeIds: ["modify"] },
      { action: "untrashMessage", label: "กู้คืนจากถังขยะ", detail: "messages.untrash", scopeIds: ["modify"] },
    ],
  },
];

export function gmailCatalogActions(): GmailCapabilityAction[] {
  const seen = new Set<string>();
  const out: GmailCapabilityAction[] = [];
  for (const group of GMAIL_CAPABILITY_GROUPS) {
    for (const item of group.actions) {
      if (seen.has(item.action)) continue;
      seen.add(item.action);
      out.push(item);
    }
  }
  return out;
}
