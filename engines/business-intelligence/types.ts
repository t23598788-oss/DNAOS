/** Shared types for the Business Data Intelligence domain. */

export type SourceAccessClass =
  | "PUBLIC_OPEN"
  | "REGISTERED_API"
  | "CONTRACT_REQUIRED"
  | "LICENSED_COMMERCIAL"

export type SourceStatus = "VERIFIED" | "PARTIAL" | "BLOCKED"
export type VerificationStatus = "UNVERIFIED" | "VERIFIED" | "CONFLICT"

export interface SourceDataset {
  dataset_key: string
  title: string
  format: string
  resource_url: string | null
  resource_id?: string | null
  access_method: string
  update_frequency?: string | null
  status: string
  fields: string[]
  notes?: string
}

export interface SourceRegistryEntry {
  source_code: string
  name: string
  organization: string
  access_url: string
  access_class: SourceAccessClass
  auth_requirement: string
  license_code: string
  license_summary: string
  redistribution_allowed: boolean
  commercial_use_allowed: boolean
  cost_summary: string
  status: SourceStatus
  capabilities: Record<string, boolean>
  limitations: string[]
  datasets: SourceDataset[]
  terms_evidence: Array<Record<string, unknown>>
  verified_at: string | null
  last_checked_at: string | null
}

export interface FinancialFactInput {
  fiscal_year: number
  period_type: "ANNUAL" | "QUARTERLY" | "INTERIM"
  period_start?: string | null
  period_end?: string | null
  statement_type: "INCOME_STATEMENT" | "BALANCE_SHEET" | "CASH_FLOW" | "RATIO"
  metric_code: string
  value: number
  unit: string
  published_at?: string | null
}

export interface NormalizedCompanySnapshot {
  source_code: string
  source_reference: string
  registration_number: string
  name_th: string
  name_en: string | null
  entity_type: "JURISTIC" | "INDIVIDUAL"
  entity_type_text: string | null
  registration_status_code: string
  registration_status_text: string
  registered_address: string | null
  province_code: string | null
  province_name: string | null
  district_code: string | null
  district_name: string | null
  subdistrict_code: string | null
  subdistrict_name: string | null
  objective_code: string | null
  objective_th: string | null
  objective_en: string | null
  objectives: Array<{
    code: string | null
    text_th: string | null
    text_en: string | null
  }>
  registered_capital: number | null
  paid_up_capital: number | null
  registration_date: string | null
  branch_name: string | null
  security_symbol: string | null
  financials: FinancialFactInput[]
  person_identity_verified: boolean
  linking_authority_verified: boolean
  raw_schema_version: string
}

export interface FetchedObservation {
  source_code: string
  source_reference: string
  resource_url: string
  http_status: number
  fetched_at: string
  published_at: string | null
  content_type: string | null
  payload_hash: string
  raw_payload: Record<string, unknown>
  normalized: NormalizedCompanySnapshot
  verification_status: VerificationStatus
  conflict_reasons: string[]
  evidence_type: "LIVE_SOURCE" | "TEST_FIXTURE"
}

export interface BusinessDataChange {
  field_name: string
  old_value: unknown
  new_value: unknown
  severity: "LOW" | "MEDIUM" | "HIGH"
  change_type: string
}

export interface BusinessDataFilters {
  registration_number?: string
  name?: string
  province_code?: string
  business_type?: string
  status?: string
  capital_min?: number
  capital_max?: number
  revenue_min?: number
  revenue_max?: number
  net_profit_min?: number
  net_profit_max?: number
  registration_date_from?: string
  registration_date_to?: string
  fiscal_year?: number
  limit?: number
  offset?: number
}

export interface EntityRow {
  id: string
  registration_number: string
  security_symbol: string | null
  name_th: string | null
  name_en: string | null
  entity_type: string | null
  registration_status_code: string | null
  registration_status_text: string | null
  registered_address: string | null
  province_code: string | null
  province_name: string | null
  district_code: string | null
  district_name: string | null
  subdistrict_code: string | null
  subdistrict_name: string | null
  objective_code: string | null
  objective_th: string | null
  objective_en: string | null
  registered_capital: number | null
  paid_up_capital: number | null
  registration_date: string | null
  branch_name: string | null
  source_code: string
  source_reference: string
  latest_snapshot: Record<string, unknown>
  verification_status: VerificationStatus
  evidence_type: "LIVE_SOURCE" | "TEST_FIXTURE"
  latest_fetched_at: string
  first_seen_at?: string
  last_seen_at?: string
  last_changed_at?: string | null
}

export type AdapterResult =
  | { ok: true; observation: FetchedObservation }
  | {
      ok: false
      status: number
      error: string
      http_status?: number
      url?: string
      fetched_at?: string
      missing_env?: string[]
    }
