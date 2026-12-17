import { findAccountMapPoint, registeredAddressQuery } from "@/app/account/settings/accountMap"
import { supabaseAdmin } from "@/services/supabase/queries"
import { fetchOpenDbdCompany } from "@/engines/business-intelligence/adapters/openDbd"
import { getBusinessEntityDetail } from "@/engines/business-intelligence/queries"
import { normalizeRegistrationNumber, readOpenDbdAddressDetails } from "@/engines/business-intelligence/normalize"
import { errorResponse, okResponse, requireVerifiedAccount } from "../../_lib/routeAuth"

export const dynamic = "force-dynamic"

type Params = { params: Promise<{ registrationNumber: string }> }

export async function GET(request: Request, { params }: Params) {
  const auth = await requireVerifiedAccount()
  if (!auth || auth instanceof Response) return auth
  const { registrationNumber: raw } = await params
  const registrationNumber = normalizeRegistrationNumber(raw)
  if (!registrationNumber) return errorResponse("INVALID_REGISTRATION_NUMBER", 400)
  try {
    if (new URL(request.url).searchParams.get("source") === "open-dbd") {
      const result = await fetchOpenDbdCompany(registrationNumber)
      if (!result.ok) {
        return result.status === 404
          ? errorResponse("BUSINESS_ENTITY_NOT_FOUND", 404)
          : errorResponse("DBD_LOOKUP_FAILED", result.status)
      }
      const { normalized, source_code, source_reference, fetched_at, verification_status, raw_payload } = result.observation
      const locationRequested = new URL(request.url).searchParams.get("include") === "location"
      const location = locationRequested && normalized.registered_address
        ? await findAccountMapPoint(registeredAddressQuery(normalized.registered_address), AbortSignal.timeout(7000)).catch(() => null)
        : null
      return okResponse({
        location,
        entity: {
          registration_number: normalized.registration_number,
          name_th: normalized.name_th,
          name_en: normalized.name_en,
          registered_address: normalized.registered_address,
          address_details: {
            ...readOpenDbdAddressDetails(raw_payload),
            subdistrict: normalized.subdistrict_name,
            district: normalized.district_name,
            province: normalized.province_name,
          },
          entity_type: normalized.entity_type,
          registration_status_code: normalized.registration_status_code,
          registration_status_text: normalized.registration_status_text === "UNKNOWN" ? null : normalized.registration_status_text,
          entity_type_text: normalized.entity_type_text,
          objective_code: normalized.objective_code,
          objective_th: normalized.objective_th,
          objectives: normalized.objectives,
          registered_capital: normalized.registered_capital,
          paid_up_capital: normalized.paid_up_capital,
          registration_date: normalized.registration_date,
          branch_name: normalized.branch_name,
          source_code,
          source_reference,
          latest_fetched_at: fetched_at,
          verification_status,
        },
      })
    }
    const detail = await getBusinessEntityDetail(supabaseAdmin(), registrationNumber)
    if (!detail) return errorResponse("BUSINESS_ENTITY_NOT_FOUND", 404)
    return okResponse(detail as unknown as Record<string, unknown>)
  } catch (error) {
    return errorResponse(error instanceof Error ? error.message : "ENTITY_DETAIL_FAILED", 503)
  }
}
