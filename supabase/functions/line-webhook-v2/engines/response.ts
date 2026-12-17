import { createClient } from "https://esm.sh/@supabase/supabase-js@2.43.4";
import { sendLineReply, sendLinePush } from "../../_shared/line-send.ts";
import { getLineSendPermission, resolveLineAccountForSend } from "../../_shared/contact-state.ts";
import { getLineChannelAccessToken } from "../../_shared/line-client.ts";

async function logErrorToDb(errorMsg: string) {
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (supabaseUrl && supabaseServiceKey) {
      const supabase = createClient(supabaseUrl, supabaseServiceKey);
      const { data: latestEvent } = await supabase
        .from('line_events')
        .select('id, admin_note')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (latestEvent) {
        let note = {};
        try {
          note = JSON.parse(latestEvent.admin_note || '{}');
        } catch {
          note = { raw_note: latestEvent.admin_note };
        }
        const updatedNote = { ...note, webhook_v2_error: errorMsg };
        await supabase
          .from('line_events')
          .update({ admin_note: JSON.stringify(updatedNote) })
          .eq('id', latestEvent.id);
      }
    }
  } catch (e) {
    console.error('Failed to log error to DB:', e);
  }
}

// --- ONE send path ---
// Outbound evidence (source OA + API_ACCEPTED vs DELIVERED) is written by
// _shared/line-send.ts at the same choke point as the actual API call, so no
// handler below needs its own logging copy.

function serviceClient(): any | null {
  const supabaseUrl = Deno.env.get("SUPABASE_URL")
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
  if (!supabaseUrl || !supabaseServiceKey) return null
  return createClient(supabaseUrl, supabaseServiceKey)
}

async function resolveReplyContext(replyToken: string): Promise<{
  userId: string | null
  externalAccountId: string | null
}> {
  const supabase = serviceClient()
  if (!supabase) return { userId: null, externalAccountId: null }
  const { data } = await supabase
    .from("line_events")
    .select("line_user_id, channel_destination, extracted")
    .eq("reply_token", replyToken)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  return {
    userId: data?.line_user_id ?? null,
    externalAccountId:
      data?.channel_destination ??
      (data?.extracted?.channel_destination as string | undefined) ??
      null,
  }
}

// Customer Auto-Reply Policy (owner mission 2026-10-10, "RESTORE LINE WEBHOOK,
// CONNECT AND AUTO-RESPONSE"): the previous HARD-CODED owner-only gate
// (isOwnerLineUserId, live 2026-07-31, FCR-016) is replaced by the system's
// CENTRAL policy row — public.app_configs 'line-auto-reply-policy':
//   'owner_only' -> legacy behaviour (owner recipient only)
//   'allow_all'  -> every LINE user may receive bot replies/pushes
// The security mechanism itself is NOT deleted: a missing/unreadable policy
// row fails closed to 'owner_only' (the old posture), OWNER_LINE_USER_ID is
// always allowed, the per-user human-takeover gate still blocks the bot
// engines before any send (handlers/text.ts), and signature verification at
// the webhook edge is untouched. Written migration-first
// (supabase/migrations/20261010000001_line_auto_reply_policy.sql).
type AutoReplyPolicy = "owner_only" | "allow_all"
let policyCache: { value: AutoReplyPolicy; at: number } | null = null

async function loadAutoReplyPolicy(): Promise<AutoReplyPolicy> {
  if (policyCache && Date.now() - policyCache.at < 10_000) return policyCache.value
  let value: AutoReplyPolicy = "owner_only"
  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")
    const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")
    if (supabaseUrl && serviceKey) {
      const db = createClient(supabaseUrl, serviceKey)
      const { data } = await db
        .from("app_configs")
        .select("data")
        .eq("title", "line-auto-reply-policy")
        .maybeSingle()
      if (data?.data === "allow_all") value = "allow_all"
    }
  } catch {
    // fail-closed: policy unreadable -> owner_only (never open by accident)
  }
  policyCache = { value, at: Date.now() }
  return value
}

/**
 * The single recipient gate every reply/push/loading funnels through.
 *
 * It now checks THREE things before any provider call:
 *   1. the existing auto-reply policy (owner_only / allow_all, fail-closed),
 *   2. the contact lifecycle state for THIS OA (BLOCKED => suspended),
 *   3. the OA itself (must exist in connect_external_accounts).
 * The permission answer comes from public.channel_send_permission, the same
 * authority the Node senders use — not a second rule implemented here.
 */
