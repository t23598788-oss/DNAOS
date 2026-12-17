import { NextResponse } from "next/server"
import { runWithDataScope } from "@/core/authority/data-scope-context"
import { ownerBridgeDataScope } from "@/engines/authority/session-scope"
import { NO_DATA_SCOPE, resolveDataScope, type DataScope } from "@/core/authority/data-scope"
import { resolveExternalIdentity } from "@/engines/connect/identity"
import { loadOrganizationMembership } from "@/engines/authority/load"
import { supabaseAdmin } from "@/services/supabase/queries"
import { runCognitivePipeline } from "@/cognitive/pipeline"

type PipelineResult = Awaited<ReturnType<typeof runCognitivePipeline>>

/**
 * Edge-function bridge for the OpenClaw + Pinto mobile channel. Supabase Edge
 * Functions (Deno) cannot import the Node cognitive pipeline directly, so the
 * `openclaw-webhook` edge function calls this narrowly-scoped server route
 * with a shared secret instead — same bridge pattern as
 * app/api/internal/line/document-artifact.
 *
 * This does not bypass Rule 72 (no unconfirmed writes): runCognitivePipeline
 * only proposes/plans here; real mutations still require the user's next
 * message to be an explicit "execute_pending" intent (ส่งเลย/ทำเลย), exactly
 * like the LINE channel today.
 *
 * Scope (fail-closed): the sender must be sent as body.userId and resolve
 * through the canonical connect identity. Platform ONLY when the resolved
 * identity proves the sender is the owner account bound to this channel;
 * a resolved company identity gets its company-bound account scope;
 * missing/unresolved sender gets NO_DATA_SCOPE (tenant reads denied).
 * The current webhook caller sends userId only as contactContext, so until
 * it sends body.userId this bridge fails closed for it — by design.
 */
export async function POST(req: Request) {
  const secret = process.env.OPENCLAW_INTERNAL_SECRET
  if (!secret || req.headers.get("x-openclaw-internal-secret") !== secret) {
    return NextResponse.json({ error: "ไม่ได้รับอนุญาต" }, { status: 401 })
  }

  const body = (await req.json().catch(() => null)) as { userCommand?: string; contactContext?: string | null; userId?: string } | null
  if (!body?.userCommand) {
    return NextResponse.json({ error: "ไม่มี userCommand" }, { status: 400 })
  }
  const userCommand = body.userCommand
  const contactContext = body.contactContext ?? null

  try {
    // Secret alone is NOT identity evidence: resolve the sender against the
    // canonical connect identity first (channel-scoped memory key below
    // never uses the shared __default__ bucket).
    const senderId = body.userId?.trim() ? body.userId.trim() : null
    const memoryKey = `channel:openclaw:${senderId ?? "shared"}`;
    const scope = senderId ? await resolveSenderScope(senderId) : NO_DATA_SCOPE
    const result = await runWithDataScope(scope, () =>
      runCognitivePipeline(userCommand, contactContext, memoryKey),
    )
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
    return "เปิดข้อมูลในแดชบอร์ดให้แล้วครับ — ดูรายละเอียดที่หน้าจอ DNA OS"
  }
  return String("text" in result ? result.text : "รับคำสั่งแล้วครับ")
}

/**
 * Resolve the verified data scope for one OpenClaw sender. Mirrors the LINE
 * bridge rule: platform only with channel-owner proof (owner role identity
 * bound to a connect_external_accounts row owned by the same account that
 * owns the sender's company); resolved company -> company-bound account
 * scope; unresolved -> NO_DATA_SCOPE. The secret is never identity proof.
 */
async function resolveSenderScope(senderId: string): Promise<DataScope> {
  const db = supabaseAdmin()
  const identity = await resolveExternalIdentity(db, { provider: "openclaw", externalSubjectId: senderId }).catch(() => null)
  const companyId = identity?.companyId ?? null
  let ownerUserId: string | null = null
  if (companyId) {
    const { data: company } = await db.from("companies").select("owner_user_id").eq("id", companyId).maybeSingle()
    ownerUserId = (company?.owner_user_id as string | null) ?? null
  }
  if (ownerUserId && identity?.role === "owner") {
    const { data: acct } = await db
      .from("connect_external_accounts")
      .select("external_account_id")
      .eq("provider", "openclaw")
      .eq("owner_user_id", ownerUserId)
      .limit(1)
      .maybeSingle()
    if (acct) return ownerBridgeDataScope()
  }
  if (!ownerUserId) return NO_DATA_SCOPE
  const membership = await loadOrganizationMembership(ownerUserId).catch(() => ({ organizations: [] as string[], error: "LOOKUP_FAILED" }))
  if (membership.error) return NO_DATA_SCOPE
  return resolveDataScope({ profileId: ownerUserId, role: identity?.role ?? null, organizationIds: membership.organizations, reason: "BRIDGE_OPENCLAW_IDENTITY" })
}
