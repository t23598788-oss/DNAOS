import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER } from "@/core/auth/session"
import { supabaseAdmin as supabase, getDebtorPartners, getPartnersWithDocumentSummary } from "@/services/supabase/queries"
import { denyUnscoped, resolveAdminReadScope } from "@/app/api/admin/_lib/read-scope"

export async function GET(req: NextRequest) {
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth

  const debtorsOnly = req.nextUrl.searchParams.get("debtorsOnly") === "true"
  const withSummary = req.nextUrl.searchParams.get("withSummary") === "true"

  // Keep legacy financial summary routes restricted until
  // their account ownership filters have been verified.
  if (debtorsOnly || withSummary) {
    const adminAuth = await requireAuth(ADMIN_TIER)
    if (adminAuth instanceof NextResponse) return adminAuth

    const ctx = await resolveAdminReadScope(adminAuth)
    const denied = denyUnscoped(ctx)
    if (denied) return denied

    const partners = debtorsOnly
      ? await getDebtorPartners(ctx.scope)
      : await getPartnersWithDocumentSummary(ctx.scope)

    return NextResponse.json({ partners })
  }

  const query = supabase()
    .from("companies")
    .select("id, name, type, phone, address, tax_id, email")
    .eq("owner_user_id", auth.id)
    .order("name")

  const { data, error } = await query

  if (error) {
    console.error("[partners] list query failed:", error.message)
    return NextResponse.json({ partners: [] })
  }

  const partners = (data ?? []).map((c: any) => ({
    id: c.id,
    code: c.id?.slice(0, 8) ?? "",
    name: c.name ?? "",
    partner_type_label: c.type ?? "",
    phone: c.phone ?? "",
    address: c.address ?? "",
    tax_id: c.tax_id ?? "",
    contact_name: c.email ?? "",
  }))

  return NextResponse.json({ partners })
}
