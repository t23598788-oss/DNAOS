import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { acknowledgeBusinessAlerts, listBusinessAlerts } from "@/engines/business-intelligence/queries"
import { errorResponse, isRecord, okResponse, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

export async function GET() {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  try {
    const alerts = await listBusinessAlerts(supabaseAdmin(), auth.id)
    return okResponse({ alerts })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "ALERT_LIST_FAILED", 503)
  }
}

export async function PATCH(request: NextRequest) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return errorResponse("INVALID_JSON", 400)
  }
  if (!isRecord(body) || !Array.isArray(body.change_ids) || body.change_ids.length === 0) {
    return errorResponse("CHANGE_IDS_REQUIRED", 400)
  }
  if (!body.change_ids.every((id) => typeof id === "string" && id.trim().length > 0)) {
    return errorResponse("INVALID_CHANGE_IDS", 400)
  }
  if (body.change_ids.length > 100) return errorResponse("TOO_MANY_CHANGE_IDS", 400)
  try {
    const result = await acknowledgeBusinessAlerts(
      supabaseAdmin(),
      auth.id,
      body.change_ids.map((id: string) => id.trim()),
    )
    return okResponse(result)
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "ALERT_ACK_FAILED", 503)
  }
}
