/**
 * Connection settings — field requirements per messaging platform.
 *
 * Shared by the server route and the client forms so a platform's required
 * fields are declared ONCE. Only fields that the existing code actually needs
 * are listed here:
 *   - LINE   : channel secret (webhook signature) + channel access token
 *   - Facebook: Page ID/access token, App ID/secret (X-Hub-Signature-256),
 *               Verify Token (hub.challenge) — see adapters/meta.ts
 *   - TikTok : developer app credentials; no DNA OS inbound/outbound path yet
 *   - Kob Chat: Bot API v1 base URL/paths + bot API key + webhook secret
 */
export type PlatformId = "line" | "facebook" | "tiktok" | "kodchat";

export const LINE_CONSOLE = "https://developers.line.biz/console/";
export const LINE_WEBHOOK_DOCS = "https://developers.line.biz/en/docs/messaging-api/building-bot/#set-webhook-url";
export const KOB_CHAT_DOCS = "https://kobchat.com/docs/bot-api";
export const META_APPS = "https://developers.facebook.com/apps/";
export const TIKTOK_DEVELOPERS = "https://developers.tiktok.com/";

export const PLATFORM_SETUP: Record<"facebook" | "tiktok", {
  portal: string; portalLabel: string; docs: string;
}> = {
  facebook: {
    portal: META_APPS,
    portalLabel: "เปิด Meta App Dashboard",
    docs: "https://developers.facebook.com/docs/messenger-platform/",
  },
  tiktok: {
    portal: TIKTOK_DEVELOPERS,
    portalLabel: "เปิด TikTok for Developers",
    docs: "https://developers.tiktok.com/docs/en/login-kit-web",
  },
};

export interface ConnectionFieldSpec {
  key: string;
  label: string;
  kind: "text" | "secret";
  required: boolean;
  placeholder: string;
  help?: string;
}

export const PLATFORM_LABEL: Record<PlatformId, string> = {
  line: "LINE",
  facebook: "Facebook Page",
  tiktok: "TikTok",
  kodchat: "Kob Chat",
};

/** Facebook + TikTok are stored as account-scoped Connect rows; LINE and Kob
 *  Chat keep their own existing routes/tables. */
export const ACCOUNT_SETTINGS_PROVIDERS = ["facebook", "tiktok"] as const;
export type AccountSettingsProvider = (typeof ACCOUNT_SETTINGS_PROVIDERS)[number];

export const CONNECTION_FIELDS: Record<AccountSettingsProvider, ConnectionFieldSpec[]> = {
  facebook: [
    {
      key: "page_id",
      label: "Page ID",
      kind: "text",
      required: true,
      placeholder: "รหัสเพจ Facebook",
      help: "เลือกเพจในส่วนสร้างโทเค็นของ Messenger ใน Meta App Dashboard แล้วใช้ ID ของเพจนั้น",
    },
    {
      key: "page_access_token",
      label: "Page Access Token",
      kind: "secret",
      required: true,
      placeholder: "Page access token",
      help: "ใน Meta App Dashboard เปิดการตั้งค่า Messenger เลือกเพจ แล้วสร้าง Page Access Token ของเพจเดียวกัน",
    },
    {
      key: "app_id",
      label: "App ID",
      kind: "text",
      required: false,
      placeholder: "Meta App ID (ถ้ามี)",
      help: "Meta App Dashboard → App settings → Basic → App ID",
    },
    {
      key: "app_secret",
      label: "App Secret",
      kind: "secret",
      required: true,
      placeholder: "App secret",
      help: "Meta App Dashboard → App settings → Basic → App Secret ใช้ตรวจลายเซ็น webhook",
    },
    {
      key: "verify_token",
      label: "Verify Token",
      kind: "secret",
      required: true,
      placeholder: "Token สำหรับ hub.challenge",
      help: "กำหนดค่าลับเอง แล้วใช้ค่าเดียวกันในช่อง Verify Token ตอนตั้ง Webhook ของ Meta",
    },
  ],
  tiktok: [
    {
      key: "client_key",
      label: "Client Key",
      kind: "text",
      required: true,
      placeholder: "TikTok app client key",
      help: "TikTok for Developers → Manage apps → เลือกแอป → Client Key",
    },
    {
      key: "client_secret",
      label: "Client Secret",
      kind: "secret",
      required: true,
      placeholder: "TikTok app client secret",
      help: "TikTok for Developers → Manage apps → เลือกแอปเดียวกัน → Client Secret",
    },
    {
      key: "access_token",
      label: "Access Token",
      kind: "secret",
      required: false,
      placeholder: "Access token (ถ้ามี)",
      help: "ใช้เฉพาะโทเค็นที่ได้จากการอนุญาตแอปใน TikTok Login Kit ช่องนี้เว้นว่างได้",
    },
    {
      key: "business_id",
      label: "Business / Advertiser ID",
      kind: "text",
      required: false,
      placeholder: "Business หรือ advertiser id (ถ้ามี)",
      help: "ช่องสำหรับระบบธุรกิจหรือโฆษณาที่ใช้อยู่ เว้นว่างได้สำหรับ Login Kit",
    },
  ],
};

export const PLATFORM_WEBHOOK_PATH: Record<AccountSettingsProvider, string | null> = {
  facebook: "/api/gateway/observe/meta",
  // DNA OS ยังไม่มีตัวรับ webhook ของ TikTok — ไม่แสดง URL ปลอม
  tiktok: null,
};

export const PLATFORM_NOTES: Record<AccountSettingsProvider, string> = {
  facebook:
    "Facebook ใช้ Webhook กลางของ DNA OS การบันทึกค่าของเพจเป็นคนละขั้นกับการเปิดใช้ Webhook",
  tiktok:
    "หน้านี้บันทึกข้อมูลแอปของบัญชีนี้เท่านั้น การอนุญาตผ่าน TikTok Login Kit และการรับส่งข้อความยังไม่เปิดใน DNA OS",
};
