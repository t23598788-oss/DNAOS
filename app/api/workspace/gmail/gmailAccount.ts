// Gmail account operations (DNA-000239) — stateless per-owner dispatch layer.
// Reuses the existing Connector lifecycle (requireConnector), the existing
// account token mint (gmailInboxAdapter.mintAccountGmailAccessToken), and the
// existing ownership row (connect_external_accounts, length===1). No new
// connector/OAuth/engine. Granted scope (from Google) is checked BEFORE mint
// on every call; a grant alone never sends/deletes/processes anything — each
// operation runs only from an explicit per-request command.
// Permanent delete (messages.delete / threads.delete / batchDelete) is
// deliberately NOT in the allowlist (would need mail.google.com full scope).
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireConnector, ConnectorRejectedError } from "@/core/connector-loader";
import { updateConnector } from "@/gateway/connectors";
import {
  GMAIL_PROVIDER,
  gmailCatalogActions,
  gmailScopeGrantedByUrls,
  grantedGmailScopeUrls,
  type GmailScopeId,
} from "@/app/workspace/plugins/gmailSpecs";
import {
  mintAccountGmailAccessToken,
  fetchGmailMessageById,
  extractGmailBodyText,
} from "@/app/api/workspace/messages/gmailInboxAdapter";

export const GMAIL_API_BASE = "https://gmail.googleapis.com/gmail/v1/users/me";
export const GMAIL_MAX_RESULTS = 100;
export const GMAIL_MAX_BATCH_IDS = 100;
export const GMAIL_MAX_ATTACHMENT_COUNT = 10;
export const GMAIL_MAX_ATTACHMENT_BYTES = 20 * 1024 * 1024;
export const GMAIL_MAX_ATTACHMENTS_TOTAL_BYTES = 25 * 1024 * 1024;
export const GMAIL_FETCH_TIMEOUT_MS = 15000;

export type GmailAction =
  | "listMessages" | "getMessage" | "listThreads" | "getThread"
  | "sendMessage" | "replyMessage" | "forwardMessage"
  | "createDraft" | "updateDraft" | "deleteDraft" | "listDrafts" | "getDraft" | "sendDraft"
  | "getAttachment" | "modifyMessage" | "batchModify"
  | "trashMessage" | "untrashMessage"
  | "listLabels" | "createLabel" | "updateLabel" | "deleteLabel"
  | "watchMailbox" | "stopWatch" | "listHistory" | "getProfile";

export const GMAIL_ACTIONS: GmailAction[] = [
  "listMessages", "getMessage", "listThreads", "getThread",
  "sendMessage", "replyMessage", "forwardMessage",
  "createDraft", "updateDraft", "deleteDraft", "listDrafts", "getDraft", "sendDraft",
  "getAttachment", "modifyMessage", "batchModify",
  "trashMessage", "untrashMessage",
  "listLabels", "createLabel", "updateLabel", "deleteLabel",
  "watchMailbox", "stopWatch", "listHistory", "getProfile",
];

const SCOPE_BY_ACTION: Record<GmailAction, GmailScopeId[]> = {
  listMessages: ["readonly", "modify", "metadata"],
  getMessage: ["readonly", "modify", "metadata"],
  listThreads: ["readonly", "modify", "metadata"],
  getThread: ["readonly", "modify", "metadata"],
  sendMessage: ["send", "modify", "compose"],
  replyMessage: ["send", "modify", "compose"],
  forwardMessage: ["send", "modify", "compose"],
  createDraft: ["compose", "modify"],
  updateDraft: ["compose", "modify"],
  deleteDraft: ["compose", "modify"],
  listDrafts: ["readonly", "modify", "metadata"],
  getDraft: ["readonly", "modify", "metadata"],
  sendDraft: ["send", "compose", "modify"],
  getAttachment: ["readonly", "modify"],
  modifyMessage: ["modify"],
  batchModify: ["modify"],
  trashMessage: ["modify"],
  untrashMessage: ["modify"],
  listLabels: ["labels", "readonly", "metadata", "modify"],
  createLabel: ["labels"],
  updateLabel: ["labels"],
  deleteLabel: ["labels"],
  watchMailbox: ["readonly", "modify", "metadata"],
  stopWatch: ["modify"],
  listHistory: ["readonly", "modify", "metadata"],
  getProfile: ["readonly", "modify", "metadata"],
};

