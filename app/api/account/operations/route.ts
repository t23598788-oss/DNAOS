/** Account Operations — operational business type (moved out of Account Settings). */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"
import { OPERATION_TYPES, type OperationType } from "@/app/api/account/_lib/companyLegalIdentity"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }
const ALLOWED_KEYS = new Set(["company_id", "operation_type"])

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

async function ownedCompany(userId: string, requestedId: string | null) {
  const db = supabaseAdmin()
  let query = db.from("companies").select("id, name").eq("owner_user_id", userId).order("id")
  if (requestedId) query = query.eq("id", requestedId)
  const { data, error } = await query.limit(1)
  if (error) return { db, company: null, error }
  return { db, company: data?.[0] ?? null, error: null }
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return fail("IDENTITY_NOT_VERIFIED", 403)
  }
  const requestedId = new URL(request.url).searchParams.get("company_id")?.trim() || null
  const { db, company, error } = await ownedCompany(auth.id, requestedId)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  if (!company) return fail("COMPANY_NOT_IN_SCOPE", 403)

  const { data: profile, error: profileError } = await db
    .from("business_profiles")
    .select("id, operation_type")
    .eq("company_id", company.id)
    .maybeSingle()
  if (profileError) return fail("BUSINESS_PROFILE_READ_FAILED", 503)

  return NextResponse.json({
    ok: true,
    company_id: company.id,
    operation_type: profile?.operation_type ?? null,
    options: OPERATION_TYPES,
  }, { headers })
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return fail("IDENTITY_NOT_VERIFIED", 403)
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return fail("INVALID_JSON", 400)
  }
  if (!isRecord(body)) return fail("INVALID_JSON", 400)
  const unknown = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key))
  if (unknown.length > 0) return fail(`UNSUPPORTED_FIELDS:${unknown.join(",")}`, 400)

  const operationType = typeof body.operation_type === "string" ? body.operation_type.trim() : ""
  if (!OPERATION_TYPES.includes(operationType as OperationType)) {
    return fail("INVALID_OPERATION_TYPE", 400)
  }
  const requestedId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (Object.hasOwn(body, "company_id") && !requestedId) return fail("INVALID_COMPANY_ID", 400)

  const { db, company, error } = await ownedCompany(auth.id, requestedId || null)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  if (!company) return fail("COMPANY_NOT_IN_SCOPE", 403)

  const { data: profile, error: profileReadError } = await db
    .from("business_profiles")
    .select("id")
    .eq("company_id", company.id)
    .maybeSingle()
  if (profileReadError) return fail("BUSINESS_PROFILE_READ_FAILED", 503)
  if (!profile?.id) return fail("BUSINESS_PROFILE_NOT_FOUND", 404)

  const { data, error: writeError } = await db
    .from("business_profiles")
    .update({ operation_type: operationType })
    .eq("id", profile.id)
    .eq("company_id", company.id)
    .select("id, operation_type")
    .maybeSingle()
  if (writeError) return fail("OPERATION_TYPE_WRITE_FAILED", 500)
  if (!data) return fail("OPERATION_TYPE_WRITE_UNCONFIRMED", 500)

  return NextResponse.json({
    ok: true,
    company_id: company.id,
    operation_type: data.operation_type,
  }, { headers })
}
