import { NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible } from "@/app/api/admin/_lib/read-scope"
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session"
import { acknowledgePayment } from "@/gateway/payment-acknowledgement"

type Params = { params: Promise<{ id: string }> }

// Payment acknowledgement (BATCH 40) — manual/retry trigger for the
// post-confirm acknowledgement pipeline (select-or-create receipt doc +
// ledger summary + LINE push + delivery evidence). The confirm route runs the
// same helper automatically after a successful confirm; this endpoint exists
// so an ack can be issued or retried for an ALREADY confirmed receipt (e.g.
// the first real payment, or a send that failed at the provider).

export async function POST(_req: Request, { params }: Params) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  const { id } = await params

  // Tenant check: receipt's company must be visible (fail-closed for org admins)
  const { supabaseAdmin } = await import("@/services/supabase/queries")
  const { data: receiptDoc } = await supabaseAdmin()
    .from("receipt_documents")
    .select("customer_company_id")
    .eq("id", id)
    .maybeSingle()
  if (receiptDoc?.customer_company_id && !isOwnerVisible(ctx, receiptDoc.customer_company_id)) {
    return NextResponse.json({ error: "ไม่มีสิทธิ์ดำเนินการบริษัทนี้" }, { status: 403 })
  }

  const result = await acknowledgePayment({ receipt_document_id: id, actor: auth.email ?? auth.id, actor_user_id: resolveActorProfileId(auth)})

  if (result.ok) return NextResponse.json(result)
  const status =
    result.code === "RECEIPT_NOT_FOUND" ? 404
    : result.code === "RECEIPT_NOT_CONFIRMED" ? 409
    : result.code === "ACK_NO_LINE_RECIPIENT" || result.code === "ACK_NO_COMPANY" ? 400
    : result.code === "ACK_SEND_FAILED" ? 502
    : 500
  return NextResponse.json(result, { status })
}