export function gmailActionScopeIds(action: string): GmailScopeId[] | null {
  return (SCOPE_BY_ACTION as Record<string, GmailScopeId[] | undefined>)[action] ?? null;
}

export type GmailOpErrorCode =
  | "INVALID_OPERATION_PARAMS" | "GMAIL_ATTACHMENT_TOO_LARGE" | "UNSUPPORTED_ACTION"
  | "SCOPE_NOT_GRANTED" | "GMAIL_ACCOUNT_NOT_AVAILABLE" | "GMAIL_TOKEN_UNAVAILABLE"
  | "GMAIL_WATCH_TOPIC_MISSING" | "GMAIL_BAD_REQUEST" | "GMAIL_PERMISSION_DENIED" | "GMAIL_API_UNAVAILABLE";

export class GmailOperationError extends Error {
  constructor(public readonly code: GmailOpErrorCode, public readonly status: number, message?: string) {
    super(message ?? code);
    this.name = "GmailOperationError";
  }
}

type FetchFn = typeof fetch;
type Params = Record<string, unknown>;

function record(v: unknown): Params | null {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Params) : null;
}
function str(v: unknown): string {
  return typeof v === "string" ? v : "";
}
function reqId(params: Params, key: string): string {
  const v = str(params[key]).trim();
  if (!v || v.length > 512 || /[\u0000-\u001f\u007f]/.test(v)) {
    throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, `missing/invalid ${key}`);
  }
  return v;
}
function optStr(params: Params, key: string): string {
  return str(params[key]).trim();
}
function strArray(v: unknown): string[] | null {
  if (!Array.isArray(v) || v.some((x) => typeof x !== "string" || !x.trim())) return null;
  return v.map((x) => (x as string).trim());
}
function clampMaxResults(v: unknown): number {
  const n = typeof v === "number" && Number.isFinite(v) ? Math.floor(v) : 25;
  return Math.min(Math.max(n, 1), GMAIL_MAX_RESULTS);
}
function listQueryParams(params: Params): string {
  const q = new URLSearchParams();
  const query = optStr(params, "q") || optStr(params, "query");
  if (query) q.set("q", query);
  q.set("maxResults", String(clampMaxResults(params.maxResults)));
  const pageToken = optStr(params, "pageToken");
  if (pageToken) q.set("pageToken", pageToken);
  const labels = params.labelIds;
  if (labels !== undefined) {
    const arr = strArray(labels);
    if (!arr) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid labelIds");
    for (const l of arr) q.append("labelIds", l);
  }
  const includeSpamTrash = params.includeSpamTrash;
  if (includeSpamTrash !== undefined) {
    if (typeof includeSpamTrash !== "boolean") throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid includeSpamTrash");
    q.set("includeSpamTrash", String(includeSpamTrash));
  }
  return q.toString();
}

// ── Raw RFC822 builder (lf → CRLF, RFC2047 subject, base64 attachments) ──
export type GmailAttachmentInput = { filename: string; mimeType?: string; contentBase64: string };
export type GmailRawInput = {
  from?: string; to?: string[] | string; cc?: string; bcc?: string;
  subject?: string; body?: string; text?: string; html?: string;
  inReplyTo?: string; references?: string; threadId?: string;
  attachments?: GmailAttachmentInput[];
};

