import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER, ANY_AUTHENTICATED } from "@/core/auth/session"
import { getDebtTrackingById, updateDebtTracking, deleteDebtTracking, getFirstInvoiceForPartner } from "@/services/supabase/queries"
import { prepareDebtTrackingCalculation } from "@/engines/debt/tracking"
import { supabaseAdmin } from "@/services/supabase/queries"
import { denyUnscoped, isOwnerVisible, notFound, resolveAdminReadScope } from "@/app/api/admin/_lib/read-scope"

type Params = { params: Promise<{ id: string }> }

export async function GET(_req: NextRequest, { params }: Params) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const { id } = await params

  // Organization scope (WAVE 2): the debt record belongs to a company; an
  // out-of-scope id reads as non-existent, and its events/invoices are not read.
  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  try {
    const tracking = await getDebtTrackingById(id)
    if (!isOwnerVisible(ctx, tracking.partner_id)) return notFound()
    const firstInvoice = await getFirstInvoiceForPartner(tracking.partner_id, tracking.customer_name)
    const { data: events, error: eventsError } = await supabaseAdmin().from("debt_events")
      .select("event_type, occurred_at, amount")
      .eq("customer_company_id", tracking.partner_id)
      .in("event_type", ["collection_paused", "collection_resumed", "manual_adjustment", "manual_interest_adjustment", "debt_closed"])
    if (eventsError) throw new Error(eventsError.message)
    const calculationTimestamp = new Date().toISOString()
    const prepared = prepareDebtTrackingCalculation({
      snapshot: {
        total_outstanding: tracking.principal_amount,
        fee_rate: tracking.fee_rate,
        debt_start_at: tracking.interest_start_at,
        created_at: tracking.created_at,
        freeze_from: tracking.freeze_from,
        freeze_until: tracking.freeze_until,
        last_refreshed_at: tracking.last_refreshed_at,
      },
      events: events ?? [],
      asOfDate: calculationTimestamp,
    })
    return NextResponse.json({ debtTracking: { ...tracking, collectionStatus: prepared.collectionStatus, summary: prepared.summary, calculatedAt: prepared.calculatedAt, firstInvoice } })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "ไม่พบข้อมูล" }, { status: 404 })
  }
}

// FREEZE — Owner decision ⑤a-B (2026-09-24): legacy PATCH = configuration fields
// เท่านั้น (company re-point + interest start date). ห้ามเขียนยอดหนี้ตรง ๆ ผ่าน
// legacy path — LEGACY_DEBT_PATCH_DIRECT_MONEY_OVERWRITE = 0 พิสูจน์โดย
// scripts/debt-patch-freeze-test.ts (negative control: monetary key มาใน body →
// 422 REJECT — contract = fail-closed, ไม่ใช่ ignore และไม่ใช่ silent overwrite).
// ยอดหนี้เปลี่ยนผ่าน canonical events (/events route → engines/canonical/debt-write)
// เท่านั้น — ไม่มี semantics ใหม่, ไม่ขยาย debt-write contract, ไม่แตะ B-05
// (executeDebtCreate ยังเป็น separate round ตาม tests เดิม). CREATE/DELETE = DEFERRED_DEBT_MODEL_DECISION.
const FROZEN_MONETARY_KEYS = ["principalAmount", "principal_amount", "total_outstanding", "overdue_amount"]

export async function PATCH(req: NextRequest, { params }: Params) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const { id } = await params
  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied
  try {
    const existing = await getDebtTrackingById(id)
    if (!isOwnerVisible(ctx, existing.partner_id)) return notFound()
  } catch {
    return notFound()
  }

  const body = await req.json()
  if (FROZEN_MONETARY_KEYS.some((key) => key in body)) {
    return NextResponse.json(
      {
        error: "ยังแก้ยอดหนี้ผ่าน PATCH ไม่ได้แล้ว (FREEZE) — ยอดหนี้เปลี่ยนผ่าน canonical events (ปุ่มปรับยอด/ปิดหนี้) เท่านั้น",
        code: "DEBT_PATCH_MONETARY_FROZEN",
      },
      { status: 422 },
    )
  }
  try {
    const updated = await updateDebtTracking(id, {
      partner_id: body.partnerId,
      customer_name: body.customerName,
      fee_rate: body.feeRate != null ? Number(body.feeRate) : undefined,
      interest_start_at: body.interestStartAt,
    })
    return NextResponse.json({ debtTracking: updated })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "บันทึกไม่สำเร็จ" }, { status: 500 })
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  const { id } = await params
  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied
  try {
    const existing = await getDebtTrackingById(id)
    if (!isOwnerVisible(ctx, existing.partner_id)) return notFound()
  } catch {
    return notFound()
  }
  try {
    await deleteDebtTracking(id)
    return NextResponse.json({ ok: true })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "ลบไม่สำเร็จ" }, { status: 500 })
  }
}
