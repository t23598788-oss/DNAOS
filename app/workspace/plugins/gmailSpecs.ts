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
    title: "2. เลือกบัญชีและยอมรับสิทธิ์อ่านอย่างเดียว",
    text: "สิทธิ์ที่ขอคือ gmail.readonly เท่านั้น — DNA OS ไม่ส่ง ลบ หรือแก้ไขอีเมล",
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
