/**
 * POST /api/admin/notifications/send — send a real LINE push message to a LINE userId.
 *
 * Same LINE Messaging API call as the already-deployed
 * supabase/functions/line-webhook-v2/engines/response.ts (pushMessages) — this route
 * exists because that Edge Function is triggered by inbound LINE webhooks, and there
 * was no path for the admin UI to trigger an outbound push directly. Reuses the same
 * real endpoint and the same canonical credential path (the "line" connector through
 * the connector lifecycle Run gate), not a second notification system.
 *
 * Requires human confirmation at the UI level (see app/admin/notifications/page.tsx —
 * explicit "ส่ง" button, no auto-send) — matches the registry's own
 * capability_actions.communication.send_message.requires_confirmation: true.
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session"
import { denyUnscoped, resolveAdminReadScope } from "@/app/api/admin/_lib/read-scope"
import { supabaseAdmin } from "@/services/supabase/queries"
import { sendLineMessage } from "@/registry/communication"
import { normalizeSendResult } from "@/app/api/admin/ide/_lib/businessFailureBridge"

async function logNotification(action: "sent" | "failed", detail: { to: string; note?: string; actorUserId?: string | null; companyId?: string | null }) {
  const { error } = await supabaseAdmin().from("audit_logs").insert({
    entity_type: "notification",
    entity_id: detail.to,
    action,
    field: "line_push",
    old_value: null,
    new_value: detail.note ?? null,
    actor_user_id: detail.actorUserId ?? null,
    company_id: detail.companyId ?? null,
  })
  if (error) console.error("[notifications] audit log failed:", error.message)
}

export async function POST(req: NextRequest) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const body = await req.json().catch(() => null)
  const to = typeof body?.to === "string" ? body.to.trim() : ""
  const message = typeof body?.message === "string" ? body.message.trim() : ""

  if (!to || !message) {
    return NextResponse.json({ error: "ต้องระบุ to (LINE userId) และ message" }, { status: 400 })
  }

  const ctx = await resolveAdminReadScope(auth)
  const deniedNotif = denyUnscoped(ctx)
  if (deniedNotif) return deniedNotif
  const actorUserId = resolveActorProfileId(auth)
  // Recipient gate: scoped caller may only push to a LINE user linked to an
  // in-scope company (company_line_links / line_profiles.company_id).
  let recipientCompanyId: string | null = null
  if (ctx.companyIds !== null) {
    const [{ data: link }, { data: prof }] = await Promise.all([
      supabaseAdmin().from("company_line_links").select("company_id").eq("line_user_id", to).maybeSingle(),
      supabaseAdmin().from("line_profiles").select("company_id").eq("line_user_id", to).maybeSingle(),
    ])
    recipientCompanyId = (link as any)?.company_id ?? (prof as any)?.company_id ?? null
    if (!recipientCompanyId || !ctx.companyIds.has(String(recipientCompanyId))) {
      return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึงส่วนนี้" }, { status: 403 })
    }
  }

  const res = await sendLineMessage(supabaseAdmin(), to, [{ type: "text", text: message }])

  // Business → Infrastructure failure bridge (owner, 2026-09-19): delivery
  // failures are infrastructure-owned; Business receives ONLY the normalized
  // result — never raw provider error text.
  const normalized = await normalizeSendResult(res, {
    providerSlug: "line",
    businessAction: "line.send_notification",
    ownerId: resolveActorProfileId(auth) ?? auth.id,
    actor: auth.email,
    source: "/api/admin/notifications/send",
  })
  if (!normalized.ok) {
    await logNotification("failed", { to, note: `normalized:${normalized.failureClass ?? "UNKNOWN"}`, actorUserId, companyId: recipientCompanyId })
    return NextResponse.json(normalized, { status: 503 })
  }

  await logNotification("sent", { to, note: message.slice(0, 200), actorUserId, companyId: recipientCompanyId })
  return NextResponse.json({ ok: true })
}
