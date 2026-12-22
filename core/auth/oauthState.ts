/**
 * oauthState — ผูก OAuth `state` กับผู้เริ่มรายการ (auth user) + connector
 * พร้อม nonce สุ่ม อายุจำกัด และใช้ได้ครั้งเดียว (P0 SECURITY CLOSURE, 2026-11-30)
 *
 * ที่มา: authorize route เดิมส่ง `state = connector id` ตรง ๆ — ค่าเดียวกันกับที่
 * บริการภายนอกเห็นและส่งกลับ ค่าไม่ผูกกับใคร ไม่มีอายุ และไม่มีอะไรกันการใช้ซ้ำ
 * จึงไม่พิสูจน์ว่า callback นี้มาจากคนที่กด Connect จริง ๆ
 *
 * โมดูลนี้เป็น pure: ไม่แตะ DB/คุกกี้/โดเมนของ Next — route เป็นผู้ตั้ง/ล้าง
 * คุกกี้ httpOnly เอง (ค่าคุกกี้คือ JSON ที่มี connector id, nonce, initiator, t)
 * และ callback ล้างคุกกี้ทันทีหลังตรวจผ่านก่อนเริ่มแลก token → replay ไม่ได้
 *
 * Fail-closed: คุกกี้หาย/พัง/หมดอายุ/คนละคน/คนละ connector/nonce ไม่ตรง = DENY
 */

import { randomBytes, timingSafeEqual } from "node:crypto";

/** ชื่อคุกกี้ที่ทั้ง authorize และ callback ใช้ร่วมกัน (httpOnly) */
export const OAUTH_STATE_COOKIE = "dna_oauth_state";
/** อายุของ state — 10 นาที พอสำหรับหน้า consent ของผู้ให้บริการ */
export const OAUTH_STATE_TTL_SECONDS = 10 * 60;

/**
 * คุกกี้ปลายทางกลับหลัง consent (แยกจาก state โดยตั้งใจ).
 *
 * เดิม callback พาไป /admin/connectors เสมอ. Workspace plugin settings ต้อง
 * กลับมาที่หน้าตั้งค่าของ plugin ตัวเอง — เก็บปลายทางไว้ในคุกกี้ httpOnly
 * แยกอีกใบ เพื่อไม่ต้องเปลี่ยนรูปแบบ/การตรวจ state (nonce ยังผูก connector+ผู้ใช้
 * เหมือนเดิมทุกประการ) และผู้เรียกหนด URL เองไม่ได้.
 *
 * อนุญาตเฉพาะพาธภายในที่ระบุไว้ (allowlist) — กัน open redirect.
 */
export const OAUTH_RETURN_COOKIE = "dna_oauth_return";
export const OAUTH_RETURN_ALLOWED_PREFIXES = ["/workspace/plugins"] as const;

export function isAllowedOAuthReturnPath(value: string | null | undefined): value is string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return false;
  if (value.length > 512) return false;
  // ต้อง normalize ก่อนตรวจ: "/workspace/plugins/../admin" ผ่าน prefix แต่ resolve ไป /admin
  let resolved: URL;
  try {
    resolved = new URL(value, "https://oauth-return.invalid");
  } catch {
    return false;
  }
  if (resolved.origin !== "https://oauth-return.invalid") return false;
  const path = resolved.pathname;
  return OAUTH_RETURN_ALLOWED_PREFIXES.some(
    (prefix) => path === prefix || path.startsWith(`${prefix}/`),
  );
}

/**
 * อ่าน state cookie แบบไม่ตัดสิน (ใช้เลือก connector ที่จะไปตรวจ state ด้วย).
 * "อ่าน" เท่านั้น — การยอมรับยังต้องผ่าน verifyOAuthState() เท่านั้น ห้ามใช้ฟังก์ชันนี้แทน.
 */
export function peekOAuthState(raw: string | null): OAuthStateCookie | null {
  return parseCookie(raw);
}

