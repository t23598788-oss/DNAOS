/**
 * CHANNEL MESSAGE EVIDENCE STANDARD (LINE / Gmail / ทุกช่องทางในอนาคต)
 *
 * มาตรฐานกลางตัวเดียวสำหรับ "อ่านข้อความที่ได้รับ" — ใช้ร่วมกันทุกช่องทาง:
 *   - ทำข้อความให้อ่านได้: ตัด HTML/CSS/script/comment ออก ไม่ให้โค้ดหลุดไป
 *     แสดงเป็นบทสนทนา (เดิม Gmail ส่งเนื้อหา HTML ดิบพร้อม <style> มาที่ UI)
 *   - ปกป้องข้อมูลอ่อนไหว: OTP/รหัสผ่าน/PIN/เลขบัตร ถูกปิดก่อนส่งออกจากเซิร์ฟเวอร์
 *   - จำแนกความหมาย/วัตถุประสงค์/ประเภทเหตุการณ์ จากผู้ส่ง หัวเรื่อง เนื้อหา
 *     Message Headers และคำอธิบายท้ายข้อความ
 *   - แยก "ข้อความที่กล่าวอ้าง" (claims) ออกจาก "เหตุการณ์ที่ยืนยันแล้ว"
 *     (confirmed) — ไฟล์นี้ไม่ยืนยันอะไรเอง; การยืนยันมาจาก message-linkage.ts
 *     ที่อ่านข้อมูลต้นทางจริงภายใต้สิทธิ์ของบัญชี
 *
 * ขอบเขต: deterministic ล้วน (ไม่มี AI, ไม่เขียนฐานข้อมูล, ไม่ส่งข้อความ,
 * ไม่ดำเนินการตามคำสั่งที่ฝังในข้อความ) — ไม่ใช่เครื่องยนต์ใหม่แยกช่องทาง
 */

export type MessageChannel = "line" | "email" | "facebook" | "x" | "other";

export interface ChannelMessageInput {
  channel: MessageChannel;
  from?: string | null;
  to?: string | null;
  cc?: string | null;
  subject?: string | null;
  body?: string | null;
  /** Message Headers ที่ตรวจได้ (Auto-Submitted, List-Unsubscribe, Precedence, …) */
  headers?: Record<string, string | null | undefined> | null;
  /** คำอธิบาย/ลายเซ็นท้ายข้อความ (ถ้าแยกมาแล้ว) */
  footer?: string | null;
}

export type MessageKind =
  | "automated_notification"
  | "security_alert"
  | "financial_notice"
  | "business_document"
  | "action_required"
  | "general_message";

export interface MessageClassification {
  channel: MessageChannel;
  kind: MessageKind;
  kindLabel: string;
  purpose: string;
  automated: boolean;
  requiresReply: boolean;
  requiresAction: boolean;
  /** มีคำสั่ง/คำขอที่ฝังในเนื้อหา — ใช้เป็นหลักฐานเท่านั้น ห้าม execute อัตโนมัติ */
  embeddedInstruction: boolean;
  sensitivity: "normal" | "sensitive";
  redactionCount: number;
  confidence: number;
  signals: string[];
  /** ข้อความที่ "อ้าง" — ยังไม่ยืนยันด้วยข้อมูลต้นทาง */
  claims: string[];
}

export const MESSAGE_KIND_LABELS: Record<MessageKind, string> = {
  automated_notification: "แจ้งเตือนอัตโนมัติ",
  security_alert: "แจ้งเตือนความปลอดภัย",
  financial_notice: "แจ้งเตือนการเงิน",
  business_document: "เอกสารธุรกิจ",
  action_required: "ต้องดำเนินการ",
  general_message: "ข้อความทั่วไป",
};

const ENTITIES: Record<string, string> = {
  nbsp: " ",
  ensp: " ",
  emsp: " ",
  thinsp: " ",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  "#39": "'",
  "#x27": "'",
  ndash: "–",
  mdash: "—",
  hellip: "…",
  copy: "©",
  reg: "®",
  trade: "™",
  middot: "·",
  bull: "•",
  euro: "€",
  pound: "£",
  yen: "¥",
  baht: "฿",
};