async function canSendTo(
  userId: string | null,
  externalAccountId?: string | null,
): Promise<boolean> {
  if (!userId) return false // never send to an unknown recipient

  const ownerId = Deno.env.get("OWNER_LINE_USER_ID")
  const policyAllowsOwner = Boolean(ownerId && userId === ownerId)
  if (!policyAllowsOwner && (await loadAutoReplyPolicy()) !== "allow_all") {
    return false
  }

  const supabase = serviceClient()
  if (!supabase) return false

  const { permission } = await getLineSendPermission(supabase, {
    externalAccountId: externalAccountId ?? null,
    contactUserId: userId,
  })

  if (!permission.allowed) {
    console.log(
      `[LINE send BLOCKED — ${permission.reason}] contact=${userId} oa=${externalAccountId ?? "unresolved"} status=${permission.contactStatus}`,
    )
    return false
  }
  return true
}

async function replyMessages(replyToken: string, messages: object[]) {
  const ctx = await resolveReplyContext(replyToken)
  if (!(await canSendTo(ctx.userId, ctx.externalAccountId))) {
    console.log(`[LINE Reply BLOCKED] would have sent to ${ctx.userId}:`, JSON.stringify(messages))
    return
  }

  const supabase = serviceClient()
  if (!supabase) {
    console.log(`[LINE Reply Mock]`, JSON.stringify(messages))
    return
  }

  const result = await sendLineReply(supabase, {
    replyToken,
    messages,
    contactUserId: ctx.userId,
    externalAccountId: ctx.externalAccountId,
    source: "line-webhook-v2",
  })

  if (!result.ok) {
    console.error("LINE reply failed:", result.error)
    await logErrorToDb(`LINE reply failed: ${result.error}`)
  }
}

// Owner-reported bug (2026-07-26): "ทำไมไม่มีเห็นแจ้งเตือนว่าอ่านแล้วหรือยัง
// ไม่ได้อ่าน...คนใช้งานอีกฝั่งไม่รู้เลยว่ากูรอคำตอบจากใครวะ" — real silence
// while a message sits in the local-AI queue (up to ~20-30s) feels dead.
// LINE's real "loading animation" API shows a genuine "..." typing-style
// indicator in the chat for a bounded, real number of seconds — not a fake
// promise, an actual visual cue the platform provides for exactly this.
async function showLoadingAnimation(userId: string, seconds: number, externalAccountId?: string | null) {
  if (!(await canSendTo(userId, externalAccountId))) return // policy or lifecycle denies this OA
  const supabase = serviceClient()
  if (!supabase) return
  const account = await resolveLineAccountForSend(supabase, {
    externalAccountId: externalAccountId ?? null,
    contactUserId: userId,
  })
  if (!account) return
  const { data } = await supabase.rpc("connect_external_account_credentials", {
    p_provider: "line",
    p_external_account_id: account.externalAccountId,
  })
  const credential = data as {
    credential_resolved?: boolean
    credential?: { channel_access_token?: string }
  } | null

  let lineAccessToken: string | null = null

  if (credential?.credential_resolved === true) {
    lineAccessToken = credential.credential?.channel_access_token ?? null
  }

  if (!lineAccessToken) {
    lineAccessToken = await getLineChannelAccessToken()
  }
  if (!lineAccessToken) return
  // LINE requires a multiple of 5, clamped 5-60.
  const clamped = Math.min(60, Math.max(5, Math.round(seconds / 5) * 5))
  const res = await fetch('https://api.line.me/v2/bot/chat/loading/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${lineAccessToken}` },
    body: JSON.stringify({ chatId: userId, loadingSeconds: clamped }),
  })
  if (!res.ok) {
    console.error('LINE loading animation failed:', await res.text())
  }
}

async function pushMessages(to: string, messages: object[], externalAccountId?: string | null) {
  if (!(await canSendTo(to, externalAccountId))) {
    console.log(`[LINE Push BLOCKED] would have sent to ${to}:`, JSON.stringify(messages))
    return
  }

  const supabase = serviceClient()
  if (!supabase) {
    console.log(`[LINE Push Mock]`, JSON.stringify(messages))
    return
  }

  const result = await sendLinePush(supabase, {
    to,
    messages,
    externalAccountId: externalAccountId ?? null,
    contactUserId: to,
    source: "line-webhook-v2",
  })

  if (!result.ok) {
    console.error("LINE push failed:", result.error)
    await logErrorToDb(`LINE push failed: ${result.error}`)
  }
}

