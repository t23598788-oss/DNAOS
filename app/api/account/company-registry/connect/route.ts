/** Connect an owned company's legal identity to an official registry source. */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"
import {
  requestOfficialRegistryVerification,
  validateRegistryEvidence,
  type RegistryEvidence,
} from "@/app/api/account/_lib/companyLegalIdentity"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }
const ALLOWED_BODY_KEYS = new Set(["company_id", "consent"])

function errorResponse(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error, ...extra }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return errorResponse("IDENTITY_NOT_VERIFIED", 403)
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return errorResponse("INVALID_JSON", 400)
  }
  if (!isRecord(body)) return errorResponse("INVALID_JSON", 400)
  const unknownKeys = Object.keys(body).filter((key) => !ALLOWED_BODY_KEYS.has(key))
  if (unknownKeys.length > 0) return errorResponse(`UNSUPPORTED_FIELDS:${unknownKeys.join(",")}`, 400)
  const companyId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (!companyId) return errorResponse("COMPANY_ID_REQUIRED", 400)
  if (body.consent !== true) return errorResponse("CONSENT_REQUIRED", 400)

  const db = supabaseAdmin()
  const { data: company, error: companyError } = await db
    .from("companies")
    .select("id, name, tax_id, address, organization_id")
    .eq("id", companyId)
    .eq("owner_user_id", auth.id)
    .maybeSingle()
  if (companyError) return errorResponse("COMPANY_LOOKUP_FAILED", 503)
  if (!company) return errorResponse("COMPANY_NOT_IN_SCOPE", 403)

  const registry = await requestOfficialRegistryVerification({
    companyId,
    userId: auth.id,
  })
  if (!registry.ok) {
    return errorResponse(registry.error, registry.status, registry.missing_env ? { missing_env: registry.missing_env } : {})
  }

  const checked = validateRegistryEvidence(registry.evidence)
  if (!checked.ok) {
    return errorResponse("INSUFFICIENT_VERIFICATION_EVIDENCE", 422, { reasons: checked.reasons })
  }
  const evidence: RegistryEvidence = checked.evidence
  const official = evidence.snapshot.company

  const { data: existingProfile, error: profileReadError } = await db
    .from("business_profiles")
    .select("id")
    .eq("company_id", companyId)
    .maybeSingle()
  if (profileReadError) return errorResponse("BUSINESS_PROFILE_READ_FAILED", 503)

  const profilePayload = {
    company_name: official.name,
    entity_type: official.entity_type,
    commercial_registration_no: official.registration_number,
    verified_status: true,
    legal_status: "VERIFIED",
    legal_verified_at: evidence.verified_at,
    legal_verified_by: auth.id,
    registry_source_reference: evidence.source_reference,
    registry_snapshot: evidence.snapshot,
    registry_verified_at: evidence.verified_at,
  }

  if (existingProfile?.id) {
    const { data, error } = await db
      .from("business_profiles")
      .update(profilePayload)
      .eq("id", existingProfile.id)
      .eq("company_id", companyId)
      .select("id")
      .maybeSingle()
    if (error) return errorResponse("BUSINESS_PROFILE_WRITE_FAILED", 500)
    if (!data) return errorResponse("BUSINESS_PROFILE_WRITE_UNCONFIRMED", 500)
  } else {
    const { data, error } = await db
      .from("business_profiles")
      .insert({ company_id: companyId, ...profilePayload })
      .select("id")
      .maybeSingle()
    if (error) return errorResponse("BUSINESS_PROFILE_WRITE_FAILED", 500)
    if (!data) return errorResponse("BUSINESS_PROFILE_WRITE_UNCONFIRMED", 500)
  }

  const companyPatch: Record<string, unknown> = {
    name: official.name,
    updated_at: new Date().toISOString(),
  }
  if (typeof official.tax_id === "string" && official.tax_id.trim()) {
    companyPatch.tax_id = official.tax_id.trim()
  }
  if (typeof official.registered_address === "string" && official.registered_address.trim()) {
    companyPatch.address = official.registered_address.trim()
  }
  const { data: companyUpdated, error: companyWriteError } = await db
    .from("companies")
    .update(companyPatch)
    .eq("id", companyId)
    .eq("owner_user_id", auth.id)
    .select("id")
    .maybeSingle()
  if (companyWriteError) return errorResponse("COMPANY_WRITE_FAILED", 500)
  if (!companyUpdated) return errorResponse("COMPANY_NOT_IN_SCOPE", 403)

  return NextResponse.json({
    ok: true,
    verified: true,
    company_id: companyId,
    verification_status: "VERIFIED",
    source_reference: evidence.source_reference,
    verified_at: evidence.verified_at,
    snapshot: evidence.snapshot,
  }, { headers })
}