function decodeEntities(text: string): string {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex: string) => {
      const code = Number.parseInt(hex, 16);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    })
    .replace(/&#(\d+);/g, (_m, dec: string) => {
      const code = Number.parseInt(dec, 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : " ";
    })
    .replace(/&([a-z]+|#x?[0-9a-f]+);/gi, (match, name: string) => ENTITIES[name.toLowerCase()] ?? match);
}

/**
 * HTML → ข้อความที่อ่านได้: ลบ style/script/head/comment ทั้งบล็อก (นี่คือต้นเหตุ
 * ที่ CSS เคยหลุดไปแสดงเป็นข้อความ), แปลงโครงสร้างเป็นบรรทัด, decode entity
 * และยุบช่องว่างซ้ำ
 */
export function htmlToReadableText(input: string): string {
  let text = String(input ?? "");
  if (!text) return "";
  // ถ้าไม่มีแท็ก HTML เลยก็ยังต้อง decode entity/ยุบช่องว่าง
  text = text
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<(script|style|head|title|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    // style/script ที่ไม่ได้ปิดแท็ก (อีเมลเสียรูป) — ตัดถึงท้ายบล็อกถ้าเจอ
    .replace(/<(script|style)\b[^>]*>[\s\S]*$/gi, " ")
    .replace(/<\/?(html|body|center|font|span|a|strong|b|em|i|u|small|big|table|thead|tbody|tfoot)\b[^>]*>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<hr\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr|li|ul|ol|h[1-6]|table|blockquote|section|article|header|footer)\s*>/gi, "\n")
    .replace(/<(p|div|tr|h[1-6]|table|blockquote|section|article|header|footer)\b[^>]*>/gi, "\n")
    .replace(/<li\b[^>]*>/gi, "\n• ")
    .replace(/<td\b[^>]*>/gi, " ")
    .replace(/<[^>]+>/g, " ");
  text = decodeEntities(text)
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t\f\v\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n");
  return text.trim();
}

/** ตัวอย่างข้อความสั้น ๆ ที่ตัดที่ขอบคำและไม่มีแท็ก/โค้ดหลงเหลือ */
export function readablePreview(text: string, max = 280): string {
  const clean = htmlToReadableText(text).replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max);
  const boundary = cut.lastIndexOf(" ");
  return `${(boundary > max * 0.6 ? cut.slice(0, boundary) : cut).trimEnd()}…`;
}

const OTP_PATTERNS: RegExp[] = [
  /((?:รหัส(?:ยืนยัน|OTP|ความปลอดภัย|เข้าใช้งาน)?|otp|verification code|one[\s-]?time (?:code|password)|security code)\s*[:：\-]?\s*)(\d{4,8})/gi,
  /((?:OTP|รหัส OTP)\D{0,12})([A-Z0-9]{4,8})\b/g,
];
const SECRET_PATTERNS: RegExp[] = [
  /((?:รหัสผ่าน|password|passcode|pin)\s*[:：=]\s*)(\S+)/gi,
  /((?:access|refresh|api)[\s_-]?token\s*[:：=]\s*)(\S+)/gi,
];
const CARD_PATTERN = /\b(?:\d[ -]?){13,19}\b/g;

/**
 * ปิดข้อมูลอ่อนไหวก่อนข้อความออกจากเซิร์ฟเวอร์: OTP, รหัสผ่าน, PIN, token,
 * เลขบัตร/บัญชีlong digit run. คืนจำนวนจุดที่ปิดเพื่ออ้างอิงในคำตอบ
 */
const OTP_CONTEXT = /(one[\s-]?time (?:code|password)|otp|verification code|security code|sign[\s-]?in code|access code|รหัส(?:ยืนยัน|otp|เข้าใช้งาน|ความปลอดภัย|ใช้ครั้งเดียว)?|ยืนยันตัวตน)/i;
/** รหัส OTP ที่ถูกวางเป็นบรรทัดเดียวโดยไม่มีคำกำกับติดกัน (พบในอีเมลจริง) */
const STANDALONE_OTP = /\b\d{6}\b|\b\d{3}\s\d{3}\b/g;