function encodeHeaderValue(v: string): string {
  const clean = v.replace(/[\r\n]+/g, " ").trim();
  if (/^[\x20-\x7e]*$/.test(clean)) return clean;
  const b64 = Buffer.from(clean, "utf-8").toString("base64");
  return `=?UTF-8?B?${b64}?=`;
}
function addrList(v: string[] | string | undefined): string {
  if (Array.isArray(v)) return v.map((x) => x.replace(/[\r\n]+/g, " ").trim()).filter(Boolean).join(", ");
  return (v ?? "").replace(/[\r\n]+/g, " ");
}
export function decodeBase64Input(contentBase64: string): Buffer {
  const clean = contentBase64.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  return Buffer.from(clean, "base64");
}
export function validateAttachments(input: unknown): GmailAttachmentInput[] {
  if (input === undefined || input === null) return [];
  if (!Array.isArray(input)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid attachments");
  if (input.length > GMAIL_MAX_ATTACHMENT_COUNT) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "too many attachments");
  let total = 0;
  const out: GmailAttachmentInput[] = [];
  for (const item of input) {
    const r = record(item);
    const filename = str(r?.filename).replace(/[\r\n"\\]+/g, " ").trim();
    const contentBase64 = str(r?.contentBase64);
    if (!r || !filename || filename.length > 255 || !contentBase64) {
      throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid attachment");
    }
    const buf = decodeBase64Input(contentBase64);
    if (buf.length > GMAIL_MAX_ATTACHMENT_BYTES) throw new GmailOperationError("GMAIL_ATTACHMENT_TOO_LARGE", 413, "attachment too large");
    total += buf.length;
    if (total > GMAIL_MAX_ATTACHMENTS_TOTAL_BYTES) throw new GmailOperationError("GMAIL_ATTACHMENT_TOO_LARGE", 413, "attachments total too large");
    const mimeType = str(r.mimeType).trim() || "application/octet-stream";
    if (!/^[a-z0-9][a-z0-9!#$&^_.+-]+\/[a-z0-9][a-z0-9!#$&^_.+-]*$/i.test(mimeType)) {
      throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid mimeType");
    }
    out.push({ filename, mimeType, contentBase64: buf.toString("base64") });
  }
  return out;
}
export function buildRawMessage(input: GmailRawInput): string {
  const to = addrList(input.to);
  const subject = encodeHeaderValue(input.subject ?? "");
  const plain = input.body ?? input.text ?? "";
  const lines: string[] = [];
  const from = (input.from ?? "").replace(/[\r\n]+/g, " ").trim();
  if (from) lines.push(`From: ${from}`);
  if (to) lines.push(`To: ${to}`);
  const cc = addrList(input.cc); if (cc) lines.push(`Cc: ${cc}`);
  const bcc = addrList(input.bcc); if (bcc) lines.push(`Bcc: ${bcc}`);
  if (subject) lines.push(`Subject: ${subject}`);
  if (input.inReplyTo) lines.push(`In-Reply-To: ${input.inReplyTo.replace(/[\r\n]+/g, " ").trim()}`);
  if (input.references) lines.push(`References: ${input.references.replace(/[\r\n]+/g, " ").trim()}`);
  lines.push("MIME-Version: 1.0");
  const atts = validateAttachments(input.attachments);
  const bodyText = plain.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n/g, "\r\n");
  if (atts.length === 0 && !input.html) {
    lines.push("Content-Type: text/plain; charset=UTF-8");
    lines.push("");
    lines.push(bodyText);
    return lines.join("\r\n");
  }
  const boundary = `DNAOS_${Buffer.from(`${to}|${subject}|${bodyText.slice(0, 32)}`).toString("base64").replace(/[^A-Za-z0-9]/g, "").slice(0, 24) || "0"}`;
  lines.push(`Content-Type: multipart/mixed; boundary="${boundary}"`);
  lines.push("");
  lines.push(`--${boundary}`);
  if (input.html) {
    const alt = `${boundary}_alt`;
    lines.push(`Content-Type: multipart/alternative; boundary="${alt}"`);
    lines.push("");
    lines.push(`--${alt}`, "Content-Type: text/plain; charset=UTF-8", "");
    lines.push(bodyText);
    lines.push(`--${alt}`, "Content-Type: text/html; charset=UTF-8", "");
    lines.push(input.html.replace(/\r\n/g, "\n").replace(/\r/g, "\n").replace(/\n/g, "\r\n"));
    lines.push(`--${alt}--`);
  } else {
    lines.push("Content-Type: text/plain; charset=UTF-8", "");
    lines.push(bodyText);
  }
  for (const a of atts) {
    lines.push(`--${boundary}`);
    lines.push(`Content-Type: ${a.mimeType}; name="${encodeHeaderValue(a.filename)}"`);
    lines.push("Content-Transfer-Encoding: base64");
    lines.push(`Content-Disposition: attachment; filename="${encodeHeaderValue(a.filename)}"`);
    lines.push("");
    for (let i = 0; i < a.contentBase64.length; i += 76) lines.push(a.contentBase64.slice(i, i + 76));
  }
  lines.push(`--${boundary}--`);
  return lines.join("\r\n");
}
export function encodeRawMessage(raw: string): string {
  return Buffer.from(raw, "utf-8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// ── Resolution: single owned row → requireConnector → scope gate → mint ──
export type ResolvedGmailAccount = {
  connectorId: string; slug: string; config: Record<string, unknown>;
  secret: Record<string, unknown>;
  accountConfig: Record<string, unknown>; externalAccountId: string;
};

export async function resolveGmailAccount(db: SupabaseClient, ownerId: string): Promise<ResolvedGmailAccount> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select("provider, external_account_id, credential_ref, owner_user_id, config")
    .eq("provider", GMAIL_PROVIDER)
    .eq("owner_user_id", ownerId);
  if (error || !data || data.length !== 1) throw new GmailOperationError("GMAIL_ACCOUNT_NOT_AVAILABLE", 409);
  const row = data[0] as { external_account_id?: string; credential_ref?: string | null; owner_user_id?: string | null; config?: unknown };
  if (row.owner_user_id !== ownerId) throw new GmailOperationError("GMAIL_ACCOUNT_NOT_AVAILABLE", 409);
  const refParts = String(row.credential_ref ?? "").split(":");
  const slug = refParts.length === 3 && refParts[0] === "connectors" && refParts[2] === "secret" ? refParts[1] : "";
  const externalAccountId = typeof row.external_account_id === "string" ? row.external_account_id : "";
  if (!slug || !externalAccountId) throw new GmailOperationError("GMAIL_ACCOUNT_NOT_AVAILABLE", 409);
  let conn;
  try {
    conn = await requireConnector(db, slug, "workspace/gmail:operation");
  } catch (e) {
    if (e instanceof ConnectorRejectedError) throw new GmailOperationError("GMAIL_ACCOUNT_NOT_AVAILABLE", 409);
    throw e;
  }
  if (conn.auth_type !== "oauth") throw new GmailOperationError("GMAIL_ACCOUNT_NOT_AVAILABLE", 409);
  return {
    connectorId: conn.id, slug,
    config: conn.config ?? {},
    secret: conn.secret ?? {},
    accountConfig: record(row.config) ?? {},
    externalAccountId,
  };
}

export function assertGmailScope(config: Record<string, unknown>, action: GmailAction): void {
  const ids = SCOPE_BY_ACTION[action];
  const urls = grantedGmailScopeUrls(config);
  if (!ids.some((id) => gmailScopeGrantedByUrls(urls, id))) {
    throw new GmailOperationError("SCOPE_NOT_GRANTED", 403, `scope not granted for ${action}`);
  }
}

async function gmailFetch(fetchFn: FetchFn, token: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<unknown> {
  let res: Response;
  try {
    res = await fetchFn(`${GMAIL_API_BASE}${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
      signal: AbortSignal.timeout(GMAIL_FETCH_TIMEOUT_MS),
    });
  } catch {
    throw new GmailOperationError("GMAIL_API_UNAVAILABLE", 502);
  }
  if (!res.ok) {
    if (res.status === 400) throw new GmailOperationError("GMAIL_BAD_REQUEST", 400);
    if (res.status === 401 || res.status === 403) throw new GmailOperationError("GMAIL_PERMISSION_DENIED", res.status);
    throw new GmailOperationError("GMAIL_API_UNAVAILABLE", res.status === 429 ? 429 : 502);
  }
  if (res.status === 204) return { ok: true };
  return (await res.json().catch(() => null)) ?? { ok: true };
}

function headerOf(payload: Params | null, name: string): string {
  const headers = payload?.headers;
  if (!Array.isArray(headers)) return "";
  for (const h of headers) {
    const r = record(h);
    if (r && str(r.name).toLowerCase() === name.toLowerCase()) return str(r.value);
  }
  return "";
}

function validateLabelBody(params: Params, forCreate: boolean): Params {
  const body: Params = {};
  if (forCreate) {
    const name = optStr(params, "name");
    if (!name) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing name");
    body.name = name;
  } else if (optStr(params, "name")) body.name = optStr(params, "name");
  for (const k of ["labelListVisibility", "messageListVisibility", "backgroundColor", "textColor", "color"]) {
    if (params[k] !== undefined) {
      if (typeof params[k] !== "string") throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, `invalid ${k}`);
      body[k] = params[k];
    }
  }
  if (params.color !== undefined && !record(params.color)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid color");
  return body;
}

export async function executeGmailOperation(
  resolved: ResolvedGmailAccount,
  token: string,
  action: GmailAction,
  params: Params,
  fetchFn: FetchFn = fetch,
  envTopic: string | null = null,
): Promise<unknown> {
  const enc = encodeURIComponent;
  switch (action) {
    case "listMessages":
      return gmailFetch(fetchFn, token, `/messages?${listQueryParams(params)}`);
    case "getMessage": {
      const id = reqId(params, "id");
      const format = optStr(params, "format") || "full";
      if (!["full", "minimal", "metadata", "raw"].includes(format)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid format");
      return gmailFetch(fetchFn, token, `/messages/${enc(id)}?format=${enc(format)}`);
    }
    case "listThreads":
      return gmailFetch(fetchFn, token, `/threads?${listQueryParams(params)}`);
    case "getThread": {
      const id = reqId(params, "id");
      const format = optStr(params, "format") || "full";
      if (!["full", "minimal", "metadata", "raw"].includes(format)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid format");
      return gmailFetch(fetchFn, token, `/threads/${enc(id)}?format=${enc(format)}`);
    }
    case "sendMessage": {
      const raw = buildRawMessage(params as unknown as GmailRawInput);
      const body: Params = { raw: encodeRawMessage(raw) };
      const threadId = optStr(params, "threadId");
      if (threadId) body.threadId = threadId;
      return gmailFetch(fetchFn, token, "/messages/send", { method: "POST", body });
    }
    case "replyMessage":
    case "forwardMessage": {
      const id = reqId(params, "id");
      const original = await fetchGmailMessageById(token, id, fetchFn) as Params | null;
      if (!original) throw new GmailOperationError("GMAIL_BAD_REQUEST", 400, "original message unavailable");
      const payload = record(original.payload);
      const from = headerOf(payload, "From");
      const subject = headerOf(payload, "Subject");
      const messageId = headerOf(payload, "Message-ID");
      const threadId = str(original.threadId) || optStr(params, "threadId") || undefined;
      let rawInput: GmailRawInput;
      if (action === "replyMessage") {
        const toArr = strArray(params.to) ?? (optStr(params, "to") ? [optStr(params, "to")] : []);
        const replyTo = toArr.length ? toArr : (from ? [from] : []);
        if (!replyTo.length) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing to");
        rawInput = {
          to: replyTo,
          subject: optStr(params, "subject") || (/^re:/i.test(subject) ? subject : `Re: ${subject}`),
          body: optStr(params, "body") || optStr(params, "text"),
          html: optStr(params, "html") || undefined,
          inReplyTo: messageId || undefined,
          references: messageId || undefined,
          threadId,
          attachments: validateAttachments(params.attachments),
        };
      } else {
        const toArr = strArray(params.to) ?? (optStr(params, "to") ? [optStr(params, "to")] : []);
        if (!toArr.length) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing to");
        const origBody = extractGmailBodyText(payload).slice(0, 20000);
        const userBody = optStr(params, "body") || optStr(params, "text");
        rawInput = {
          to: toArr, cc: optStr(params, "cc") || undefined,
          subject: optStr(params, "subject") || (/^fwd:/i.test(subject) ? subject : `Fwd: ${subject}`),
          body: [userBody, `----- Forwarded message -----\nFrom: ${from}\nSubject: ${subject}\n\n${origBody}`].filter(Boolean).join("\n\n"),
          threadId: undefined,
          attachments: validateAttachments(params.attachments),
        };
      }
      const raw = buildRawMessage(rawInput);
      return gmailFetch(fetchFn, token, "/messages/send", { method: "POST", body: { raw: encodeRawMessage(raw) } });
    }
    case "createDraft":
    case "updateDraft": {
      const raw = buildRawMessage(params as unknown as GmailRawInput);
      const message: Params = { raw: encodeRawMessage(raw) };
      if (action === "createDraft" && optStr(params, "threadId")) message.threadId = optStr(params, "threadId");
      if (action === "updateDraft") {
        const id = reqId(params, "id");
        return gmailFetch(fetchFn, token, `/drafts/${enc(id)}`, { method: "PUT", body: { message } });
      }
      return gmailFetch(fetchFn, token, "/drafts", { method: "POST", body: { message } });
    }
    case "listDrafts": {
      const q = new URLSearchParams();
      q.set("maxResults", String(clampMaxResults(params.maxResults)));
      const pt = optStr(params, "pageToken"); if (pt) q.set("pageToken", pt);
      const query = optStr(params, "q") || optStr(params, "query"); if (query) q.set("q", query);
      return gmailFetch(fetchFn, token, `/drafts?${q.toString()}`);
    }
    case "getDraft": {
      const id = reqId(params, "id");
      const format = optStr(params, "format") || "full";
      if (!["full", "metadata", "minimal", "raw"].includes(format)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid format");
      return gmailFetch(fetchFn, token, `/drafts/${enc(id)}?format=${enc(format)}`);
    }
    case "sendDraft": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, "/drafts/send", { method: "POST", body: { id } });
    }
    case "deleteDraft": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, `/drafts/${enc(id)}`, { method: "DELETE" });
    }
    case "getAttachment": {
      const messageId = reqId(params, "messageId");
      const attId = reqId(params, "attachmentId");
      return gmailFetch(fetchFn, token, `/messages/${enc(messageId)}/attachments/${enc(attId)}`);
    }
    case "modifyMessage": {
      const id = reqId(params, "id");
      const add = strArray(params.addLabelIds); const remove = strArray(params.removeLabelIds);
      if (!add && !remove) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing label changes");
      const body: Params = {};
      if (add) body.addLabelIds = add;
      if (remove) body.removeLabelIds = remove;
      return gmailFetch(fetchFn, token, `/messages/${enc(id)}/modify`, { method: "POST", body });
    }
    case "batchModify": {
      const ids = strArray(params.ids);
      if (!ids || !ids.length || ids.length > GMAIL_MAX_BATCH_IDS) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid ids");
      const add = strArray(params.addLabelIds); const remove = strArray(params.removeLabelIds);
      if (!add && !remove) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing label changes");
      const body: Params = { ids };
      if (add) body.addLabelIds = add;
      if (remove) body.removeLabelIds = remove;
      return gmailFetch(fetchFn, token, "/messages/batchModify", { method: "POST", body });
    }
    case "trashMessage": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, `/messages/${enc(id)}/trash`, { method: "POST", body: {} });
    }
    case "untrashMessage": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, `/messages/${enc(id)}/untrash`, { method: "POST", body: {} });
    }
    case "listLabels":
      return gmailFetch(fetchFn, token, "/labels");
    case "createLabel":
      return gmailFetch(fetchFn, token, "/labels", { method: "POST", body: validateLabelBody(params, true) });
    case "updateLabel": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, `/labels/${enc(id)}`, { method: "PUT", body: validateLabelBody(params, false) });
    }
    case "deleteLabel": {
      const id = reqId(params, "id");
      return gmailFetch(fetchFn, token, `/labels/${enc(id)}`, { method: "DELETE" });
    }
    case "watchMailbox": {
      const topicName = (optStr(params, "topicName") || envTopic || "").trim();
      if (!topicName || !/^projects\/[^/]+\/topics\/[^/]+$/.test(topicName)) {
        throw new GmailOperationError("GMAIL_WATCH_TOPIC_MISSING", 409);
      }
      const body: Params = { topicName };
      const labelIds = params.labelIds !== undefined ? strArray(params.labelIds) : null;
      if (params.labelIds !== undefined && !labelIds) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid labelIds");
      if (labelIds) body.labelIds = labelIds;
      const labelFilterBehavior = optStr(params, "labelFilterBehavior");
      if (labelFilterBehavior) {
        if (!["INCLUDE", "EXCLUDE"].includes(labelFilterBehavior)) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid labelFilterBehavior");
        body.labelFilterBehavior = labelFilterBehavior;
      }
      const result = await gmailFetch(fetchFn, token, "/watch", { method: "POST", body });
      const r = record(result) ?? {};
      const watch = {
        historyId: str(r.historyId) || null,
        expiration: str(r.expiration) || null,
        labelIds: Array.isArray(r.labelIds) ? r.labelIds.filter((x): x is string => typeof x === "string") : (labelIds ?? []),
      };
      await updateConnector(resolved.connectorId, { config: { watch } }).catch(() => null);
      return { ...r, watch_saved: true };
    }
    case "stopWatch":
      return gmailFetch(fetchFn, token, "/stopWatch", { method: "POST", body: {} });
    case "listHistory": {
      const start = optStr(params, "startHistoryId");
      if (!start) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "missing startHistoryId");
      const q = new URLSearchParams({ startHistoryId: start });
      q.set("maxResults", String(clampMaxResults(params.maxResults)));
      const pt = optStr(params, "pageToken"); if (pt) q.set("pageToken", pt);
      const lt = params.labelId !== undefined ? strArray(params.labelId) : null;
      if (params.labelId !== undefined && !lt) throw new GmailOperationError("INVALID_OPERATION_PARAMS", 400, "invalid labelId");
      if (lt) for (const l of lt) q.append("labelId", l);
      return gmailFetch(fetchFn, token, `/history?${q.toString()}`);
    }
    case "getProfile":
      return gmailFetch(fetchFn, token, "/profile");
    default:
      throw new GmailOperationError("UNSUPPORTED_ACTION", 400);
  }
}

/** Full per-request pipeline: resolve → scope gate → mint → execute. No auto-retry/list-fetch beyond the command. */
export async function runGmailOperation(
  db: SupabaseClient,
  ownerId: string,
  action: string,
  params: Params,
  fetchFn: FetchFn = fetch,
  envTopic: string | null = null,
): Promise<unknown> {
  if (!GMAIL_ACTIONS.includes(action as GmailAction)) throw new GmailOperationError("UNSUPPORTED_ACTION", 400);
  const resolved = await resolveGmailAccount(db, ownerId);
  assertGmailScope(resolved.config, action as GmailAction);
  const token = await mintAccountGmailAccessToken(
    { id: resolved.connectorId, config: resolved.config, secret: resolved.secret },
    fetchFn,
  ).catch(() => null);
  if (!token) throw new GmailOperationError("GMAIL_TOKEN_UNAVAILABLE", 409);
  return executeGmailOperation(resolved, token, action as GmailAction, params, fetchFn, envTopic);
}

export function gmailCatalogMatchesAllowlist(): boolean {
  const catalog = gmailCatalogActions().map((a) => a.action).sort();
  const allowed = [...GMAIL_ACTIONS].sort();
  if (catalog.length !== allowed.length) return false;
  return catalog.every((a, i) => a === allowed[i]);
}

export function gmailCatalogScopeMapMatches(): boolean {
  for (const item of gmailCatalogActions()) {
    const mine = gmailActionScopeIds(item.action);
    if (!mine) return false;
    const a = [...mine].sort().join(",");
    const b = [...item.scopeIds].sort().join(",");
    if (a !== b) return false;
  }
  return true;
}
