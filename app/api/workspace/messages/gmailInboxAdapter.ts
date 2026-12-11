import type { SupabaseClient } from "@supabase/supabase-js";
import { requireConnector, ConnectorRejectedError } from "@/core/connector-loader";
import { getConnectorById, updateConnector } from "@/gateway/connectors";
import { readGmailTrackingSettings, gmailAnyScopeGranted } from "@/app/workspace/plugins/gmailSpecs";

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

export interface GmailInboxThread {
  id: string;
  channel: "email";
  contactName: string;
  externalAccountId: string;
  subject: string;
  preview: string;
  lastAt: string;
  /** Gmail live identity for the existing composer operations (DNA-000240). */
  gmail: { threadId: string; messageId: string; from?: string; labelIds: string[] };
  messages: Array<{
    id: string;
    at: string;
    text: string;
    direction: "in" | "out";
    attachments?: Array<{ filename: string; mimeType?: string; attachmentId: string; size?: number }>;
  }>;
  readOnly: boolean;
  canSend: boolean;
  sendBlockedReason: string | null;
  historySource: "gmail_live";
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

function htmlToPlainText(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|tr)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&emsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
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

function extractAttachmentRefs(payload: Record<string, unknown> | null): Array<{ filename: string; mimeType?: string; attachmentId: string; size?: number }> {
  const out: Array<{ filename: string; mimeType?: string; attachmentId: string; size?: number }> = [];
  const walk = (part: Record<string, unknown> | null) => {
    if (!part) return;
    const body = asRecord(part.body);
    const filename = typeof part.filename === "string" ? part.filename : "";
    const attachmentId = typeof body?.attachmentId === "string" ? body.attachmentId : "";
    if (filename && attachmentId) {
      out.push({
        filename,
        mimeType: typeof part.mimeType === "string" ? part.mimeType : undefined,
        attachmentId,
        size: typeof body?.size === "number" ? body.size : undefined,
      });
    }
    const parts = Array.isArray(part.parts) ? part.parts : [];
    for (const child of parts) walk(asRecord(child));
  };
  walk(payload);
  return out;
}

export function mapGmailMessageToThread(
  msg: Record<string, unknown>,
  externalAccountId: string,
  granted?: unknown,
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
  const body = extractGmailBodyText(payload).trim();
  const preview = body.slice(0, 280);
  const gmailId = typeof msg.id === "string" ? msg.id : id;
  const gmailThreadId = typeof msg.threadId === "string" ? msg.threadId : gmailId;
  const labelIds = Array.isArray(msg.labelIds)
    ? msg.labelIds.filter((v): v is string => typeof v === "string")
    : [];
  const canSend = granted !== undefined && gmailAnyScopeGranted(granted, ["send", "modify", "compose"]);
  return {
    id: `gmail:${externalAccountId}:${gmailId}`,
    channel: "email",
    contactName: from,
    externalAccountId,
    gmail: { threadId: gmailThreadId, messageId: gmailId, from, labelIds },
    subject,
    preview,
    lastAt: at,
    messages: [{ id: `gmail:${gmailId}`, at, text: body || subject, direction: "in", attachments: extractAttachmentRefs(payload) }],
    readOnly: !canSend,
    canSend,
    sendBlockedReason: canSend
      ? null
      : "บัญชี Gmail นี้ยังไม่ได้อนุญาตสิทธิ์ส่ง/เขียน (modify/send/compose) — กดอนุญาตสิทธิ์ที่หน้าเชื่อมต่อ Gmail ก่อนจึงจะส่งจาก Workspace ได้",
    historySource: "gmail_live",
  };
}

async function clientSecretFor(
  config: Record<string, unknown>,
  secret: Record<string, unknown>,
): Promise<string> {
  if (typeof secret.client_secret === "string" && secret.client_secret) return secret.client_secret;
  const appId = typeof config.app_connector_id === "string" ? config.app_connector_id : "";
  if (!appId) return "";
  const app = await getConnectorById(appId).catch(() => null);
  const appSecret = asRecord(app?.secret) ?? {};
  return typeof appSecret.client_secret === "string" ? appSecret.client_secret : "";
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
  const clientSecret = await clientSecretFor(config, secret).catch(() => "");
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
    const { data, error } = await db
      .from("connect_external_accounts")
      .select("provider, external_account_id, credential_ref, owner_user_id, config")
      .eq("provider", "gmail")
      .eq("owner_user_id", ownerId);
    if (error || !data || data.length !== 1) return [];
    const row = data[0] as {
      external_account_id?: string;
      credential_ref?: string | null;
      owner_user_id?: string | null;
      config?: unknown;
    };
    if (row.owner_user_id !== ownerId) return [];
    // DNA-000238 gate: the account owner must explicitly enable the
    // messages category in their own tracking settings. Default (absent
    // or any non-true value) = no processing at all.
    if (!readGmailTrackingSettings(row.config).messages) return [];
    const refParts = String(row.credential_ref ?? "").split(":");
    const slug = refParts.length === 3 && refParts[0] === "connectors" && refParts[2] === "secret" ? refParts[1] : "";
    const externalAccountId = typeof row.external_account_id === "string" ? row.external_account_id : "";
    if (!slug || !externalAccountId) return [];

    let record;
    try {
      record = await requireConnector(db, slug, "workspace/messages:gmail");
    } catch (e) {
      if (e instanceof ConnectorRejectedError) return [];
      return [];
    }
    if (record.auth_type !== "oauth") return [];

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
      const thread = mapGmailMessageToThread(msg, externalAccountId, record.config ?? row.config);
      if (thread) threads.push(thread);
    }
    threads.sort((a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt));
    return threads;
  } catch {
    return [];
  }
}
