import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { listBusinessEntities } from "@/engines/business-intelligence/queries"
import { errorResponse, okResponse, parseEntityFilters, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  try {
    const filters = parseEntityFilters(request.nextUrl.searchParams)
    const { items, limit, offset } = await listBusinessEntities(supabaseAdmin(), filters)
    return okResponse({ entities: items, count: items.length, limit, offset, filters })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "ENTITY_LIST_FAILED", 503)
  }
}