export interface OAuthStateCookie {
  /** connector id ที่เริ่มรายการนี้ */
  c: string;
  /** nonce สุ่ม ใช้ครั้งเดียว (ไม่ปรากฏใน state อย่างเดียว — อยู่ในคุกกี้เท่านั้น) */
  n: string;
  /** auth user id ของมนุษย์ที่กด Connect */
  u: string;
  /** เวลาที่ออก state (ms) */
  t: number;
}

export type OAuthStateFailure =
  | "NO_STATE"
  | "MALFORMED"
  | "WRONG_CONNECTOR"
  | "WRONG_INITIATOR"
  | "EXPIRED"
  | "NONCE_MISMATCH";

export type OAuthStateVerdict = { ok: true } | { ok: false; reason: OAuthStateFailure };

/** state ที่ส่งให้ผู้ให้บริการ = "<connector id>.<nonce>" */
export function formatOAuthState(connectorId: string, nonce: string): string {
  return `${connectorId}.${nonce}`;
}

export function createOAuthState(input: {
  connectorId: string;
  userId: string;
  now?: number;
}): { state: string; cookieValue: string } {
  const nonce = randomBytes(32).toString("hex");
  const cookie: OAuthStateCookie = {
    c: input.connectorId,
    n: nonce,
    u: input.userId,
    t: input.now ?? Date.now(),
  };
  return { state: formatOAuthState(input.connectorId, nonce), cookieValue: JSON.stringify(cookie) };
}

function parseCookie(raw: string | null): OAuthStateCookie | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<OAuthStateCookie>;
    if (
      typeof parsed.c !== "string" ||
      typeof parsed.n !== "string" ||
      typeof parsed.u !== "string" ||
      typeof parsed.t !== "number" ||
      !parsed.c ||
      !parsed.n ||
      !parsed.u
    ) {
      return null;
    }
    return parsed as OAuthStateCookie;
  } catch {
    return null;
  }
}

function nonceMatches(expected: string, received: string): boolean {
  const a = Buffer.from(expected, "utf8");
  const b = Buffer.from(received, "utf8");
  return a.length === b.length && a.length > 0 && timingSafeEqual(a, b);
}

/**
 * ตรวจ state ของ callback: ต้องเป็นคุกกี้ของผู้ใช้คนนี้, connector นี้, ยังไม่
 * หมดอายุ และ nonce ตรงกับที่อยู่ใน state ที่ผู้ให้บริการส่งกลับมา
 */
export function verifyOAuthState(input: {
  rawCookie: string | null;
  state: string | null;
  connectorId: string;
  userId: string;
  now?: number;
}): OAuthStateVerdict {
  const cookie = parseCookie(input.rawCookie);
  if (!cookie) return { ok: false, reason: input.rawCookie ? "MALFORMED" : "NO_STATE" };
  if (cookie.c !== input.connectorId) return { ok: false, reason: "WRONG_CONNECTOR" };
  if (cookie.u !== input.userId) return { ok: false, reason: "WRONG_INITIATOR" };

  const now = input.now ?? Date.now();
  const age = now - cookie.t;
  // t ในอนาคต (นาฬิกาผิด/ถูกแก้) ก็นับว่าไม่ผ่าน
  if (!Number.isFinite(age) || age < 0 || age > OAUTH_STATE_TTL_SECONDS * 1000) {
    return { ok: false, reason: "EXPIRED" };
  }

  const state = input.state ?? "";
  const separator = state.indexOf(".");
  if (separator <= 0) return { ok: false, reason: "MALFORMED" };
  if (state.slice(0, separator) !== input.connectorId) return { ok: false, reason: "WRONG_CONNECTOR" };
  if (!nonceMatches(cookie.n, state.slice(separator + 1))) return { ok: false, reason: "NONCE_MISMATCH" };

  return { ok: true };
}
