/** Account settings route (Next.js route handler). */

import { isValidPhoneFormat } from "@/app/api/account/_lib/phoneFormat"
import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"
import { fetchOpenDbdCompany } from "@/engines/business-intelligence/adapters/openDbd"
import { LOOKUP_LIMIT_PER_MINUTE, recordUsage } from "@/engines/business-intelligence/ingestion"
import {
  deriveCompanyLegalIdentity,
  getRegistryProviderStatus,
  groupProfilesByCompany,
  hasOfficialEvidence,
  isCompanyClaimScope,
  pickCompanyProfile,
  type BusinessProfileRow,
  type CompanyLegalIdentity,
  type CompanyRow,
} from "@/app/api/account/_lib/companyLegalIdentity"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }

const TOP_LEVEL_FIELDS = new Set([
  "company_id", "display_name", "contactEmail", "contactPhone", "registerNew",
])
const STRING_FIELDS = ["display_name", "contactEmail", "contactPhone"] as const

// Company Legal Identity fields. Only writable as PENDING claims while the
// company has no official registry evidence; VERIFIED rows stay read-only.
const LEGAL_IDENTITY_FIELDS = new Set([
  "registeredName", "taxId", "registeredAddress", "businessType", "registrationNumber",
])
const LEGAL_STRING_FIELDS = ["registeredName", "taxId", "registeredAddress", "businessType", "registrationNumber"] as const
const MOVED_FIELDS: Record<string, string> = {
  businessCategory: "MOVED_TO_OPERATIONS",
  bankAccounts: "MOVED_TO_FINANCE",
  locations: "MOVED_TO_SITES",
  docSlots: "REMOVED_FROM_ACCOUNT_SETTINGS",
  legalDocs: "REMOVED_FROM_ACCOUNT_SETTINGS",
}

function mapEntityType(value: string): "INDIVIDUAL" | "JURISTIC" | null {
  const upper = value.trim().toUpperCase()
  if (upper === "JURISTIC" || upper === "LEGAL_ENTITY") return "JURISTIC"
  if (upper === "INDIVIDUAL" || upper === "REGISTERED_INDIVIDUAL") return "INDIVIDUAL"
  return null
}

