/** Company legal identity — read-only official-source helpers. */

export const OPERATION_TYPES = [
  "MANUFACTURER",
  "WAREHOUSE_OWNER",
  "RESELLER",
  "SERVICE_PROVIDER",
  "LOGISTICS_PROVIDER",
  "OTHER",
] as const

export type OperationType = (typeof OPERATION_TYPES)[number]

export const REGISTRY_PROVIDER = "DBD_BDEX" as const
export const REGISTRY_PROVIDER_ENV = {
  url: "DBD_BDEX_API_BASE_URL",
  key: "DBD_BDEX_API_KEY",
} as const

const ALLOWED_PROVIDERS = new Set(["DBD_BDEX", "AUTHORIZED_PROVIDER"])

export interface CompanyRow {
  id: string
  type?: string | null
  name: string | null
  tax_id: string | null
  address: string | null
  phone?: string | null
  email?: string | null
  bank_name?: string | null
  bank_account_no?: string | null
  organization_id?: string | null
}

export interface BusinessProfileRow {
  id?: string
  company_id?: string | null
  company_name?: string | null
  business_type?: string | null
  verified_status?: boolean | null
  channel_origin?: string | null
  entity_type?: string | null
  operation_type?: string | null
  commercial_registration_no?: string | null
  legal_status?: string | null
  legal_verified_at?: string | null
  legal_verified_by?: string | null
  registry_source_reference?: string | null
  registry_snapshot?: Record<string, unknown> | null
  registry_verified_at?: string | null
}

export type CompanyLegalVerificationStatus =
  | "VERIFIED"
  | "PENDING"
  | "DOCUMENTS_SUBMITTED"
  | "REJECTED"
  | "SUSPENDED"
  | "ACTIVE"
  | "UNVERIFIED"

export interface CompanyLegalIdentity {
  company_id: string
  company_name: string | null
  entity_type: string | null
  registration_number: string | null
  tax_id: string | null
  registered_address: string | null
  registration_status: "REGISTERED" | "UNVERIFIED"
  verification_status: CompanyLegalVerificationStatus
  verified_at: string | null
  source_reference: string | null
  snapshot: Record<string, unknown> | null
  person_identity_verified: boolean
  linking_authority_verified: boolean
  /** true only when an official registry snapshot proves the identity */
  is_read_only: boolean
  legacy_unverified: boolean
}

