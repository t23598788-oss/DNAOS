import { execSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"
import { createClient } from "@supabase/supabase-js"
import {
  deriveCompanyLegalIdentity,
  validateRegistryEvidence,
} from "../../app/api/account/_lib/companyLegalIdentity"

const DIR = "reports/open-dbd-0405569002851-2026-12-15"
const LOCAL_URL = "http://127.0.0.1:55421"
const DB_CONTAINER = "supabase_db_dnaos-clean-v2"

type Json = Record<string, any>

function envValue(env: string, key: string): string {
  const line = env.split("\n").find((entry) => entry.startsWith(`${key}=`))
  if (!line) throw new Error(`LOCAL_${key}_NOT_FOUND`)
  return line.slice(key.length + 1).trim()
}

function dockerEnv(): string {
  return execSync(
    `docker inspect supabase_storage_${DB_CONTAINER.replace("supabase_db_", "")} --format '{{range .Config.Env}}{{println .}}{{end}}'`,
    { encoding: "utf8" },
  )
}

function mapOpenDbdToSnapshot(raw: Json, fetchedAt: string, sourceUrl: string) {
  const record = raw?.data?.[0]?.["cd:OrganizationJuristicPerson"] as Json | undefined
  if (!record) throw new Error("OPEN_DBD_RECORD_MISSING")
  const addressType = record["cd:OrganizationJuristicAddress"]?.["cr:AddressType"] ?? {}
  const subdistrict = addressType?.["cd:CitySubDivision"] ?? {}
  const district = addressType?.["cd:City"] ?? {}
  const province = addressType?.["cd:CountrySubDivision"] ?? {}
  const objectiveRaw = record["cd:OrganizationJuristicObjective"]?.["td:JuristicObjective"]
  const objectives = Array.isArray(objectiveRaw) ? objectiveRaw : objectiveRaw ? [objectiveRaw] : []
  const registeredAddress = [
    addressType?.["cd:Address"],
    subdistrict?.["cr:CitySubDivisionTextTH"],
    district?.["cr:CityTextTH"],
    province?.["cr:CountrySubDivisionTextTH"],
  ].filter(Boolean).join(" ")

  return {
    provider: "DBD_OPENAPI",
    dataset: {
      package_id: "dataset_11_03",
      resource_id: "bc6ed576-dee1-4b72-b144-e11c8d122e26",
      title: "ข้อมูลทะเบียนนิติบุคคล",
      source_url: "https://opendata.dbd.go.th/dataset/dataset_11_03",
      resource_url: "https://openapi.dbd.go.th/api/v1/juristic_person/{OrganizationJuristicID}",
    },
    source_reference: sourceUrl,
    fetched_at: fetchedAt,
    verified_at: null,
    verification_status: "UNVERIFIED",
    company: {
      name: record["cd:OrganizationJuristicNameTH"],
      name_en: record["cd:OrganizationJuristicNameEN"],
      registration_number: record["cd:OrganizationJuristicID"],
      entity_type: "JURISTIC",
      juristic_type: record["cd:OrganizationJuristicType"],
      status: record["cd:OrganizationJuristicStatus"],
      branch_name: record["cd:OrganizationJuristicBranchName"],
      registration_date: record["cd:OrganizationJuristicRegisterDate"],
      registered_capital: Number(record["cd:OrganizationJuristicRegisterCapital"]),
      paid_up_capital: record["cd:OrganizationJuristicPaidUpCapital"],
      registered_address: registeredAddress,
      address_components: {
        address_no: addressType?.["cd:AddressNo"] ?? null,
        moo: addressType?.["cd:Moo"] ?? null,
        subdistrict_code: subdistrict?.["cr:CitySubDivisionCode"] ?? null,
        subdistrict_th: subdistrict?.["cr:CitySubDivisionTextTH"] ?? null,
        district_code: district?.["cr:CityCode"] ?? null,
        district_th: district?.["cr:CityTextTH"] ?? null,
        province_code: province?.["cr:CountrySubDivisionCode"] ?? null,
        province_th: province?.["cr:CountrySubDivisionTextTH"] ?? null,
      },
      objectives: objectives.map((objective: Json) => ({
        code: objective?.["td:JuristicObjectiveCode"] ?? null,
        text_th: objective?.["td:JuristicObjectiveTextTH"] ?? null,
        text_en: objective?.["td:JuristicObjectiveTextEN"] ?? null,
      })),
    },
    person_identity: { verified: false, evidence_ref: null },
    linking_authority: { verified: false, evidence_ref: null },
  }
}

async function main() {
  const raw = JSON.parse(readFileSync(`${DIR}/juristic_person-response.json`, "utf8"))
  const fetchedAt = "2026-12-15T07:58:44Z"
  const sourceUrl = "https://openapi.dbd.go.th/api/v1/juristic_person/0405569002851"
  const snapshot = mapOpenDbdToSnapshot(raw, fetchedAt, sourceUrl)

  const validation = validateRegistryEvidence({
    provider: snapshot.provider,
    source_reference: snapshot.source_reference,
    verified_at: snapshot.verified_at,
    snapshot,
  })
  const syntheticCompany = {
    id: "local-synthetic-company",
    name: snapshot.company.name,
    tax_id: null,
    address: null,
  }
  const syntheticProfile = {
    company_id: syntheticCompany.id,
    company_name: snapshot.company.name,
    entity_type: "JURISTIC",
    commercial_registration_no: snapshot.company.registration_number,
    legal_status: "PENDING",
    verified_status: false,
    registry_source_reference: snapshot.source_reference,
    registry_snapshot: snapshot,
    registry_verified_at: null,
  }
  const derivedBeforeWrite = deriveCompanyLegalIdentity(syntheticCompany, syntheticProfile)

  const env = dockerEnv()
  const serviceKey = envValue(env, "SERVICE_KEY")
  const db = createClient(LOCAL_URL, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  })

  let companyId: string | null = null
  let profileId: string | null = null
  let dbReadback: Json | null = null
  let cleanup: Json = { ok: false }
  try {
    const companyInsert = await db.from("companies").insert({
      name: `open-dbd-local-test-${Date.now()}`,
      type: "CUSTOMER",
      updated_at: new Date().toISOString(),
    }).select("id, name, tax_id, address").single()
    if (companyInsert.error) throw new Error(`COMPANY_INSERT_FAILED:${companyInsert.error.message}`)
    companyId = String(companyInsert.data.id)

    const profileInsert = await db.from("business_profiles").insert({
      company_id: companyId,
      company_name: snapshot.company.name,
      entity_type: "JURISTIC",
      commercial_registration_no: snapshot.company.registration_number,
      legal_status: "PENDING",
      verified_status: false,
      registry_source_reference: snapshot.source_reference,
      registry_snapshot: snapshot,
      registry_verified_at: null,
    }).select("id").single()
    if (profileInsert.error) throw new Error(`PROFILE_INSERT_FAILED:${profileInsert.error.message}`)
    profileId = String(profileInsert.data.id)

    const read = await db.from("business_profiles")
      .select("company_id, company_name, entity_type, commercial_registration_no, legal_status, verified_status, registry_source_reference, registry_snapshot, registry_verified_at")
      .eq("id", profileId).single()
    if (read.error) throw new Error(`PROFILE_READ_FAILED:${read.error.message}`)
    const companyRead = await db.from("companies")
      .select("id, name, tax_id, address").eq("id", companyId).single()
    if (companyRead.error) throw new Error(`COMPANY_READ_FAILED:${companyRead.error.message}`)
    const derivedFromDb = deriveCompanyLegalIdentity(companyRead.data as any, read.data as any)
    dbReadback = {
      stored_company_name: read.data.company_name,
      stored_registration_number: read.data.commercial_registration_no,
      stored_legal_status: read.data.legal_status,
      stored_source_reference: read.data.registry_source_reference,
      stored_snapshot_registration_number: read.data.registry_snapshot?.company?.registration_number ?? null,
      stored_snapshot_name: read.data.registry_snapshot?.company?.name ?? null,
      derived: derivedFromDb,
    }
  } finally {
    if (profileId) await db.from("business_profiles").delete().eq("id", profileId)
    if (companyId) await db.from("companies").delete().eq("id", companyId)
    if (profileId) {
      const residualProfile = await db.from("business_profiles").select("id").eq("id", profileId)
      cleanup = {
        ok: (residualProfile.data ?? []).length === 0,
        residual_profile_rows: (residualProfile.data ?? []).length,
        company_id: companyId,
        profile_id: profileId,
      }
    }
  }

  const result = {
    fetched_at: fetchedAt,
    source_url: sourceUrl,
    mapped_snapshot: snapshot,
    validate_registry_evidence: validation,
    derived_before_write: derivedBeforeWrite,
    local_db_readback: dbReadback,
    cleanup,
  }
  writeFileSync(`${DIR}/local-snapshot-test-result.json`, JSON.stringify(result, null, 2) + "\n")
  console.log(JSON.stringify({
    company: snapshot.company.name,
    registration: snapshot.company.registration_number,
    status: snapshot.company.status,
    address: snapshot.company.registered_address,
    validation_ok: validation.ok,
    validation_reasons: validation.ok ? [] : validation.reasons,
    derived_status: derivedBeforeWrite.verification_status,
    local_db_stored_snapshot: dbReadback?.stored_snapshot_registration_number,
    local_db_derived_status: dbReadback?.derived?.verification_status,
    cleanup,
  }, null, 2))
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
