import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { ingestBusinessCompany } from "@/engines/business-intelligence/ingestion"
import { errorResponse, isRecord, okResponse, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

const ALLOWED_KEYS = new Set(["registration_number", "source_code"])

export async function POST(request: NextRequest) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse("INVALID_JSON", 400)
  }
  if (!isRecord(body)) return errorResponse("INVALID_JSON", 400)
  const unsupported = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key))
  if (unsupported.length > 0) return errorResponse(`UNSUPPORTED_FIELDS:${unsupported.join(",")}`, 400)
  if (typeof body.registration_number !== "string" || body.registration_number.trim() === "") {
    return errorResponse("REGISTRATION_NUMBER_REQUIRED", 400)
  }
  if (body.source_code !== undefined && typeof body.source_code !== "string") {
    return errorResponse("INVALID_SOURCE_CODE", 400)
  }

  const result = await ingestBusinessCompany({
    db: supabaseAdmin(),
    sourceCode: typeof body.source_code === "string" ? body.source_code : "OPEN_DBD",
    registrationNumber: body.registration_number,
    ownerUserId: auth.id,
  })

  if (!result.ok) {
    return errorResponse(result.error, result.status, {
      source_code: result.source_code,
      ...(result.http_status !== undefined ? { http_status: result.http_status } : {}),
      ...(result.url ? { url: result.url } : {}),
      ...(result.fetched_at ? { fetched_at: result.fetched_at } : {}),
      ...(result.missing_env ? { missing_env: result.missing_env } : {}),
      ...(result.retry_after_seconds ? { retry_after_seconds: result.retry_after_seconds } : {}),
    })
  }

  return okResponse({
    source_code: result.source_code,
    http_status: result.http_status,
    url: result.url,
    fetched_at: result.fetched_at,
    duplicate: result.duplicate,
    observation_id: result.observation_id,
    verification_status: result.verification_status,
    conflict_reasons: result.conflict_reasons,
    changes: result.changes,
    entity: result.entity,
  })
}
