import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { deleteBusinessWatch, updateBusinessWatch, type WatchInput } from "@/engines/business-intelligence/queries"
import { normalizeRegistrationNumber } from "@/engines/business-intelligence/normalize"
import { errorResponse, isRecord, okResponse, requireVerifiedAccount } from "../../_lib/routeAuth"

export const dynamic = "force-dynamic"

type Params = { params: Promise<{ id: string }> }
const ALLOWED_KEYS = new Set([
  "name", "registration_number", "filters", "alert_on_change", "enabled", "company_id", "organization_id",
])

export async function PATCH(request: NextRequest, { params }: Params) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  const { id } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse("INVALID_JSON", 400)
  }
  if (!isRecord(body)) return errorResponse("INVALID_JSON", 400)
  const unsupported = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key))
  if (unsupported.length > 0) return errorResponse(`UNSUPPORTED_FIELDS:${unsupported.join(",")}`, 400)

  const patch: Partial<Omit<WatchInput, "owner_user_id">> = {}
  if (body.name !== undefined) {
    if (typeof body.name !== "string" || !body.name.trim()) return errorResponse("INVALID_NAME", 400)
    patch.name = body.name.trim().slice(0, 160)
  }
  if (body.registration_number !== undefined) {
    if (body.registration_number === null) patch.registration_number = null
    else {
      const reg = normalizeRegistrationNumber(body.registration_number)
      if (!reg) return errorResponse("INVALID_REGISTRATION_NUMBER", 400)
      patch.registration_number = reg
    }
  }
  if (body.filters !== undefined) {
    if (!isRecord(body.filters)) return errorResponse("INVALID_FILTERS", 400)
    patch.filters = body.filters
  }
  if (body.alert_on_change !== undefined) {
    if (typeof body.alert_on_change !== "boolean") return errorResponse("INVALID_ALERT_ON_CHANGE", 400)
    patch.alert_on_change = body.alert_on_change
  }
  if (body.enabled !== undefined) {
    if (typeof body.enabled !== "boolean") return errorResponse("INVALID_ENABLED", 400)
    patch.enabled = body.enabled
  }
  if (body.company_id !== undefined) {
    if (body.company_id === null) patch.company_id = null
    else if (typeof body.company_id === "string" && body.company_id.trim()) {
      const { data: company, error } = await supabaseAdmin()
        .from("companies")
        .select("id")
        .eq("id", body.company_id)
        .eq("owner_user_id", auth.id)
        .maybeSingle()
      if (error) return errorResponse("COMPANY_LOOKUP_FAILED", 503)
      if (!company) return errorResponse("COMPANY_NOT_IN_SCOPE", 403)
      patch.company_id = body.company_id
    } else return errorResponse("INVALID_COMPANY_ID", 400)
  }

  try {
    const result = await updateBusinessWatch(supabaseAdmin(), auth.id, id, patch)
    if (!result.ok) return errorResponse(result.error, result.error === "WATCH_NOT_FOUND" ? 404 : 400)
    return okResponse({ watch: result.watch })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "WATCH_UPDATE_FAILED", 503)
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  const { id } = await params
  try {
    const deleted = await deleteBusinessWatch(supabaseAdmin(), auth.id, id)
    if (!deleted) return errorResponse("WATCH_NOT_FOUND", 404)
    return okResponse({ deleted: true, id })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "WATCH_DELETE_FAILED", 503)
  }
}
