// SYSTEM_ADMIN_SCOPE (2026-12 scope hardening): central/system data under
// registry ADMIN_TIER only. No tenant business rows are read here, so no
// tenant company filter applies; super_admin system tier must never be
// used as a business-data scope on other routes. Writes carry canonical
// actor via resolveActorProfileId where audit_logs.actor_user_id is written.
import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER } from "@/core/auth/session"
import { previewDomainRegister, executeDomainRegister } from "@/gateway/domains"
import type { DomainRegistrationRequest } from "@/engines/domains/types"

// Real money, irreversible — Rule 72: preview then execute with a confirmed
// preview_token, never a single-call registration.
export async function POST(req: NextRequest) {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  const body = await req.json().catch(() => ({}))

  if (body.mode === "execute") {
    if (!body.preview_token) return NextResponse.json({ error: "ขาด preview_token" }, { status: 400 })
    const result = await executeDomainRegister(body.preview_token)
    return NextResponse.json(result, { status: result.ok ? 200 : 400 })
  }

  const req_: DomainRegistrationRequest = body
  if (!req_.domain || !req_.years || !req_.contact) {
    return NextResponse.json({ error: "ขาด domain, years หรือ contact" }, { status: 400 })
  }
  return NextResponse.json(previewDomainRegister(req_))
}
