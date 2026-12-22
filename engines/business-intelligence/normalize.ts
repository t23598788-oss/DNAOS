import { createHash } from "node:crypto"
import type { NormalizedCompanySnapshot } from "./types"

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function asText(value: unknown): string | null {
  if (typeof value !== "string") return null
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : null
}

function asObject(value: unknown): Record<string, unknown> | null {
  return isRecord(value) ? value : null
}

function asNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function parseYmd(value: unknown): string | null {
  const text = asText(value)
  if (!text || !/^\d{8}$/.test(text)) return null
  const iso = `${text.slice(0, 4)}-${text.slice(4, 6)}-${text.slice(6, 8)}`
  const parsed = Date.parse(`${iso}T00:00:00Z`)
  return Number.isNaN(parsed) ? null : iso
}

export function normalizeRegistrationNumber(input: unknown): string | null {
  if (typeof input !== "string") return null
  const digits = input.replace(/[\s-]/g, "")
  return /^[0-9]{13}$/.test(digits) ? digits : null
}

export function deriveRegistrationStatus(rawThai: string | null): string {
  const text = rawThai ?? ""
  if (text.includes("ยังดำเนินกิจการ")) return "ACTIVE"
  if (text.includes("เสร็จการชำระบัญชี")) return "DISSOLVED"
  if (text.includes("ชำระบัญชี")) return "LIQUIDATING"
  if (text.includes("เลิก")) return "DISSOLVED"
  if (text.includes("ควบ")) return "MERGED"
  return "UNKNOWN"
}

export class SourcePayloadError extends Error {
  readonly code: string
  readonly conflict: boolean

  constructor(code: string, message: string, conflict = false) {
    super(message)
    this.name = "SourcePayloadError"
    this.code = code
    this.conflict = conflict
  }
}

export function readOpenDbdAddressDetails(raw: unknown) {
  const data = asObject(raw)?.data
  const wrapped = Array.isArray(data) ? asObject(data[0]) : null
  const company = asObject(wrapped?.["cd:OrganizationJuristicPerson"])
  const wrapper = asObject(company?.["cd:OrganizationJuristicAddress"])
  const address = asObject(wrapper?.["cr:AddressType"])
  return {
    address_no: asText(address?.["cd:AddressNo"]),
    building: asText(address?.["cd:Building"]),
    room_no: asText(address?.["cd:RoomNo"]),
    floor: asText(address?.["cd:Floor"]),
    village: asText(address?.["cd:Village"]),
    moo: asText(address?.["cd:Moo"]),
    road: asText(address?.["cd:Road"]),
    soi: asText(address?.["cd:Soi"]),
    yaek: asText(address?.["cd:Yaek"]),
    trok: asText(address?.["cd:Trok"]),
  }
}