/**
 * STRICTLY PRIVATE: replyToLine.
 * Dispatches raw messages directly to the LINE Messaging API.
 */
async function replyToLine(replyToken: string, text: string) {
  await replyMessages(replyToken, [{ type: 'text', text }])
}

/**
 * STRICTLY PRIVATE: pushToLine.
 * Dispatches raw messages directly to the LINE Messaging API via push endpoint.
 */
async function pushToLine(to: string, text: string, externalAccountId?: string | null) {
  await pushMessages(to, [{ type: 'text', text }], externalAccountId)
}

// Removed 2026-07-26 (owner: "เก็บงานให้เรียบร้อยให้หมดก่อนซีซั่นนี้",
// following the architecture audit's finding of dead hardcoded-pricing
// paths still live in the file). Per Rule 104 (Nothing Is Wasted), the
// knowledge is recorded here before deletion, not just silently dropped:
//
// - `sendLineNotify()` (LINE Notify API), `askGeminiAgent()` (Gemini LLM
//   call, GEMINI_API_KEY), `ResponsePayload` type, `pushFacebookMessage()`,
//   `pushTikTokMessage()`, and `ResponseGateway.dispatchResponse()` (the
//   PRELIMINARY_PRICING/BOQ_DRAFT cases that called `sanitizePricing()`
//   with its hardcoded fallbacks `materialBasePrice ?? 120`,
//   `targetDistance ?? 15`, `markupPercent ?? 25`) were confirmed via
//   `grep -rn "dispatchResponse"` to have ZERO real call sites anywhere in
//   this repo — an earlier-generation pricing/response pipeline, fully
//   superseded by `engines/quote-price.ts` (real DB-driven pricing,
//   deployed 2026-07-25/26) and the `ResponseGateway.replyText/replyFlex/
//   pushMessage/pushFlex` methods still below, which the live code paths
//   actually use.
// - Facebook/TikTok/Gemini/LINE-Notify integrations were never wired to
//   any real trigger — no admin route, webhook handler, or cron job ever
//   called them. If a real Facebook/TikTok channel or Gemini-based
//   response step is wanted later, it should be built fresh against the
//   current architecture (ai_tasks queue + local Ollama, or a real cloud
//   key), not resurrected from this dead code — the old design assumed a
//   synchronous cloud-LLM call inside the webhook request, which this
//   repo confirmed doesn't hold (no ANTHROPIC_API_KEY, and by extension no
//   reason to assume GEMINI_API_KEY was ever really configured either).
// - The old sanitizer layer under `middleware/` (`sanitizePricing`,
//   `RawPricingData`) no longer exists anywhere in this repo — corrected
//   2026-11-09 after it was found that an earlier version of this header
//   claimed the file was "left in place", which was not true. Its pricing
//   role was superseded by `engines/quote-price.ts`; see
//   docs/PRICING_DOMAIN.md §6 before adding any second pricing layer.

export class ResponseGateway {
  static async pushMessage(to: string, text: string, externalAccountId?: string | null) {
    await pushToLine(to, text, externalAccountId);
  }

  // --- LINE Native Template methods ---

  static async replyText(replyToken: string, text: string) {
    await replyMessages(replyToken, [{ type: 'text', text }])
  }

  static async replyFlex(replyToken: string, altText: string, contents: object) {
    await replyMessages(replyToken, [{ type: 'flex', altText, contents }])
  }

  static async replyWithQuickReply(replyToken: string, text: string, items: object[]) {
    await replyMessages(replyToken, [{
      type: 'text',
      text,
      quickReply: { items },
    }])
  }

  static async pushFlex(to: string, altText: string, contents: object, externalAccountId?: string | null) {
    await pushMessages(to, [{ type: 'flex', altText, contents }], externalAccountId)
  }

  static async pushWithQuickReply(to: string, text: string, items: object[], externalAccountId?: string | null) {
    await pushMessages(to, [{
      type: 'text',
      text,
      quickReply: { items },
    }], externalAccountId)
  }

  static async showLoading(userId: string, seconds: number, externalAccountId?: string | null) {
    await showLoadingAnimation(userId, seconds, externalAccountId)
  }
}
