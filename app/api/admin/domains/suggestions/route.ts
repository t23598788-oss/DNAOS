// SYSTEM_ADMIN_SCOPE (2026-12 scope hardening): central/system data under
// registry ADMIN_TIER only. No tenant business rows are read here, so no
// tenant company filter applies; super_admin system tier must never be
// used as a business-data scope on other routes. Writes carry canonical
// actor via resolveActorProfileId where audit_logs.actor_user_id is written.
import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER } from "@/core/auth/session"
import { suggestDomains } from "@/engines/domains/hostinger"

// Read-only.
export async function GET(req: NextRequest) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const keyword = req.nextUrl.searchParams.get("keyword")
  if (!keyword) return NextResponse.json({ error: "ต้องระบุ keyword" }, { status: 400 })
  const limit = Number(req.nextUrl.searchParams.get("limit") ?? "10")

  const r = await suggestDomains(keyword, limit)
  if (!("ok" in r) || !r.ok) return NextResponse.json(r, { status: "stage" in r ? 503 : 502 })
  return NextResponse.json(r)
}