export function normalizeOpenDbdPayload(
  raw: unknown,
  options: { requestedRegistrationNumber: string; sourceReference: string },
): NormalizedCompanySnapshot {
  if (!isRecord(raw)) throw new SourcePayloadError("SOURCE_RESPONSE_NOT_OBJECT", "Open-DBD response is not a JSON object")
  const status = asObject(raw.status)
  const statusCode = asText(status?.code)
  if (statusCode !== "1000") {
    const description = asText(status?.description) ?? "unknown"
    if (statusCode === "1004" || /no data/i.test(description)) {
      throw new SourcePayloadError("BUSINESS_NOT_FOUND", `Open-DBD has no data for ${options.requestedRegistrationNumber}`)
    }
    throw new SourcePayloadError("SOURCE_RESPONSE_NOT_SUCCESS", `Open-DBD status ${statusCode ?? "missing"}: ${description}`)
  }
  const data = raw.data
  if (!Array.isArray(data) || data.length === 0) {
    throw new SourcePayloadError("SOURCE_RECORD_NOT_FOUND", "Open-DBD returned no juristic person record")
  }
  const wrapped = asObject(data[0])
  const company = asObject(wrapped?.["cd:OrganizationJuristicPerson"])
  if (!company) throw new SourcePayloadError("SOURCE_SCHEMA_UNEXPECTED", "Missing cd:OrganizationJuristicPerson")

  const registrationNumber = asText(company["cd:OrganizationJuristicID"])
  if (!registrationNumber) throw new SourcePayloadError("REGISTRATION_NUMBER_MISSING", "Open-DBD response has no registration number")
  if (registrationNumber !== options.requestedRegistrationNumber) {
    throw new SourcePayloadError(
      "REGISTRATION_NUMBER_MISMATCH",
      `Requested ${options.requestedRegistrationNumber} but source returned ${registrationNumber}`,
      true,
    )
  }

  const nameTh = asText(company["cd:OrganizationJuristicNameTH"])
  if (!nameTh) throw new SourcePayloadError("COMPANY_NAME_MISSING", "Open-DBD response has no Thai company name")

  const rawObjectiveContainer = asObject(company["cd:OrganizationJuristicObjective"])
  const rawObjective = rawObjectiveContainer?.["td:JuristicObjective"]
  const objectiveList = Array.isArray(rawObjective) ? rawObjective : rawObjective ? [rawObjective] : []
  const objectives = objectiveList.map((item) => {
    const entry = asObject(item)
    return {
      code: asText(entry?.["td:JuristicObjectiveCode"]),
      text_th: asText(entry?.["td:JuristicObjectiveTextTH"]),
      text_en: asText(entry?.["td:JuristicObjectiveTextEN"]),
    }
  })
  const firstObjective = objectives[0] ?? { code: null, text_th: null, text_en: null }

  const addressWrapper = asObject(company["cd:OrganizationJuristicAddress"])
  const address = asObject(addressWrapper?.["cr:AddressType"])
  const addressLine = asText(address?.["cd:Address"])
  const subdistrict = asObject(address?.["cd:CitySubDivision"])
  const district = asObject(address?.["cd:City"])
  const province = asObject(address?.["cd:CountrySubDivision"])
  const subdistrictName = asText(subdistrict?.["cr:CitySubDivisionTextTH"])
  const districtName = asText(district?.["cr:CityTextTH"])
  const provinceName = asText(province?.["cr:CountrySubDivisionTextTH"])
  const fullAddress = [addressLine, subdistrictName, districtName, provinceName].filter(Boolean).join(" ") || null

  const entityTypeText = asText(company["cd:OrganizationJuristicType"])
  const statusText = asText(company["cd:OrganizationJuristicStatus"]) ?? "UNKNOWN"

  return {
    source_code: "OPEN_DBD",
    source_reference: options.sourceReference,
    registration_number: registrationNumber,
    name_th: nameTh,
    name_en: asText(company["cd:OrganizationJuristicNameEN"]),
    entity_type: entityTypeText?.includes("บุคคลธรรมดา") ? "INDIVIDUAL" : "JURISTIC",
    entity_type_text: entityTypeText,
    registration_status_code: deriveRegistrationStatus(statusText),
    registration_status_text: statusText,
    registered_address: fullAddress,
    province_code: asText(province?.["cr:CountrySubDivisionCode"]),
    province_name: provinceName,
    district_code: asText(district?.["cr:CityCode"]),
    district_name: districtName,
    subdistrict_code: asText(subdistrict?.["cr:CitySubDivisionCode"]),
    subdistrict_name: subdistrictName,
    objective_code: firstObjective.code,
    objective_th: firstObjective.text_th,
    objective_en: firstObjective.text_en,
    objectives,
    registered_capital: asNumber(company["cd:OrganizationJuristicRegisterCapital"]),
    paid_up_capital: asNumber(company["cd:OrganizationJuristicPaidUpCapital"]),
    registration_date: parseYmd(company["cd:OrganizationJuristicRegisterDate"]),
    branch_name: asText(company["cd:OrganizationJuristicBranchName"]),
    security_symbol: null,
    financials: [],
    person_identity_verified: false,
    linking_authority_verified: false,
    raw_schema_version: "OPEN_DBD_V1",
  }
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value)
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(",")}]`
  const record = value as Record<string, unknown>
  const keys = Object.keys(record).sort()
  return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(record[key])}`).join(",")}}`
}

export function hashPayload(raw: unknown): string {
  return createHash("sha256").update(stableStringify(raw)).digest("hex")
}
