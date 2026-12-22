import { NextResponse } from "next/server"
import { runWithDataScope } from "@/core/authority/data-scope-context"
import { ownerBridgeDataScope } from "@/engines/authority/session-scope"
import { NO_DATA_SCOPE, resolveDataScope, type DataScope } from "@/core/authority/data-scope"
import { resolveExternalIdentity } from "@/engines/connect/identity"
import { loadOrganizationMembership } from "@/engines/authority/load"
import { runCognitivePipeline } from "@/cognitive/pipeline"
import { supabaseAdmin } from "@/services/supabase/queries"

type PipelineResult = Awaited<ReturnType<typeof runCognitivePipeline>>

/**
 * Edge-function bridge for the owner's own LINE chat acting as a remote
 * control for the admin dashboard (owner, 2026-07-31: "กูสั่งจาก LINE
 * โน้ตบุ๊กนี้ขยับตามได้เลยแหละ"). Supabase Edge Functions (Deno) cannot
 * import the Node cognitive pipeline directly, so
 * supabase/functions/line-webhook-v2/handlers/text.ts calls this
 * narrowly-scoped, secret-gated server route instead — same bridge pattern
 * as app/api/internal/openclaw/command and app/api/internal/line/document-artifact.
 *
 * Unlike the openclaw bridge, this one also writes a row to live_commands
 * so any admin dashboard tab already open (subscribed via Supabase
 * Realtime) can navigate/react live, not just get a LINE reply back.
 *
 * This does not bypass Rule 72 (no unconfirmed writes): runCognitivePipeline
 * only proposes/plans here; real mutations still require the owner's next
 * message to be an explicit "execute_pending" intent (ส่งเลย/ทำเลย), exactly
 * like every other channel.
 *
 * Scope (fail-closed): the sender must resolve through the canonical
 * connect identity first. Platform is granted ONLY when the resolved
 * identity proves the sender is the owner account bound to this channel;
 * a resolved company identity gets its company-bound account scope;
 * anything unresolved gets NO_DATA_SCOPE (tenant reads denied).
 */
export async function POST(req: Request) {
  const secret = process.env.LINE_COMMAND_INTERNAL_SECRET
  if (!secret || req.headers.get("x-line-command-internal-secret") !== secret) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 })
  }

  const body = (await req.json().catch(() => null)) as { lineUserId?: string; commandText?: string } | null
  if (!body?.lineUserId || !body?.commandText) {
    return NextResponse.json({ error: "ไม่มี lineUserId หรือ commandText" }, { status: 400 })
  }
  // Narrowed locals are captured for the scope callback (TS loses narrowing
  // inside a closure).
  const lineUserId = body.lineUserId
  const commandText = body.commandText

  try {
    // sessionKey = lineUserId (owner, 2026-07-31 fix): keeps the LINE
    // command session isolated from every other caller of the pipeline
    // (admin dashboard tabs, other customers) instead of sharing the old
    // process-wide singleton. resolveSenderScope() below proves the sender
    // against the canonical identity tables before any scope is granted —
    // the shared secret alone is NOT identity evidence.
    const scope = await resolveSenderScope(lineUserId)
    const result = await runWithDataScope(scope, () =>
      runCognitivePipeline(commandText, null, lineUserId, null, {
        ownerId: `line-owner:${lineUserId}`,
        sessionId: `line:${lineUserId}`,
      }),
    );
    const navigateUrl = "navigate_url" in result ? result.navigate_url ?? null : null
    const workspace = "workspace" in result ? result.workspace ?? null : null

    await supabaseAdmin().from("live_commands").insert({
      line_user_id: body.lineUserId,
      command_text: body.commandText,
      reply_text: toReplyText(result),
      navigate_url: navigateUrl,
      workspace,
    })

    return NextResponse.json({ ok: true, reply: toReplyText(result) })
  } catch {
    return NextResponse.json(
      { ok: false, reply: "ขออภัยครับ ระบบประมวลผลคำสั่งไม่สำเร็จตอนนี้ ลองใหม่อีกครั้งครับ" },
      { status: 200 },
    )
  }
}

function toReplyText(result: PipelineResult): string {
  if ("command" in result && result.command === "CLEAR_SCREEN") {
    return "ล้างหน้าจอให้แล้วครับ"
  }
  if (result.type === "workspace" && "workspace" in result) {
    return "เปิดข้อมูลในแดชบอร์ดให้แล้วครับ — ถ้ามีหน้าจอ DNA OS เปิดอยู่จะขยับตามให้เองครับ"
  }
  return String("text" in result ? result.text : "รับคำสั่งแล้วครับ")
}

/**
 * Resolve the verified data scope for one LINE sender.
 *   identity with company -> that company's owner_user_id (fallback:
 *     connect_external_accounts.owner_user_id by exact external account id
 *     match) -> resolveDataScope (org membership or account)
 *   identity proven to be the channel's own owner account -> platform
 *     (OWNER_INTERNAL_BRIDGE only, via ownerBridgeDataScope)
 *   anything else -> NO_DATA_SCOPE. A secret alone never grants platform.
 * Platform requires proof the sender IS the account that owns this
 * channel — merely having some owner_user_id on an account row is not proof.
 */
async function resolveSenderScope(lineUserId: string): Promise<DataScope> {
  const db = supabaseAdmin()
  const identity = await resolveExternalIdentity(db, { provider: "line", externalSubjectId: lineUserId }).catch(() => null)
  const companyId = identity?.companyId ?? null

  // Channel-owner proof: the sender's own identity row is bound to a
  // connect_external_accounts row (provider "line", exact external id) whose
  // owner_user_id is a real account, AND that same account owns the
  // sender's company (companies.owner_user_id) — or the identity itself
  // carries the owner role. Both must line up; either alone is not proof.
  let ownerUserId: string | null = null
  if (companyId) {
    const { data: company } = await db.from("companies").select("owner_user_id").eq("id", companyId).maybeSingle()
    ownerUserId = (company?.owner_user_id as string | null) ?? null
  }
  if (ownerUserId) {
    const { data: acct } = await db
      .from("connect_external_accounts")
      .select("external_account_id")
      .eq("provider", "line")
      .eq("owner_user_id", ownerUserId)
      .limit(1)
      .maybeSingle()
    const isChannelOwner = Boolean(acct) && identity?.role === "owner"
    if (isChannelOwner) return ownerBridgeDataScope()
  }
  if (!ownerUserId) return NO_DATA_SCOPE
  const membership = await loadOrganizationMembership(ownerUserId).catch(() => ({ organizations: [] as string[], error: "LOOKUP_FAILED" }))
  if (membership.error) return NO_DATA_SCOPE
  return resolveDataScope({ profileId: ownerUserId, role: identity?.role ?? null, organizationIds: membership.organizations, reason: "BRIDGE_LINE_IDENTITY" })
}
