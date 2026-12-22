import { supabaseAdmin } from "@/services/supabase/queries"
import { listBusinessDataSources } from "@/engines/business-intelligence/queries"
import { getSourceEnvReadiness } from "@/engines/business-intelligence/sourceRegistry"
import { errorResponse, okResponse, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

export async function GET() {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  try {
    const sources = await listBusinessDataSources(supabaseAdmin())
    return okResponse({
      sources: sources.map((source: Record<string, unknown>) => ({
        ...source,
        live_readiness: getSourceEnvReadiness(String(source.source_code)),
      })),
    })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "SOURCE_LIST_FAILED", 503)
  }
}
