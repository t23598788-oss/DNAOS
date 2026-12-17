// The ONE LINE Messaging API send path for every Edge engine.
//
// Before this file, each cron/engine called api.line.me directly with its own
// token, its own logging (or none) and no contact/OA check. Now every Edge
// sender goes through sendLinePush()/sendLineReply(), which:
//   1. resolves the source OA (explicit, then the contact's own event evidence,
//      then the single connected OA — never a guess when ambiguous),
//   2. asks the shared permission authority (contact BLOCKED or OA missing =>
//      refuse, no network call),
//   3. resolves that OA's own credential (falling back to the canonical
//      connector bridge only when the OA has no own credential),
//   4. records the outbound row with channel_destination + delivery_status,
//   5. reports API_ACCEPTED — never claims DELIVERED, because a 200 from LINE
//      means "accepted by the API", not "delivered to the device".
import { getLineChannelAccessToken } from "./line-client.ts"
import { getLineSendPermission, type ContactStatus } from "./contact-state.ts"

/**
 * Legacy LINE Notify is not the Messaging API and has no recipient identity,
 * so the contact gate cannot apply — but it is still centralised here so no
 * engine keeps its own direct LINE endpoint call.
 */
export async function sendLineNotify(
  message: string,
  token?: string | null,
): Promise<{ ok: boolean; error?: string }> {
  const lineNotifyToken = token ?? Deno.env.get("LINE_NOTIFY_TOKEN") ?? null
  if (!lineNotifyToken) {
    console.log(`[LINE Notify Mock] Token not configured. Message: ${message}`)
    return { ok: false, error: "LINE_NOTIFY_TOKEN_NOT_CONFIGURED" }
  }

  const res = await fetch("https://notify-api.line.me/api/notify", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Bearer ${lineNotifyToken}`,
    },
    body: new URLSearchParams({ message }).toString(),
  }).catch(() => null)

  if (!res || !res.ok) {
    const err = res ? `${res.status} ${(await res.text()).slice(0, 200)}` : "network error"
    return { ok: false, error: err }
  }
  return { ok: true }
}

export interface LineSendResult {
  ok: boolean
  messageId?: string | null
  externalAccountId?: string | null
  accountLabel?: string | null
  contactStatus?: ContactStatus
  deliveryStatus?: "API_ACCEPTED" | "BLOCKED" | "FAILED"
  blocked?: boolean
  error?: string
}

export interface LineSendOptions {
  to: string
  messages: object[]
  externalAccountId?: string | null
  contactUserId?: string | null
  /** Human-readable evidence text stored in line_events.raw_text. */
  rawText?: string
  /** Extra evidence (e.g. the real Flex JSON the customer received). */
  extracted?: Record<string, unknown>
  /** Where this send originated, for audit (e.g. debt-reminder-cron). */
  source?: string
}

async function resolveAccessToken(supabase: any, externalAccountId: string): Promise<string | null> {
  const { data, error } = await supabase.rpc("connect_external_account_credentials", {
    p_provider: "line",
    p_external_account_id: externalAccountId,
  })

  if (!error && data?.credential_resolved === true && data.credential) {
    const credential = data.credential as Record<string, unknown>
    const token =
      (credential.channel_access_token as string) ??
      (credential.token as string) ??
      (credential.api_key as string) ??
      null
    if (token) return token
  }

  // Existing canonical fallback: the connector lifecycle bridge. Only used when
  // the OA itself has no resolvable credential — the gate above has already
  // verified the OA exists.
  return await getLineChannelAccessToken()
}

function extractReadableText(messages: object[]): string {
  const first = messages[0] as any
  return first?.text ?? first?.altText ?? `(${first?.type ?? "message"})`
}

async function recordOutbound(
  supabase: any,
  input: {
    to: string
    messages: object[]
    externalAccountId: string
    providerMessageId: string | null
    ownerUserId: string | null
    rawText?: string
    extracted?: Record<string, unknown>
    source?: string
  },
): Promise<void> {
  const now = new Date().toISOString()
  const first = input.messages[0] as any
  const rawType =
    first?.type === "flex" ? "flex" : first?.type === "image" ? "image" : "text"

  const evidence = {
    provider: "line",
    provider_message_id: input.providerMessageId,
    channel_destination: input.externalAccountId,
    owner_user_id: input.ownerUserId,
    source: input.source ?? "edge",
    delivery_status: "API_ACCEPTED",
    recorded_at: now,
    ...(input.extracted ?? {}),
  }

  const { error } = await supabase.from("line_events").insert({
    line_user_id: input.to,
    raw_type: rawType,
    raw_text: input.rawText ?? extractReadableText(input.messages),
    status: "processed",
    direction: "out",
    line_message_id: input.providerMessageId,
    channel_destination: input.externalAccountId,
    delivery_status: "API_ACCEPTED",
    extracted: evidence,
  })

  if (error) {
    // The message already left; failing the caller here would be a false
    // failure. Surface the evidence gap instead of hiding it.
    console.error("[line-send] outbound evidence write failed:", error.message)
  }
}

function providerIdFromBody(body: any): string | null {
  const sentId = Array.isArray(body?.sentMessages) ? body.sentMessages[0]?.id : undefined
  if (typeof body?.messageId === "string" && body.messageId) return body.messageId
  return typeof sentId === "string" && sentId ? sentId : null
}

/** Central push for every Edge engine. Never calls LINE when blocked. */
export async function sendLinePush(supabase: any, options: LineSendOptions): Promise<LineSendResult> {
  const { account, permission } = await getLineSendPermission(supabase, {
    externalAccountId: options.externalAccountId ?? null,
    contactUserId: options.contactUserId ?? options.to,
  })

  if (!account) {
    return {
      ok: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: "UNKNOWN",
      error: "OA_NOT_CONNECTED",
    }
  }

  if (!permission.allowed) {
    console.log(
      `[line-send] BLOCKED (${permission.reason}) contact=${options.to} oa=${account.externalAccountId} status=${permission.contactStatus}`,
    )
    return {
      ok: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      accountLabel: account.label,
      error: permission.reason,
    }
  }

  const token = await resolveAccessToken(supabase, account.externalAccountId)
  if (!token) {
    return {
      ok: false,
      deliveryStatus: "FAILED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      accountLabel: account.label,
      error: "LINE_CREDENTIAL_UNAVAILABLE",
    }
  }

  const res = await fetch("https://api.line.me/v2/bot/message/push", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ to: options.to, messages: options.messages }),
  }).catch(() => null)

  if (!res || !res.ok) {
    const err = res ? `${res.status} ${(await res.text()).slice(0, 300)}` : "network error"
    return {
      ok: false,
      deliveryStatus: "FAILED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      accountLabel: account.label,
      error: `LINE push failed: ${err}`,
    }
  }

  const body = (await res.json().catch(() => ({}))) as any
  const messageId = providerIdFromBody(body)

  await recordOutbound(supabase, {
    to: options.to,
    messages: options.messages,
    externalAccountId: account.externalAccountId,
    providerMessageId: messageId,
    ownerUserId: account.ownerUserId,
    rawText: options.rawText,
    extracted: options.extracted,
    source: options.source,
  })

  return {
    ok: true,
    messageId,
    deliveryStatus: "API_ACCEPTED",
    contactStatus: permission.contactStatus,
    externalAccountId: account.externalAccountId,
    accountLabel: account.label,
  }
}

/** Central reply. The contact is resolved from the inbound event's reply_token. */
export async function sendLineReply(
  supabase: any,
  options: {
    replyToken: string
    messages: object[]
    externalAccountId?: string | null
    contactUserId?: string | null
    rawText?: string
    extracted?: Record<string, unknown>
    source?: string
  },
): Promise<LineSendResult> {
  let contactUserId = options.contactUserId ?? null
  let externalAccountId = options.externalAccountId ?? null

  if (!contactUserId || !externalAccountId) {
    const { data } = await supabase
      .from("line_events")
      .select("line_user_id, channel_destination, extracted")
      .eq("reply_token", options.replyToken)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    contactUserId = contactUserId ?? data?.line_user_id ?? null
    externalAccountId =
      externalAccountId ??
      data?.channel_destination ??
      (data?.extracted?.channel_destination as string | undefined) ??
      null
  }

  if (!contactUserId) {
    return { ok: false, blocked: true, deliveryStatus: "BLOCKED", error: "RECIPIENT_UNKNOWN" }
  }

  const { account, permission } = await getLineSendPermission(supabase, {
    externalAccountId,
    contactUserId,
  })

  if (!account) {
    return {
      ok: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: "UNKNOWN",
      error: "OA_NOT_CONNECTED",
    }
  }

  if (!permission.allowed) {
    console.log(
      `[line-send] BLOCKED reply (${permission.reason}) contact=${contactUserId} oa=${account.externalAccountId}`,
    )
    return {
      ok: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      accountLabel: account.label,
      error: permission.reason,
    }
  }

  const token = await resolveAccessToken(supabase, account.externalAccountId)
  if (!token) {
    return {
      ok: false,
      deliveryStatus: "FAILED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      error: "LINE_CREDENTIAL_UNAVAILABLE",
    }
  }

  const res = await fetch("https://api.line.me/v2/bot/message/reply", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ replyToken: options.replyToken, messages: options.messages }),
  }).catch(() => null)

  if (!res || !res.ok) {
    const err = res ? `${res.status} ${(await res.text()).slice(0, 300)}` : "network error"
    return {
      ok: false,
      deliveryStatus: "FAILED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      error: `LINE reply failed: ${err}`,
    }
  }

  const body = (await res.json().catch(() => ({}))) as any
  const messageId = providerIdFromBody(body)

  await recordOutbound(supabase, {
    to: contactUserId,
    messages: options.messages,
    externalAccountId: account.externalAccountId,
    providerMessageId: messageId,
    ownerUserId: account.ownerUserId,
    rawText: options.rawText,
    extracted: options.extracted,
    source: options.source,
  })

  return {
    ok: true,
    messageId,
    deliveryStatus: "API_ACCEPTED",
    contactStatus: permission.contactStatus,
    externalAccountId: account.externalAccountId,
    accountLabel: account.label,
  }
}
