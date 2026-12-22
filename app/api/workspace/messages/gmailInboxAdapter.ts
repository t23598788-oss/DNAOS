import type { SupabaseClient } from "@supabase/supabase-js";
import { getAccountOwningConnector, listOwnedPlatformAccounts, verifiedGmailIdentity } from "@/engines/connect/platformAccounts";
import { hasOnlyGmailReadScope, workspaceGmailClientSecret } from "@/engines/connect/gmailAccountOAuth";
import { requireConnector, ConnectorRejectedError } from "@/core/connector-loader";
import { updateConnector } from "@/gateway/connectors";
import {
  classifyChannelMessage,
  htmlToReadableText,
  readablePreview,
  sanitizeChannelMessageBody,
} from "@/engines/events/message-evidence";

/**
 * Gmail account connector -> Workspace Inbox adapter (DNA-000236).
 *
 * Scope (owner-approved): map the EXISTING per-account Gmail connector
 * lifecycle onto the existing Workspace Inbox read model. This file does NOT
 * create a connector, OAuth flow, or Edge Function; it does NOT touch the
 * finance Token Bridge (/api/internal/gmail/token) or the four mail-sync Edge
 * Functions (bank-email-sync, subscription-email-sync, supabase-billing-sync,
 * system-health-check), whose platform-mailbox behaviour is unchanged.
 *
 * Behaviour: read-only, live. Lists the signed-in owner's own mailbox via the
 * same Gmail API operations as supabase/functions/_shared/gmail-client.ts
 * (searchGmailMessageIds / fetchGmailMessage / extractBodyText), mapped to
 * InboxThread shape with channel "email", readOnly=true, canSend=false and NO
 * conversationId (so the UI never calls the stored-history RPC for a live
 * Gmail thread). Nothing is persisted; mail is not copied into the database.
 *
 * Fail-closed, fail-soft: any missing/ambiguous/not-owned/not-runnable
 * connector, missing OAuth material, or Gmail API failure returns [] — the
 * caller keeps the canonical LINE response unchanged. Tokens never leave the
 * server, never enter the response, and are never logged. No env fallback.
 */

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const EXPIRY_MARGIN_MS = 60 * 1000;
const DEFAULT_QUERY = "in:inbox";
const MAX_MESSAGES = 20;
/** ขนาดสูงสุดของเนื้ออีเมลที่ส่งต่อให้ UI/กล่องคำสั่ง (ไม่ส่งอีเมลทั้งฉบับกลับ) */
export const MAX_GMAIL_BODY_CHARS = 6000;

/** Message Headers ที่ใช้เป็นหลักฐานในการจำแนก (ไม่ส่ง header ทั้งชุด) */
const EVIDENCE_HEADERS = [
  "From", "To", "Cc", "Reply-To", "Date", "Message-ID", "Subject",
  "Auto-Submitted", "List-Unsubscribe", "Precedence", "X-Autoreply",
  "Return-Path", "Authentication-Results", "Content-Type",
] as const;

/**
 * ข้อมูลอีเมลที่กล่องคำสั่งใช้เป็นบริบท (อ่านจาก Gmail เท่านั้น ไม่ได้ส่งกลับ
 * ไป Gmail) — เนื้อหาถูกทำความสะอาดและปิดข้อมูลอ่อนไหวแล้วก่อนออกจากเซิร์ฟเวอร์
 */
export interface GmailEmailContext {
  messageId: string;
  from: string;
  to: string;
  cc: string;
  replyTo: string;
  date: string;
  subject: string;
  body: string;
  headers: Record<string, string>;
  truncated: boolean;
}

export interface GmailInboxThread {
  id: string;
  channel: "email";
  contactName: string;
  externalAccountId: string;
  subject: string;
  preview: string;
  lastAt: string;
  messages: Array<{ id: string; at: string; text: string; direction: "in" }>;
  readOnly: true;
  canSend: false;
  sendBlockedReason: string;
  historySource: "gmail_live";
  /** มาตรฐานกลางเดียวกับการจำแนกข้อความ LINE */
  messageClass?: {
    kind: string;
    kindLabel: string;
    automated: boolean;
    requiresAction: boolean;
    requiresReply: boolean;
    sensitivity: "normal" | "sensitive";
  };
  emailContext?: GmailEmailContext;
}