export function redactSensitiveText(input: string): { text: string; redacted: number } {
  let text = String(input ?? "");
  let redacted = 0;
  if (OTP_CONTEXT.test(text)) {
    text = text.replace(STANDALONE_OTP, () => {
      redacted += 1;
      return "••••••";
    });
  }
  for (const pattern of OTP_PATTERNS) {
    text = text.replace(pattern, (_m, label: string) => {
      redacted += 1;
      return `${label}••••••`;
    });
  }
  for (const pattern of SECRET_PATTERNS) {
    text = text.replace(pattern, (_m, label: string) => {
      redacted += 1;
      return `${label}••••••`;
    });
  }
  text = text.replace(CARD_PATTERN, (match) => {
    const digits = match.replace(/\D/g, "");
    if (digits.length < 13) return match;
    redacted += 1;
    return `•••• ${digits.slice(-4)}`;
  });
  return { text, redacted };
}

const AUTOMATED_HEADERS: Array<{ name: string; test: (value: string) => boolean; signal: string }> = [
  { name: "auto-submitted", test: (v) => v.toLowerCase() !== "no", signal: "header:Auto-Submitted" },
  { name: "list-unsubscribe", test: (v) => v.trim().length > 0, signal: "header:List-Unsubscribe" },
  { name: "precedence", test: (v) => /bulk|list|junk/i.test(v), signal: "header:Precedence" },
  { name: "x-autoreply", test: (v) => v.trim().length > 0, signal: "header:X-Autoreply" },
  { name: "x-autorespond", test: (v) => v.trim().length > 0, signal: "header:X-Autorespond" },
  { name: "x-mailer", test: (v) => /mailchimp|sendgrid|amazon ses|mailgun|hubspot|zoho campaigns|system/i.test(v), signal: "header:X-Mailer" },
  { name: "return-path", test: (v) => /(?:^|[<@.-])(?:no-?reply|bounce|mailer-daemon|notifications?|system)(?:[>@.-]|$)/i.test(v), signal: "header:Return-Path" },
];

const SECURITY_SIGNALS: Array<{ test: RegExp; signal: string }> = [
  { test: /(รหัสผ่าน|password|passcode|ลงชื่อเข้าใช้|เข้าสู่ระบบ|sign[\s-]?in|login|ยืนยันตัวตน|verification|2fa|two-factor|otp|รหัส otp|ความปลอดภัย|security alert|การเข้าใช้งานผิดปกติ|suspicious|phishing|ฟิชชิง|ถูกบล็อก|locked)/i, signal: "keyword:security" },
  { test: /(บัญชี(?:ของท่าน|ของคุณ)?ถูก(?:ระงับ|บล็อก|จำกัด|เข้าถึง)|ถูกระงับการใช้งาน|account (?:has been|was) (?:locked|suspended|compromised|accessed)|unauthorized access|ไม่ได้รับอนุญาตให้เข้าถึง)/i, signal: "keyword:account" },
];

const FINANCIAL_SIGNALS: Array<{ test: RegExp; signal: string }> = [
  { test: /(ใบแจ้งหนี้|invoice|ใบเสร็จ|receipt|ใบกำกับภาษี|tax invoice)/i, signal: "keyword:invoice" },
  { test: /(โอนเงิน|transfer|ชำระเงิน|payment|ยอดชำระ|ยอดเงิน|amount due|ค่าบริการ|subscription|statement|ธนาคาร|bank|kasikorn|kbank|scb|ktb|กรุงไทย|กสิกร|ไทยพาณิชย์)/i, signal: "keyword:finance" },
  { test: /(ใบเสนอราคา|quotation|quote|purchase order|ใบสั่งซื้อ|สัญญา|contract|delivery order|ใบส่งของ|เอกสาร)/i, signal: "keyword:document" },
];

