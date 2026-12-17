/**
 * DELETE /api/admin/api-tokens/[id]  — revoke a token (owner only)
 */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session"
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible } from "@/app/api/admin/_lib/read-scope"
import { revokeApiToken } from "@/services/supabase/api-tokens"
import { supabaseAdmin } from "@/services/supabase/queries"

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  const { id } = await params

  // Query target token to get owner user_email and verify ownership
  const tokenRecord = await supabaseAdmin().from("api_tokens")
    .select("user_email")
    .eq("id", id)
    .single()
  if (tokenRecord.error) {
    return NextResponse.json({ error: tokenRecord.error.message }, { status: 500 })
  }
  const ownerEmail = tokenRecord.data?.user_email

  if (!ownerEmail) {
    return NextResponse.json({ error: "Token not found" }, { status: 404 })
  }

  // Query owner's profile to get profile.id for org membership lookup
  const { data: profile, error: profileError } = await supabaseAdmin()
    .from("profiles")
    .select("id")
    .ilike("email", ownerEmail)
    .maybeSingle()
  if (profileError || !profile?.id) {
    return NextResponse.json({ error: "Profile not found for token owner" }, { status: 500 })
  }

  // Query owner's organization memberships (organization_id maps to companies.id in DB)
  const { data: orgMemberships, error: orgError } = await supabaseAdmin()
    .from("org_members")
    .select("organization_id")
    .eq("user_id", profile.id)
  if (orgError) {
    return NextResponse.json({ error: orgError.message }, { status: 500 })
  }

  // Resolve owner's companies: companies where organization_id in owner's orgs OR owner_user_id = owner
  // Mirrors scopedCompanyIds in services/supabase/queries.ts lines 56-63
  const ownerOrgIds: string[] = orgMemberships?.map((m: any) => String(m.organization_id)).filter(Boolean) ?? []
  let companyQuery = supabaseAdmin().from("companies").select("id")
  if (ownerOrgIds.length > 0) {
    companyQuery = companyQuery.or(`organization_id.in.(${ownerOrgIds.join(",")}),owner_user_id.eq.${profile.id}`)
  } else {
    companyQuery = companyQuery.eq("owner_user_id", profile.id)
  }
  const { data: ownerCompanies, error: companiesError } = await companyQuery
  if (companiesError) {
    return NextResponse.json({ error: companiesError.message }, { status: 500 })
  }
  const ownerCompanyIds: string[] = (ownerCompanies ?? []).map((c: any) => String(c.id))

  // companyIds===null only for explicit OWNER bridge; otherwise owner
  // overlap or the token owner themself (canonical profile) must match.
  const visibleCheck = ctx.companyIds === null || profile.id === resolveActorProfileId(auth) || ownerCompanyIds.some((cid) => isOwnerVisible(ctx, cid))

  // If admin cannot see any of the owner's organizations, deny access with 403
  if (!visibleCheck) {
    return NextResponse.json(
      { error: "ไม่มีสิทธิ์เข้าถึงข้อมูลบริษัทนี้ — อาจเป็นผู้ดูแลระบบแต่บริษัทไม่ได้รับสิทธิ์จองเป็นองค์กร" },
      { status: 403 }
    )
  }

  // Proceed with revocation if scope check and tenant check both passed
  await revokeApiToken(id, auth.email)
  return NextResponse.json({ ok: true })
}