function statusError(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

async function resolveScope(userId: string) {
  const db = supabaseAdmin()
  const [identityResult, companyResult] = await Promise.all([
    db.from("identities")
      .select("identity_id, display_name, email")
      .eq("auth_user_id", userId)
      .maybeSingle(),
    db.from("companies")
      .select("id, type, name, tax_id, address, phone, email, organization_id")
      .eq("owner_user_id", userId)
      .order("id"),
  ])
  if (identityResult.error || companyResult.error) return null
  const ownedCompanyRows = (companyResult.data ?? []) as CompanyRow[]
  const companyIds = ownedCompanyRows.map((company) => company.id)

  const { data: profiles, error: profilesError } = companyIds.length
    ? await db
        .from("business_profiles")
        .select(
          "id, company_name, business_type, verified_status, channel_origin, company_id, entity_type, operation_type, commercial_registration_no, legal_status, legal_verified_at, legal_verified_by, registry_source_reference, registry_snapshot, registry_verified_at",
        )
        .in("company_id", companyIds)
    : { data: [], error: null }

  if (profilesError) return null
  const profileRows = (profiles ?? []) as BusinessProfileRow[]
  const profilesByCompanyId = groupProfilesByCompany(profileRows)
  const companyRows = ownedCompanyRows.filter((company) =>
    isCompanyClaimScope(company, profilesByCompanyId.get(company.id) ?? []),
  )
  const registeredIds = new Set(companyRows.map((company) => company.id))
  const unverifiedCompanyRows = ownedCompanyRows.filter((company) => !registeredIds.has(company.id))
  return {
    db,
    identity: identityResult.data,
    companyRows,
    unverifiedCompanyRows,
    profilesByCompanyId,
    profiles: profileRows.filter((profile) => typeof profile.company_id === "string" && registeredIds.has(profile.company_id)),
  }
}

export async function GET() {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return statusError("IDENTITY_NOT_VERIFIED", 403)
  }
  const scope = await resolveScope(auth.id)
  if (!scope) return statusError("ACCOUNT_SCOPE_UNAVAILABLE", 503)
  const { identity, companyRows, unverifiedCompanyRows, profilesByCompanyId } = scope

  const legalProfiles: CompanyLegalIdentity[] = companyRows.map((company) => {
    const companyProfiles = profilesByCompanyId.get(company.id) ?? []
    return deriveCompanyLegalIdentity(company, pickCompanyProfile(companyProfiles), companyProfiles)
  })

  return NextResponse.json({
    ok: true,
    account_identity: identity ?? null,
    companies: companyRows.map((company) => ({
      id: company.id,
      name: company.name,
      email: company.email ?? null,
      phone: company.phone ?? null,
      registration_status: deriveCompanyLegalIdentity(
        company,
        pickCompanyProfile(profilesByCompanyId.get(company.id) ?? []),
        profilesByCompanyId.get(company.id) ?? [],
      ).registration_status,
    })),
    legacy_unverified_companies: unverifiedCompanyRows.map((company) => {
      const companyProfiles = profilesByCompanyId.get(company.id) ?? []
      const derived = deriveCompanyLegalIdentity(company, pickCompanyProfile(companyProfiles), companyProfiles)
      return {
        id: company.id,
        name: company.name,
        registration_status: "UNVERIFIED" as const,
        verification_status: derived.verification_status,
      }
    }),
    company_legal_identity: legalProfiles,
    registry_provider: getRegistryProviderStatus(),
    moved_to: {
      operations: "/account/operations",
      finance: "/account/finance",
      sites: "/account/sites",
      documents: "/workspace/account",
    },
    supported_fields: [
      "display_name — Account Identity: identities.display_name + auth.users.user_metadata.full_name",
      "contactEmail — account contact channel: companies.email",
      "contactPhone — account contact channel: companies.phone",
      "company_legal_identity[] — read-only projection once VERIFIED from official registry snapshot (source_reference, verified_at, snapshot, verification_status)",
      "registeredName / registrationNumber / taxId / registeredAddress / businessType — PENDING claims only for owned companies without official evidence; save sets legal_status=PENDING, verified_status=false and never grants VERIFIED",
      "registry connect — POST /api/account/company-registry/connect; requires configured DBD/BDEX or authorised provider and proves both person identity and linking authority; only path to VERIFIED",
    ],
    unsupported_fields: [
      "registeredName / registrationNumber / taxId / registeredAddress / businessType on a VERIFIED company — official registry snapshot is read-only; manual overwrite rejected with LEGAL_IDENTITY_READ_ONLY",
      "businessCategory — moved to Operations (/account/operations)",
      "bankAccounts — moved to Finance (/account/finance)",
      "locations — moved to Operational Sites (/account/sites)",
      "legalDocs / docSlots — business document form removed from Account Settings; existing documents remain in the document library",
      "shopName / websites / vatStatus — no verified destination column",
      "companies.owner_user_id — owner scope is set only by authorized server workflows; clients cannot choose or change it through Account Settings (schema parity migration 20261216010000 adds the column to Local without backfilling ownership)",
      "register_business_identity_for_company — local-only RPC absent from repo migrations; not used for legal identity after this redesign; Production parity BLOCKED",
    ],
  }, { headers })
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400, headers })
  }

  if (!isRecord(body)) {
    return statusError("INVALID_JSON", 400)
  }
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return statusError("IDENTITY_NOT_VERIFIED", 403)
  }

  for (const key of Object.keys(body)) {
    if (MOVED_FIELDS[key]) return statusError(MOVED_FIELDS[key], 400)
  }
  const allowedFields = new Set([...TOP_LEVEL_FIELDS, ...LEGAL_IDENTITY_FIELDS])
  const unsupportedKeys = Object.keys(body).filter((key) => !allowedFields.has(key))
  if (unsupportedKeys.length > 0) {
    return statusError(`UNSUPPORTED_FIELDS:${unsupportedKeys.join(",")}`, 400)
  }
  for (const field of STRING_FIELDS) {
    if (Object.hasOwn(body, field) && typeof body[field] !== "string") {
      return statusError(`INVALID_FIELD_TYPE:${field}`, 400)
    }
  }
  for (const field of LEGAL_STRING_FIELDS) {
    if (Object.hasOwn(body, field) && typeof body[field] !== "string") {
      return statusError(`INVALID_FIELD_TYPE:${field}`, 400)
    }
  }

  const scope = await resolveScope(auth.id)
  if (!scope) return statusError("ACCOUNT_SCOPE_UNAVAILABLE", 503)
  const { db, identity, companyRows, profilesByCompanyId } = scope
  if (!identity) return statusError("IDENTITY_NOT_FOUND", 404)

  const displayName = typeof body.display_name === "string" ? body.display_name.trim() : ""
  if (displayName.length > 120) return statusError("DISPLAY_NAME_TOO_LONG", 400)


  const contactWrite = Object.hasOwn(body, "contactEmail") || Object.hasOwn(body, "contactPhone")
  const requestedCompanyId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (Object.hasOwn(body, "company_id") && !requestedCompanyId) return statusError("INVALID_COMPANY_ID", 400)
  const company = requestedCompanyId
    ? companyRows.find((row) => row.id === requestedCompanyId)
    : undefined
  if (!company && requestedCompanyId) return statusError("COMPANY_NOT_IN_SCOPE", 403)

  if (Object.hasOwn(body, "contactPhone") &&
      (typeof body.contactPhone !== "string" ||
       !isValidPhoneFormat(body.contactPhone))) {
    return statusError("INVALID_PHONE_FORMAT", 400)
  }

  const legalWrite = Object.keys(body).some((key) => LEGAL_IDENTITY_FIELDS.has(key))
  const registerNew = body.registerNew === true
  if (Object.hasOwn(body, "registerNew") && typeof body.registerNew !== "boolean") {
    return statusError("INVALID_FIELD_TYPE:registerNew", 400)
  }
  if (registerNew && (requestedCompanyId || !legalWrite)) return statusError("INVALID_REGISTRATION_REQUEST", 400)
  const creating = legalWrite && !company && (registerNew || companyRows.length === 0)
  if (!company && !creating && (legalWrite || contactWrite)) {
    return companyRows.length > 1
      ? statusError("COMPANY_ID_REQUIRED", 400)
      : statusError("COMPANY_NOT_IN_SCOPE", 403)
  }

  if (legalWrite) {
    const companyProfiles = company ? profilesByCompanyId.get(company.id) ?? [] : []
    const profile = pickCompanyProfile(companyProfiles)
    if (companyProfiles.some(hasOfficialEvidence)) {
      return statusError("LEGAL_IDENTITY_READ_ONLY", 400)
    }

    const read = (key: string) => typeof body[key] === "string" ? (body[key] as string).trim() : undefined
    const registeredName = read("registeredName")
    const registeredAddress = read("registeredAddress")
    const rawTaxId = read("taxId")
    const taxId = rawTaxId === undefined ? undefined : rawTaxId.replace(/[\s-]/g, "")
    const registrationNumber = read("registrationNumber")
    const rawBusinessType = read("businessType")
    const requestedEntityType = rawBusinessType === undefined ? undefined : mapEntityType(rawBusinessType)

    if (registeredName !== undefined && (registeredName.length === 0 || registeredName.length > 255)) {
      return statusError("REGISTERED_NAME_INVALID", 400)
    }
    if (registeredAddress !== undefined && registeredAddress.length > 500) {
      return statusError("REGISTERED_ADDRESS_INVALID", 400)
    }
    if (taxId !== undefined && !/^\d{13}$/.test(taxId)) {
      return statusError("TAX_ID_FORMAT_INVALID", 400)
    }
    if (registrationNumber !== undefined && registrationNumber.length > 64) {
      return statusError("REGISTRATION_NUMBER_INVALID", 400)
    }
    if (rawBusinessType !== undefined && !requestedEntityType) {
      return statusError("BUSINESS_TYPE_INVALID", 400)
    }
    const effectiveEntityType = requestedEntityType ?? profile?.entity_type ?? null
    const effectiveRegistrationNumber = registrationNumber ?? profile?.commercial_registration_no ?? ""
    if (effectiveEntityType === "JURISTIC" && effectiveRegistrationNumber.trim().length === 0) {
      return statusError("REGISTRATION_NUMBER_REQUIRED", 400)
    }

    if (!company) {
      if (!registeredName) return statusError("REGISTERED_NAME_REQUIRED", 400)
      if (!registrationNumber) return statusError("REGISTRATION_NUMBER_REQUIRED", 400)
      if (!requestedEntityType) return statusError("BUSINESS_TYPE_INVALID", 400)
      const number = requestedEntityType === "JURISTIC" ? registrationNumber.replace(/[\s-]/g, "") : registrationNumber
      if (requestedEntityType === "JURISTIC" && !/^\d{13}$/.test(number)) {
        return statusError("REGISTRATION_NUMBER_INVALID", 400)
      }

      // One PostgREST request commits the company, pending claim and optional contact fields together.
      const { data, error } = await db.rpc("register_account_company", {
        p_owner: auth.id,
        p_identity: identity.identity_id,
        p_first_only: !registerNew,
        p_name: registeredName,
        p_entity: requestedEntityType,
        p_number: number,
        p_tax: taxId ?? null,
        p_address: registeredAddress || null,
        p_email: read("contactEmail") || null,
        p_phone: read("contactPhone") || null,
        p_display: displayName || null,
      })
      if (error?.code === "23505") return statusError("DUPLICATE_REGISTRATION_NUMBER", 409)
      if (error?.code === "42501") return statusError("COMPANY_NOT_IN_SCOPE", 403)
      if (error?.code === "22023") return statusError("INVALID_REGISTRATION_REQUEST", 400)
      if (error || !data) return statusError("LEGAL_IDENTITY_WRITE_FAILED", 500)
      if (displayName) {
        // Auth metadata is a best-effort mirror of the committed identity, as for edits below.
        await db.auth.admin.updateUserById(auth.id, { user_metadata: { full_name: displayName } }).catch(() => {})
      }
      return NextResponse.json({ ok: true, updated: true }, { headers })
    }

    const juristicNumber = effectiveRegistrationNumber.replace(/[\s-]/g, "")
    if (effectiveEntityType === "JURISTIC" && /^\d{13}$/.test(juristicNumber)) {
      if (!profile?.id || companyProfiles.length !== 1) {
        return statusError("PROFILE_SELECTION_REQUIRED", 400)
      }

      const name = registeredName ?? company.name ?? ""
      const number = juristicNumber

      if (!name.trim()) {
        return statusError("REGISTERED_NAME_REQUIRED", 400)
      }

      const effectiveTaxId = taxId ?? company.tax_id ?? null

      if (effectiveTaxId !== null && effectiveTaxId !== number) {
        return statusError("TAX_ID_REGISTRATION_MISMATCH", 400)
      }

      // Public DBD reference lookup only (shared OpenAPI capability). BI-specific
      // persistence (persistBusinessObservation, change events, blast radius,
      // dispatch) stays in Service 2 and is NOT triggered here, so Account
      // Settings remains operational when Business Intelligence is inactive.
      // Shared request limits and usage tracking are preserved (security control).
      const sourceCode = "OPEN_DBD"
      const startedAt = Date.now()

      // Shared rate limit control (preserved).
      const since = new Date(Date.now() - 60_000).toISOString()
      const { count, error: countError } = await db
        .from("connector_usage_events")
        .select("id", { count: "exact", head: true })
        .eq("connector_type", sourceCode)
        .eq("external_account_id", auth.id)
        .gte("occurred_at", since)
      if (countError) {
        return statusError(`RATE_LIMIT_READ_FAILED:${countError.message}`, 503)
      }
      if ((count ?? 0) >= LOOKUP_LIMIT_PER_MINUTE) {
        await recordUsage(db, {
          sourceCode,
          ownerUserId: auth.id,
          status: "rate_limited",
          registrationNumber: number,
          metadata: { limit: LOOKUP_LIMIT_PER_MINUTE, window_seconds: 60 },
        })
        return statusError("RATE_LIMITED", 429)
      }

      const fetched = await fetchOpenDbdCompany(number)

      if (!fetched.ok) {
        await recordUsage(db, {
          sourceCode,
          ownerUserId: auth.id,
          status: "error",
          registrationNumber: number,
          metadata: {
            error: fetched.error,
            http_status: fetched.http_status ?? null,
            duration_ms: Date.now() - startedAt,
          },
        })
        return statusError(fetched.error, fetched.status)
      }

      await recordUsage(db, {
        sourceCode,
        ownerUserId: auth.id,
        status: "success",
        registrationNumber: number,
        metadata: {
          http_status: fetched.observation.http_status,
          duration_ms: Date.now() - startedAt,
          duplicate: false,
          observation_id: null,
          verification_status: fetched.observation.verification_status,
          changes: 0,
        },
      })

      const registryEntity = fetched.observation.normalized

      if (
        registryEntity.registration_number !== number ||
        registryEntity.entity_type !== "JURISTIC"
      ) {
        return statusError("REGISTRY_IDENTITY_MISMATCH", 422)
      }

      if (registryEntity.registration_status_code !== "ACTIVE") {
        return statusError("BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS", 422)
      }

      if (
        registryEntity.name_th !== name ||
        (registryEntity.registered_address ?? "") !==
          (registeredAddress ?? company.address ?? "")
      ) {
        return statusError("REGISTRY_REVIEW_REQUIRED", 409)
      }

      const { data, error } = await db.rpc("update_account_company", {
        p_owner: auth.id,
        p_identity: identity.identity_id,
        p_company: company.id,
        p_name: name,
        p_entity: effectiveEntityType,
        p_number: number,
        p_tax: taxId ?? company.tax_id ?? null,
        p_address: registeredAddress !== undefined
          ? registeredAddress || null
          : company.address ?? null,
      })

      if (error?.code === "23505") {
        return statusError("DUPLICATE_REGISTRATION_NUMBER", 409)
      }

      if (error?.code === "42501") {
        return statusError("LEGAL_IDENTITY_WRITE_FORBIDDEN", 403)
      }

      if (error?.code === "22023") {
        return statusError("INVALID_REGISTRATION_REQUEST", 400)
      }

      if (error || data !== company.id) {
        return statusError("LEGAL_IDENTITY_WRITE_FAILED", 500)
      }
    } else {
      const companyPatch: Record<string, unknown> = { updated_at: new Date().toISOString() }
      if (registeredName !== undefined) companyPatch.name = registeredName
      if (taxId !== undefined) companyPatch.tax_id = taxId
      if (registeredAddress !== undefined) companyPatch.address = registeredAddress || null

      // Pending claims never carry official verification evidence.
      const profilePatch: Record<string, unknown> = {
        legal_status: "PENDING",
        verified_status: false,
        legal_verified_at: null,
        legal_verified_by: null,
        registry_source_reference: null,
        registry_snapshot: null,
        registry_verified_at: null,
      }
      if (registeredName !== undefined) profilePatch.company_name = registeredName
      if (requestedEntityType !== undefined) profilePatch.entity_type = requestedEntityType
      if (registrationNumber !== undefined) {
        profilePatch.commercial_registration_no = registrationNumber.trim() || null
      }

      if (profile?.id) {
        const { data: updatedProfile, error: profileError } = await db
          .from("business_profiles")
          .update(profilePatch)
          .eq("id", profile.id)
          .eq("company_id", company.id)
          .select("id")
          .maybeSingle()
        if (profileError) return statusError("LEGAL_IDENTITY_WRITE_FAILED", 500)
        if (!updatedProfile) return statusError("LEGAL_IDENTITY_WRITE_UNCONFIRMED", 500)
      } else {
        const companyName = registeredName || company.name?.trim() || ""
        if (!companyName) {
          return statusError("REGISTERED_NAME_REQUIRED", 400)
        }
        const { data: insertedProfile, error: profileError } = await db
          .from("business_profiles")
          .insert({
            company_id: company.id,
            company_name: companyName,
            entity_type: requestedEntityType ?? null,
            commercial_registration_no: registrationNumber?.trim() || null,
            legal_status: "PENDING",
            verified_status: false,
          })
          .select("id")
          .maybeSingle()
        if (profileError) {
          return statusError("LEGAL_IDENTITY_WRITE_FAILED", 500)
        }
        if (!insertedProfile) {
          return statusError("LEGAL_IDENTITY_WRITE_UNCONFIRMED", 500)
        }
      }

      const { data: updatedCompany, error: companyWriteError } = await db
        .from("companies")
        .update(companyPatch)
        .eq("id", company.id)
        .eq("owner_user_id", auth.id)
        .select("id")
        .maybeSingle()
      if (companyWriteError) return statusError("COMPANY_WRITE_FAILED", 500)
      if (!updatedCompany) return statusError("COMPANY_NOT_IN_SCOPE", 403)
    }
  }

  if (company && contactWrite) {
    const patch: Record<string, unknown> = {}
    if (typeof body.contactEmail === "string") patch.email = body.contactEmail.trim() || null
    if (typeof body.contactPhone === "string") patch.phone = body.contactPhone.trim() || null
    if (Object.keys(patch).length > 0) {
      const { data, error } = await db
        .from("companies")
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq("id", company.id)
        .eq("owner_user_id", auth.id)
        .select("id")
        .maybeSingle()
      if (error) return statusError("CONTACT_WRITE_FAILED", 500)
      if (!data) return statusError("COMPANY_NOT_IN_SCOPE", 403)
    }
  }

  if (displayName) {
    const { error } = await db.from("identities")
      .update({ display_name: displayName, updated_at: new Date().toISOString() })
      .eq("identity_id", identity.identity_id)
      .eq("auth_user_id", auth.id)
    if (error) return statusError("IDENTITY_WRITE_FAILED", 500)
    await db.auth.admin.updateUserById(auth.id, { user_metadata: { full_name: displayName } }).catch(() => {})
  }

  return NextResponse.json({ ok: true, updated: true }, { headers })
}