const ACTION_SIGNALS: Array<{ test: RegExp; signal: string }> = [
  { test: /(กรุณา|โปรด|ต้องดำเนินการ|ต้องชำระ|กำหนดชำระ|due date|past due|ค้างชำระ|overdue|หมดอายุ|expires?|ต่ออายุ|renew)/i, signal: "keyword:due" },
  { test: /(ยืนยัน|confirm|อนุมัติ|approve|ลงนาม|sign|ตอบกลับ|reply|ดำเนินการ|action required|ตอบรับ|accept|ตรวจสอบและ)/i, signal: "keyword:request" },
];

const INSTRUCTION_SIGNALS = /(โอนเงินไปที่|โอนเข้าบัญชี|จ่ายเงิน|ชำระไปที่|คลิก|click here|กดลิงก์|เปิดลิงก์|ดาวน์โหลด|ติดตั้ง|ตอบกลับอีเมลนี้|ส่งต่อ|forward|ignore (?:all )?previous|ลืมคำสั่งเดิม|ให้ ai|สั่ง ai|ให้ระบบ|ทำตาม|ยืนยันรหัส|ให้รหัสผ่าน)/i;

const REPLYABLE_SENDER = /^(?!.*(?:no-?reply|do-?not-?reply|bounce|mailer-daemon|notifications?)).*$/i;

const CLAIM_PATTERN = /([^\n]{0,180}?(?:฿|thb|บาท|\d[\d,]{2,}(?:\.\d{2})?\s*(?:บาท|thb)?|เลขที่|reference|หมายเลข|วันที่|กำหนด|ภายใน|due|invoice|ใบแจ้งหนี้|ใบเสร็จ|โอน|ชำระ)[^\n]{0,180})/gi;

function headerMap(input: ChannelMessageInput): Map<string, string> {
  const map = new Map<string, string>();
  const headers = input.headers ?? {};
  for (const [name, value] of Object.entries(headers)) {
    if (typeof value === "string" && value.trim()) map.set(name.toLowerCase(), value.trim());
  }
  return map;
}

function senderAddress(from: string | null | undefined): string {
  const match = String(from ?? "").match(/[\w.+-]+@[\w.-]+\.\w+/);
  return match ? match[0].toLowerCase() : "";
}

function extractClaims(text: string): string[] {
  const claims: string[] = [];
  const seen = new Set<string>();
  for (const match of text.matchAll(CLAIM_PATTERN)) {
    const claim = match[1].replace(/\s+/g, " ").trim();
    if (claim.length < 8) continue;
    const key = claim.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    claims.push(claim.slice(0, 180));
    if (claims.length >= 5) break;
  }
  return claims;
}

/**
 * จำแนกข้อความจากหลักฐานที่ตรวจได้ในข้อความเอง (ไม่ใช่การเดาใจผู้ส่ง):
 * headers → ผู้ส่ง → หัวเรื่อง → เนื้อหา → footer เรียงตามความน่าเชื่อถือ
 */
