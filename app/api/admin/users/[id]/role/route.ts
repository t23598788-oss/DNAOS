/**
 * PATCH /api/admin/users/[id]/role — assign a role to a user (TASK-001)
 * super_admin only — see registry/permissions.json
 *
 * Identity Architecture (2026-07-14): granting super_admin is further
 * restricted to the Owner only (the super_admin profile with the earliest
 * created_at — same definition as GET /api/admin/users). Any other role
 * change (including granting admin/employee/partner/customer/ai_service, or
 * changing a non-owner super_admin's role) is unaffected — this only closes
 * the specific gap where any super_admin could previously mint another.
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { resolveActorProfileId, SUPER_ADMIN_ONLY, type AppRole } from "@/core/auth/session"
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible } from "@/app/api/admin/_lib/read-scope"
import { supabaseAdmin } from "@/services/supabase/queries"

const VALID_ROLES: AppRole[] = ["super_admin", "admin", "employee", "partner", "customer", "ai_service"]

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(SUPER_ADMIN_ONLY)
  if (auth instanceof NextResponse) return auth

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  const { id } = await params
  const body = await req.json().catch(() => ({}))
  const role = body.role as AppRole

  if (!VALID_ROLES.includes(role)) {
    return NextResponse.json({ error: `role ต้องเป็นหนึ่งใน: ${VALID_ROLES.join(", ")}` }, { status: 400 })
  }

  if (role === "super_admin") {
    const { data: earliestSuperAdmin, error: ownerError } = await supabaseAdmin()
      .from("profiles")
      .select("id")
      .eq("role", "super_admin")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle()

    if (ownerError) return NextResponse.json({ error: ownerError.message }, { status: 500 })

    if (earliestSuperAdmin && earliestSuperAdmin.id !== auth.id) {
      return NextResponse.json(
        { error: "เฉพาะ Owner (super_admin คนแรกสุดของระบบ) เท่านั้นที่ให้สิทธิ์ super_admin คนอื่นได้" },
        { status: 403 }
      )
    }
  }

  // --- Tenant isolation check START ---
  // Query target user's profile to get profile.id for org membership lookup
  const { data: targetProfile, error: targetProfileError } = await supabaseAdmin()
    .from("profiles")
    .select("id")
    .eq("id", id)
    .maybeSingle()
  if (targetProfileError || !targetProfile?.id) {
    return NextResponse.json({ error: "User not found" }, { status: 404 })
  }

  // Query target's organization memberships (organization_id maps to companies.id in DB)
  // See scopedCompanyIds in services/supabase/queries.ts line 56-59 where organization_id from org_members
  // is used in OR condition with companies.id
  const { data: targetOrgs, error: targetOrgError } = await supabaseAdmin()
    .from("org_members")
    .select("organization_id")
    .eq("user_id", targetProfile.id)
  if (targetOrgError) {
    return NextResponse.json({ error: targetOrgError.message }, { status: 500 })
  }

  // Resolve target's companies the same way scopedCompanyIds does (queries.ts:56-63)
  const targetOrgIds: string[] = targetOrgs?.map((m: any) => String(m.organization_id)).filter(Boolean) ?? []
  let companyQuery = supabaseAdmin().from("companies").select("id")
  if (targetOrgIds.length > 0) {
    companyQuery = companyQuery.or(`organization_id.in.(${targetOrgIds.join(",")}),owner_user_id.eq.${targetProfile.id}`)
  } else {
    companyQuery = companyQuery.eq("owner_user_id", targetProfile.id)
  }
  const { data: targetCompanies, error: companiesError } = await companyQuery
  if (companiesError) {
    return NextResponse.json({ error: companiesError.message }, { status: 500 })
  }
  const targetCompanyIds: string[] = (targetCompanies ?? []).map((c: any) => String(c.id))

  // System-admin role assignment (SUPER_ADMIN_ONLY above) is the authority;
  // tenant overlap is an additional scoping check, never replaced by it.
  // companyIds===null here occurs only for the explicit OWNER bridge.
  const visibleCheck = ctx.companyIds === null || id === resolveActorProfileId(auth) || targetCompanyIds.some((cid) => isOwnerVisible(ctx, cid))

  // If admin cannot see any of target's organizations, deny role assignment with 403
  if (!visibleCheck) {
    return NextResponse.json(
      { error: "ไม่มีสิทธิ์จัดสรรบทบาทสำหรับบริษัทนี้ — อาจเป็นผู้ดูแลระบบแต่บริษัทไม่ได้รับสิทธิ์จองเป็นองค์กร" },
      { status: 403 }
    )
  }
// --- Tenant isolation check END ---

  const { error } = await supabaseAdmin()
    .from("profiles")
    .update({ role, updated_at: new Date().toISOString() })
    .eq("id", id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  return NextResponse.json({ ok: true })
}