export interface RegistryProviderStatus {
  provider: typeof REGISTRY_PROVIDER
  configured: boolean
  missing_env: string[]
  integration_status: "NOT_CONFIGURED" | "ADAPTER_NOT_APPROVED"
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function nonEmpty(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0
}

function snapshotCompany(snapshot: Record<string, unknown> | null): Record<string, unknown> {
  return snapshot && isRecord(snapshot.company) ? snapshot.company : {}
}

function snapshotEvidence(snapshot: Record<string, unknown> | null, key: string): {
  verified: boolean
  evidence_ref: string | null
} {
  if (!snapshot || !isRecord(snapshot[key])) return { verified: false, evidence_ref: null }
  const entry = snapshot[key] as Record<string, unknown>
  return {
    verified: entry.verified === true,
    evidence_ref: nonEmpty(entry.evidence_ref) ? entry.evidence_ref.trim() : null,
  }
}

/** True only when a stored row actually contains official-source evidence. */
export function hasOfficialEvidence(profile: BusinessProfileRow | null): boolean {
  if (!profile) return false
  if (profile.legal_status !== "VERIFIED") return false
  if (!nonEmpty(profile.registry_source_reference)) return false
  if (!nonEmpty(profile.registry_verified_at)) return false
  if (!isRecord(profile.registry_snapshot)) return false
  const person = snapshotEvidence(profile.registry_snapshot, "person_identity")
  const authority = snapshotEvidence(profile.registry_snapshot, "linking_authority")
  return Boolean(person.verified && person.evidence_ref && authority.verified && authority.evidence_ref)
}

/**
 * Registered-company scope shared by Page, GET, PATCH and the RPC migration.
 * A company belongs to this scope only when it has the explicit REGISTERED
 * type or a profile with complete official evidence (person identity +
 * linking authority). Registration numbers, DBD data, bare registry columns,
 * ownership and HUMAN_CONFIRMED are not sufficient on their own.
 */
export function isRegisteredCompanyScope(
  company: Pick<CompanyRow, "type">,
  profiles: BusinessProfileRow[],
): boolean {
  return company.type === "REGISTERED" || profiles.some(hasOfficialEvidence)
}

/** Choose the official-evidence profile when a company has several profiles. */
export function isCompanyClaimScope(
  company: Pick<CompanyRow, "type">,
  profiles: BusinessProfileRow[],
): boolean {
  return isRegisteredCompanyScope(company, profiles)
    || (company.type === "CORE" && profiles.length === 1)
}

export function pickCompanyProfile(profiles: BusinessProfileRow[]): BusinessProfileRow | null {
  return profiles.find(hasOfficialEvidence) ?? profiles[0] ?? null
}

/** Group all profiles per company so every classification point checks every row. */
export function groupProfilesByCompany(profiles: BusinessProfileRow[]): Map<string, BusinessProfileRow[]> {
  const grouped = new Map<string, BusinessProfileRow[]>()
  for (const profile of profiles) {
    if (typeof profile.company_id !== "string") continue
    const rows = grouped.get(profile.company_id) ?? []
    rows.push(profile)
    grouped.set(profile.company_id, rows)
  }
  return grouped
}

export function deriveCompanyLegalIdentity(
  company: CompanyRow,
  profile: BusinessProfileRow | null,
  allProfiles?: BusinessProfileRow[],
): CompanyLegalIdentity {
  const companyProfiles = allProfiles ?? (profile ? [profile] : [])
  const officialProfile = companyProfiles.find(hasOfficialEvidence) ?? (hasOfficialEvidence(profile) ? profile : null)
  const effectiveProfile = officialProfile ?? profile
  const official = Boolean(officialProfile)
  const snapshot = official ? officialProfile!.registry_snapshot! : null
  const officialCompany = snapshotCompany(snapshot)
  const person = snapshotEvidence(snapshot, "person_identity")
  const authority = snapshotEvidence(snapshot, "linking_authority")

  let verificationStatus: CompanyLegalVerificationStatus = "UNVERIFIED"
  if (official) {
    verificationStatus = "VERIFIED"
  } else if (
    nonEmpty(effectiveProfile?.registry_source_reference) &&
    (effectiveProfile?.legal_status === "PENDING" ||
      effectiveProfile?.legal_status === "DOCUMENTS_SUBMITTED" ||
      effectiveProfile?.legal_status === "REJECTED" ||
      effectiveProfile?.legal_status === "SUSPENDED")
  ) {
    verificationStatus = effectiveProfile.legal_status
  }

  return {
    company_id: company.id,
    company_name: nonEmpty(officialCompany.name)
      ? officialCompany.name.trim()
      : (company.name ?? effectiveProfile?.company_name ?? null),
    entity_type: nonEmpty(officialCompany.entity_type)
      ? officialCompany.entity_type.trim()
      : (effectiveProfile?.entity_type ?? null),
    registration_number: nonEmpty(officialCompany.registration_number)
      ? officialCompany.registration_number.trim()
      : (effectiveProfile?.commercial_registration_no ?? null),
    tax_id: nonEmpty(officialCompany.tax_id)
      ? officialCompany.tax_id.trim()
      : (company.tax_id ?? null),
    registered_address: nonEmpty(officialCompany.registered_address)
      ? officialCompany.registered_address.trim()
      : (company.address ?? null),
    registration_status: isRegisteredCompanyScope(company, companyProfiles) ? "REGISTERED" : "UNVERIFIED",
    verification_status: verificationStatus,
    verified_at: official ? officialProfile!.registry_verified_at! : null,
    source_reference: official ? officialProfile!.registry_source_reference! : null,
    snapshot,
    person_identity_verified: person.verified,
    linking_authority_verified: authority.verified,
    is_read_only: official,
    legacy_unverified: Boolean(effectiveProfile) && !official,
  }
}

export function getRegistryProviderStatus(): RegistryProviderStatus {
  const missing = [REGISTRY_PROVIDER_ENV.url, REGISTRY_PROVIDER_ENV.key].filter(
    (key) => !nonEmpty(process.env[key]),
  )
  return {
    provider: REGISTRY_PROVIDER,
    configured: missing.length === 0,
    missing_env: missing,
    integration_status: missing.length === 0 ? "ADAPTER_NOT_APPROVED" : "NOT_CONFIGURED",
  }
}

export interface RegistryEvidence {
  provider: string
  source_reference: string
  verified_at: string
  snapshot: {
    provider: string
    source_reference: string
    verified_at: string
    company: {
      name: string
      registration_number: string
      entity_type: "JURISTIC" | "INDIVIDUAL"
      tax_id?: string | null
      registered_address?: string | null
    }
    person_identity: { verified: true; evidence_ref: string; method?: string }
    linking_authority: { verified: true; evidence_ref: string; role?: string }
  }
}

export type RegistryEvidenceCheck =
  | { ok: true; evidence: RegistryEvidence }
  | { ok: false; reasons: string[]; status: 422 }

/** Validates that an official registry response proves BOTH person identity and linking authority. */
export function validateRegistryEvidence(input: unknown): RegistryEvidenceCheck {
  const reasons: string[] = []
  if (!isRecord(input)) return { ok: false, reasons: ["EVIDENCE_NOT_OBJECT"], status: 422 }
  const provider = nonEmpty(input.provider) ? input.provider.trim() : ""
  if (!ALLOWED_PROVIDERS.has(provider)) reasons.push("PROVIDER_NOT_ALLOWED")
  const sourceRef = nonEmpty(input.source_reference) ? input.source_reference.trim() : ""
  if (!sourceRef) reasons.push("SOURCE_REFERENCE_REQUIRED")
  const verifiedAt = nonEmpty(input.verified_at) ? input.verified_at.trim() : ""
  if (!verifiedAt || Number.isNaN(Date.parse(verifiedAt))) reasons.push("VERIFIED_AT_INVALID")
  if (!isRecord(input.snapshot)) {
    reasons.push("SNAPSHOT_REQUIRED")
    return { ok: false, reasons, status: 422 }
  }
  const snapshot = input.snapshot
  if (!nonEmpty(snapshot.provider) || snapshot.provider.trim() !== provider) reasons.push("SNAPSHOT_PROVIDER_MISMATCH")
  if (!nonEmpty(snapshot.source_reference) || snapshot.source_reference.trim() !== sourceRef) reasons.push("SNAPSHOT_SOURCE_MISMATCH")
  if (!nonEmpty(snapshot.verified_at) || snapshot.verified_at.trim() !== verifiedAt) reasons.push("SNAPSHOT_VERIFIED_AT_MISMATCH")
  const company = isRecord(snapshot.company) ? snapshot.company : null
  if (!company) reasons.push("SNAPSHOT_COMPANY_REQUIRED")
  else {
    if (!nonEmpty(company.name)) reasons.push("COMPANY_NAME_REQUIRED")
    if (!nonEmpty(company.registration_number)) reasons.push("REGISTRATION_NUMBER_REQUIRED")
    if (company.entity_type !== "JURISTIC" && company.entity_type !== "INDIVIDUAL") reasons.push("ENTITY_TYPE_INVALID")
  }
  const person = isRecord(snapshot.person_identity) ? snapshot.person_identity : null
  if (!person || person.verified !== true || !nonEmpty(person.evidence_ref)) {
    reasons.push("PERSON_IDENTITY_EVIDENCE_REQUIRED")
  }
  const authority = isRecord(snapshot.linking_authority) ? snapshot.linking_authority : null
  if (!authority || authority.verified !== true || !nonEmpty(authority.evidence_ref)) {
    reasons.push("LINKING_AUTHORITY_EVIDENCE_REQUIRED")
  }
  if (reasons.length > 0) return { ok: false, reasons, status: 422 }
  return { ok: true, evidence: input as unknown as RegistryEvidence }
}

export type OfficialRegistryRequestResult =
  | { ok: true; evidence: RegistryEvidence }
  | { ok: false; status: number; error: string; missing_env?: string[] }

/**
 * Official registry access boundary.
 *
 * There is no approved DBD/BDEX credential or API contract in this repository
 * yet. This function never fabricates a response and never calls an invented
 * government endpoint: without configured credentials it reports NOT_CONFIGURED,
 * and with credentials it still reports ADAPTER_NOT_APPROVED until the official
 * integration contract is approved and implemented.
 */
export async function requestOfficialRegistryVerification(_input: {
  companyId: string
  userId: string
}): Promise<OfficialRegistryRequestResult> {
  const status = getRegistryProviderStatus()
  if (!status.configured) {
    return {
      ok: false,
      status: 503,
      error: "REGISTRY_PROVIDER_NOT_CONFIGURED",
      missing_env: status.missing_env,
    }
  }
  return {
    ok: false,
    status: 503,
    error: "REGISTRY_PROVIDER_ADAPTER_NOT_APPROVED",
  }
}
