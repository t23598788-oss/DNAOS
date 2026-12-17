import { NextRequest } from "next/server"
import { supabaseAdmin } from "@/services/supabase/queries"
import { linkBusinessCompany, listBusinessCompanyLinks } from "@/engines/business-intelligence/queries"
import { normalizeRegistrationNumber } from "@/engines/business-intelligence/normalize"
import { errorResponse, isRecord, okResponse, requireVerifiedAccount } from "../_lib/routeAuth"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  const companyId = request.nextUrl.searchParams.get("company_id") ?? undefined
  try {
    const links = await listBusinessCompanyLinks(supabaseAdmin(), auth.id, companyId)
    return okResponse({ links })
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "COMPANY_LINK_LIST_FAILED", 503)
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
  const unsupported = Object.keys(body).filter((key) => !["company_id", "registration_number"].includes(key))
  if (unsupported.length > 0) return errorResponse(`UNSUPPORTED_FIELDS:${unsupported.join(",")}`, 400)
  const companyId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (!companyId) return errorResponse("COMPANY_ID_REQUIRED", 400)
  const registrationNumber = normalizeRegistrationNumber(body.registration_number)
  if (!registrationNumber) return errorResponse("INVALID_REGISTRATION_NUMBER", 400)

  try {
    const result = await linkBusinessCompany(supabaseAdmin(), {
      ownerUserId: auth.id,
      companyId,
      registrationNumber,
    })
    if (!result.ok) {
      const extra =
        result.error === "BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS"
          ? {
              registration_status_code: result.registration_status_code ?? null,
              registration_status_text: result.registration_status_text ?? null,
            }
          : {}
      return errorResponse(result.error, result.status, extra)
    }
    return okResponse({ link: result.link, entity: result.entity }, 201)
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "COMPANY_LINK_FAILED", 503)
  }
}
