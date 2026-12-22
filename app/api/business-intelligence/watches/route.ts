import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { createBusinessWatch, listBusinessWatches } from "@/engines/business-intelligence/queries"
import { normalizeRegistrationNumber } from "@/engines/business-intelligence/normalize"
import { errorResponse, isRecord, okResponse, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

const ALLOWED_KEYS = new Set([
  "name", "registration_number", "filters", "alert_on_change", "enabled", "company_id", "organization_id",
])

export async function GET() {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  try {
    const watches = await listBusinessWatches(supabaseAdmin(), auth.id)
    return okResponse({ watches })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "WATCH_LIST_FAILED", 503)
  }
}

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

  const name = typeof body.name === "string" ? body.name.trim() : ""
  if (!name || name.length > 160) return errorResponse("WATCH_NAME_REQUIRED", 400)
  let registrationNumber: string | null = null
  if (body.registration_number !== undefined && body.registration_number !== null) {
    registrationNumber = normalizeRegistrationNumber(body.registration_number)
    if (!registrationNumber) return errorResponse("INVALID_REGISTRATION_NUMBER", 400)
  }
  if (body.filters !== undefined && !isRecord(body.filters)) return errorResponse("INVALID_FILTERS", 400)
  if (body.alert_on_change !== undefined && typeof body.alert_on_change !== "boolean") {
    return errorResponse("INVALID_ALERT_ON_CHANGE", 400)
  }
  if (body.enabled !== undefined && typeof body.enabled !== "boolean") return errorResponse("INVALID_ENABLED", 400)

  const db = supabaseAdmin()
  let organizationId: string | null = null
  if (body.company_id !== undefined && body.company_id !== null) {
    if (typeof body.company_id !== "string" || !body.company_id.trim()) return errorResponse("INVALID_COMPANY_ID", 400)
    const { data: company, error } = await db
      .from("companies")
      .select("id, organization_id")
      .eq("id", body.company_id)
      .eq("owner_user_id", auth.id)
      .maybeSingle()
    if (error) return errorResponse("COMPANY_LOOKUP_FAILED", 503)
    if (!company) return errorResponse("COMPANY_NOT_IN_SCOPE", 403)
    organizationId = company.organization_id ?? null
  }

  try {
    const watch = await createBusinessWatch(db, {
      owner_user_id: auth.id,
      organization_id: organizationId,
      company_id: typeof body.company_id === "string" ? body.company_id : null,
      name,
      registration_number: registrationNumber,
      filters: isRecord(body.filters) ? body.filters : {},
      alert_on_change: body.alert_on_change === true,
      enabled: body.enabled !== false,
    })
    return okResponse({ watch }, 201)
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "WATCH_CREATE_FAILED", 503)
  }
}