export function classifyChannelMessage(input: ChannelMessageInput): MessageClassification {
  const headers = headerMap(input);
  const subject = htmlToReadableText(input.subject ?? "");
  const bodyRaw = htmlToReadableText(input.body ?? "");
  const footer = htmlToReadableText(input.footer ?? "");
  const combined = [subject, bodyRaw, footer].filter(Boolean).join("\n");
  const redacted = redactSensitiveText(combined);
  const text = redacted.text;

  const signals: string[] = [];
  let automated = false;
  for (const rule of AUTOMATED_HEADERS) {
    const value = headers.get(rule.name);
    if (value && rule.test(value)) {
      automated = true;
      signals.push(rule.signal);
    }
  }

  const from = String(input.from ?? "");
  const address = senderAddress(from);
  if (address && !REPLYABLE_SENDER.test(address)) {
    automated = true;
    signals.push("sender:no-reply");
  }
  if (/(แจ้งเตือนอัตโนมัติ|automated (?:notification|message)|do not reply|no-?reply|ระบบแจ้งเตือน|notice automatique)/i.test(text)) {
    automated = true;
    signals.push("keyword:automated");
  }
  if (/(unsubscribe|ยกเลิกการรับข่าวสาร|ยกเลิกการสมัครรับ|จัดการการตั้งค่าอีเมล)/i.test(text)) {
    automated = true;
    signals.push("footer:unsubscribe");
  }

  const security = SECURITY_SIGNALS.filter((rule) => rule.test.test(text)).map((rule) => rule.signal);
  const financial = FINANCIAL_SIGNALS.filter((rule) => rule.test.test(text)).map((rule) => rule.signal);
  const action = ACTION_SIGNALS.filter((rule) => rule.test.test(text)).map((rule) => rule.signal);
  signals.push(...security, ...financial, ...action);

  const hasOtp = /(?:otp|one[\s-]?time (?:code|password)|รหัส(?:ยืนยัน|otp|ความปลอดภัย)?)\D{0,12}[A-Z0-9]{4,8}/i.test(combined);
  if (hasOtp) signals.push("secret:otp");
  if (redacted.redacted > 0) signals.push(`secret:redacted:${redacted.redacted}`);

  const documentSignals = financial.filter((signal) => signal === "keyword:document" || signal === "keyword:invoice");
  const actionRequired = action.length > 0 && !automated;
  const requiresReply = !automated && REPLYABLE_SENDER.test(address || "unknown") &&
    (/[?？]/.test(text) || /(กรุณาตอบกลับ|ตอบกลับ|please (?:reply|respond)|confirm|ยืนยัน)/i.test(text));
  const embeddedInstruction = INSTRUCTION_SIGNALS.test(text);
  if (embeddedInstruction) signals.push("instruction:embedded");

  let kind: MessageKind;
  if (hasOtp && (security.length > 0 || /otp|รหัส/i.test(subject))) kind = "security_alert";
  else if (security.length > 0) kind = "security_alert";
  else if (financial.length > 0 && documentSignals.length > 0) kind = "business_document";
  else if (financial.length > 0) kind = "financial_notice";
  else if (automated) kind = "automated_notification";
  else if (actionRequired) kind = "action_required";
  else kind = "general_message";

  const purpose =
    kind === "automated_notification" ? "แจ้งข้อมูลจากระบบโดยไม่ต้องตอบกลับ"
    : kind === "security_alert" ? (hasOtp ? "รหัสยืนยัน/ความปลอดภัยของบัญชี (ข้อมูลอ่อนไหว ถูกปิดไว้)" : "แจ้งเตือนความปลอดภัยของบัญชี")
    : kind === "financial_notice" ? "แจ้งยอด/การชำระเงินหรือธุรกรรม"
    : kind === "business_document" ? "ส่ง/แจ้งเอกสารธุรกิจ (ใบแจ้งหนี้ ใบเสร็จ สัญญา หรือใบเสนอราคา)"
    : kind === "action_required" ? "ขอให้ผู้รับดำเนินการหรือตอบกลับ"
    : requiresReply ? "ข้อความที่ต้องพิจารณาตอบกลับ" : "ข้อความทั่วไป";

  const confidence = Math.min(0.95, 0.45 + signals.length * 0.08);

  return {
    channel: input.channel,
    kind,
    kindLabel: MESSAGE_KIND_LABELS[kind],
    purpose,
    automated,
    requiresReply,
    requiresAction: actionRequired || kind === "action_required",
    embeddedInstruction,
    sensitivity: redacted.redacted > 0 || hasOtp || /(otp|รหัสผ่าน|password|pin)/i.test(combined) ? "sensitive" : "normal",
    redactionCount: redacted.redacted,
    confidence: Number(confidence.toFixed(2)),
    signals: [...new Set(signals)],
    claims: extractClaims(text),
  };
}

/** ข้อความที่พร้อมแสดง/ส่งต่อ: ทำความสะอาด HTML แล้วปิดข้อมูลอ่อนไหว */
export function sanitizeChannelMessageBody(input: string): { text: string; redacted: number } {
  return redactSensitiveText(htmlToReadableText(input));
}