type FetchFn = typeof fetch;

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function headerValue(payload: Record<string, unknown> | null, name: string): string | null {
  const headers = payload?.headers;
  if (!Array.isArray(headers)) return null;
  const wanted = name.toLowerCase();
  for (const h of headers) {
    const rec = asRecord(h);
    if (rec && String(rec.name ?? "").toLowerCase() === wanted && typeof rec.value === "string") {
      return rec.value;
    }
  }
  return null;
}

function base64UrlDecode(data: string): string {
  const padded = data.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (data.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8").decode(bytes);
}

function findPart(payload: Record<string, unknown> | null, mimeType: string): string | null {
  if (!payload) return null;
  const body = asRecord(payload.body);
  if (payload.mimeType === mimeType && typeof body?.data === "string") {
    return base64UrlDecode(body.data);
  }
  const parts = Array.isArray(payload.parts) ? payload.parts : [];
  for (const part of parts) {
    const found = findPart(asRecord(part), mimeType);
    if (found) return found;
  }
  return null;
}

/**
 * HTML → ข้อความ: ใช้มาตรฐานกลาง (engines/events/message-evidence) ตัวเดียวกับ
 * ทุกช่องทาง — ตัด <style>/<script>/comment ทั้งบล็อกและ decode entity เพื่อไม่ให้
 * CSS/HTML หลุดไปแสดงเป็นบทสนทนา
 */
function htmlToPlainText(html: string): string {
  return htmlToReadableText(html);
}

function evidenceHeaders(payload: Record<string, unknown> | null): Record<string, string> {
  const result: Record<string, string> = {};
  const headers = payload?.headers;
  if (!Array.isArray(headers)) return result;
  const wanted = new Set(EVIDENCE_HEADERS.map((name) => name.toLowerCase()));
  for (const raw of headers) {
    const header = asRecord(raw);
    const name = String(header?.name ?? "").trim();
    const value = typeof header?.value === "string" ? header.value.trim() : "";
    if (!name || !value || !wanted.has(name.toLowerCase())) continue;
    if (!(name in result)) result[name] = value.slice(0, 600);
  }
  return result;
}

/** Same extraction behaviour as the Deno gmail-client's extractBodyText. */
export function extractGmailBodyText(payload: unknown): string {
  const root = asRecord(payload);
  const plain = findPart(root, "text/plain");
  if (plain) return plain;
  const html = findPart(root, "text/html");
  if (html) return htmlToPlainText(html);
  const body = asRecord(root?.body);
  return typeof body?.data === "string" ? htmlToPlainText(base64UrlDecode(body.data)) : "";
}

/** Same endpoint + cap shape as the Deno gmail-client's searchGmailMessageIds (first page is enough for an inbox list). */
export async function searchGmailIds(
  accessToken: string,
  query: string,
  fetchFn: FetchFn = fetch,
  maxResults = MAX_MESSAGES,
): Promise<string[]> {
  const url =
    "https://gmail.googleapis.com/gmail/v1/users/me/messages?q=" +
    encodeURIComponent(query) +
    `&maxResults=${maxResults}`;
  const res = await fetchFn(url, { headers: { Authorization: `Bearer ${accessToken}` } });
  if (!res.ok) throw new Error(`Gmail list API HTTP ${res.status}`);
  const data = (await res.json().catch(() => null)) as { messages?: Array<{ id?: string }> } | null;
  return (data?.messages ?? []).map((m) => m.id).filter((id): id is string => typeof id === "string" && id.length > 0);
}

/** Same endpoint as the Deno gmail-client's fetchGmailMessage. */
export async function fetchGmailMessageById(
  accessToken: string,
  id: string,
  fetchFn: FetchFn = fetch,
): Promise<Record<string, unknown> | null> {
  const res = await fetchFn(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(id)}?format=full`,
    { headers: { Authorization: `Bearer ${accessToken}` } },
  );
  if (!res.ok) return null;
  return (await res.json().catch(() => null)) as Record<string, unknown> | null;
}

export function mapGmailMessageToThread(
  msg: Record<string, unknown>,
  externalAccountId: string,
): GmailInboxThread | null {
  const id = typeof msg.id === "string" ? msg.id : null;
  if (!id) return null;
  const payload = asRecord(msg.payload);
  const subject = headerValue(payload, "Subject") ?? "(ไม่มีหัวข้อ)";
  const from = headerValue(payload, "From") ?? headerValue(payload, "Sender") ?? "ไม่ระบุผู้ส่ง";
  const dateRaw = headerValue(payload, "Date");
  const parsedDate = dateRaw ? Date.parse(dateRaw) : NaN;
  const internalDate = typeof msg.internalDate === "string" ? Number(msg.internalDate) : NaN;
  const at = Number.isFinite(parsedDate)
    ? new Date(parsedDate).toISOString()
    : Number.isFinite(internalDate)
      ? new Date(internalDate).toISOString()
      : new Date(0).toISOString();
  const headers = evidenceHeaders(payload);
  const rawBody = extractGmailBodyText(payload).trim();
  // ทำความสะอาด HTML/CSS + ปิด OTP/รหัสผ่าน/เลขบัตร ก่อนออกจากเซิร์ฟเวอร์
  const sanitized = sanitizeChannelMessageBody(rawBody);
  const body = sanitized.text || redactSubject(subject);
  const preview = readablePreview(body, 280);
  const contextBody = body.slice(0, MAX_GMAIL_BODY_CHARS);
  const classification = classifyChannelMessage({
    channel: "email",
    from,
    to: headerValue(payload, "To"),
    cc: headerValue(payload, "Cc"),
    subject,
    body: rawBody,
    headers,
  });
  return {
    id: `gmail:${externalAccountId}:${id}`,
    channel: "email",
    contactName: from,
    externalAccountId,
    subject: redactSubject(subject),
    preview,
    lastAt: at,
    messages: [{ id: `gmail:${id}`, at, text: body || redactSubject(subject), direction: "in" }],
    readOnly: true,
    canSend: false,
    sendBlockedReason: "Gmail เป็นช่องทางอ่านอย่างเดียวจาก Workspace",
    historySource: "gmail_live",
    messageClass: {
      kind: classification.kind,
      kindLabel: classification.kindLabel,
      automated: classification.automated,
      requiresAction: classification.requiresAction,
      requiresReply: classification.requiresReply,
      sensitivity: classification.sensitivity,
    },
    emailContext: {
      messageId: id,
      from,
      to: headerValue(payload, "To") ?? "",
      cc: headerValue(payload, "Cc") ?? "",
      replyTo: headerValue(payload, "Reply-To") ?? "",
      date: at,
      subject: redactSubject(subject),
      body: contextBody,
      headers,
      truncated: body.length > contextBody.length,
    },
  };
}

/** หัวเรื่องอาจมี OTP/รหัสได้ — ปิดก่อนแสดง */
function redactSubject(subject: string): string {
  return sanitizeChannelMessageBody(subject).text;
}

/**
 * Mint (or reuse) a short-lived Gmail access token for THIS connector only,
 * mirroring the bridge's refresh semantics but scoped to the account-owned
 * connector: valid tokens are reused; expired ones are refreshed via the
 * existing gateway writer. Returns null on any missing material/failure —
 * never throws, never logs token material. The finance platform bridge is
 * not involved and not modified.
 */
export async function mintAccountGmailAccessToken(
  record: { id: string; config: Record<string, unknown>; secret: Record<string, unknown> },
  fetchFn: FetchFn = fetch,
): Promise<string | null> {
  const secret = record.secret ?? {};
  const expiresAtRaw = typeof secret.expires_at === "string" ? secret.expires_at : null;
  const expiresAtMs = expiresAtRaw ? Date.parse(expiresAtRaw) : NaN;
  const existing = typeof secret.access_token === "string" ? secret.access_token : "";
  if (existing && expiresAtRaw && Number.isFinite(expiresAtMs) && expiresAtMs - EXPIRY_MARGIN_MS > Date.now()) {
    return existing;
  }
  const config = record.config ?? {};
  const clientId = typeof config.client_id === "string" ? config.client_id : "";
  const refreshToken = typeof secret.refresh_token === "string" ? secret.refresh_token : "";
  const clientSecret = workspaceGmailClientSecret(clientId);
  if (!clientId || !clientSecret || !refreshToken) return null;
  try {
    const res = await fetchFn(GOOGLE_TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });
    if (!res.ok) return null;
    const tokenBody = (await res.json().catch(() => null)) as
      | { access_token?: string; expires_in?: number; refresh_token?: string }
      | null;
    const fresh = tokenBody?.access_token;
    if (!fresh) return null;
    const newExpiresAt = tokenBody?.expires_in
      ? new Date(Date.now() + Number(tokenBody.expires_in) * 1000).toISOString()
      : new Date(Date.now() + 3600 * 1000).toISOString();
    await updateConnector(record.id, {
      secret: {
        access_token: fresh,
        expires_at: newExpiresAt,
        ...(tokenBody?.refresh_token ? { refresh_token: tokenBody.refresh_token } : {}),
      },
    }).catch(() => null);
    return fresh;
  } catch {
    return null;
  }
}

/**
 * Resolve the signed-in owner's single account Gmail connector, enforce the
 * existing ownership + lifecycle Run gates, then read recent inbox messages
 * live and map them to InboxThread shape. Returns [] on every failure mode.
 */
export async function readOwnerGmailThreads(
  db: SupabaseClient,
  ownerId: string,
  opts: { query?: string; fetchFn?: FetchFn; timeoutMs?: number } = {},
): Promise<GmailInboxThread[]> {
  try {
    const accounts = await listOwnedPlatformAccounts(db, ownerId, "gmail");
    if (accounts.length !== 1) return [];
    const account = accounts[0];
    const identity = verifiedGmailIdentity(account);
    const slug = account.connectorSlug;
    if (!identity || !slug) return [];
    const owner = await getAccountOwningConnector(db, slug);
    if (owner?.ownerUserId !== ownerId || owner.provider !== "gmail" ||
        owner.externalAccountId !== identity.email) return [];
    const externalAccountId = identity.email;

    let record;
    try {
      record = await requireConnector(db, slug, "workspace/messages:gmail");
    } catch (e) {
      if (e instanceof ConnectorRejectedError) return [];
      return [];
    }
    if (record.auth_type !== "oauth" || record.config?.provider !== "gmail" ||
        record.config.owner_user_id !== ownerId || !record.config.app_connector_id ||
        !hasOnlyGmailReadScope(record.config.scope) || !hasOnlyGmailReadScope(record.config.granted_scope)) return [];

    const token = await mintAccountGmailAccessToken(
      { id: record.id, config: record.config ?? {}, secret: record.secret ?? {} },
      opts.fetchFn ?? fetch,
    );
    if (!token) return [];

    const withTimeout = async <T,>(work: Promise<T>): Promise<T> => {
      const ms = opts.timeoutMs ?? 8000;
      let timer: ReturnType<typeof setTimeout> | undefined;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("GMAIL_TIMEOUT")), ms);
      });
      try {
        return await Promise.race([work, timeout]);
      } finally {
        if (timer) clearTimeout(timer);
      }
    };

    const ids = await withTimeout(
      searchGmailIds(token, opts.query ?? DEFAULT_QUERY, opts.fetchFn ?? fetch),
    ).catch(() => [] as string[]);
    const threads: GmailInboxThread[] = [];
    for (const id of ids.slice(0, MAX_MESSAGES)) {
      const msg = await withTimeout(fetchGmailMessageById(token, id, opts.fetchFn ?? fetch))
        .catch(() => null);
      if (!msg) continue;
      const thread = mapGmailMessageToThread(msg, externalAccountId);
      if (thread) threads.push(thread);
    }
    threads.sort((a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt));
    return threads;
  } catch {
    return [];
  }
}
