/**
 * Account settings — local Supabase integration test.
 *
 * Opt-in only: requires LOCAL_ACCOUNT_SETTINGS_TEST=1 and the local
 * dnaos-clean-v2 stack at http://127.0.0.1:55421. Never uses .env.local
 * (which points at the production Supabase project).
 */
import { execFileSync, execSync } from "node:child_process"
import { NextRequest } from "next/server"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const RUN = process.env.LOCAL_ACCOUNT_SETTINGS_TEST === "1"
const LOCAL_URL = "http://127.0.0.1:55421"
const DB_CONTAINER = "supabase_db_dnaos-clean-v2"

const state = vi.hoisted(() => ({
  auth: null as null | Record<string, unknown>,
  db: null as null | SupabaseClient,
  registryResult: null as null | Record<string, unknown>,
}))

vi.mock("@/core/auth/requireAuth", () => ({
  requireAuth: vi.fn(async () => state.auth),
}))
vi.mock("@/core/auth/session", () => ({
  ANY_AUTHENTICATED: [],
  getAccessToken: vi.fn(async () => null),
}))
vi.mock("@/services/supabase/queries", () => ({
  supabaseAdmin: () => state.db,
}))
vi.mock("@/app/api/account/_lib/companyLegalIdentity", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/api/account/_lib/companyLegalIdentity")>()
  return {
    ...actual,
    requestOfficialRegistryVerification: vi.fn(async () =>
      state.registryResult ?? { ok: false, status: 503, error: "REGISTRY_PROVIDER_NOT_CONFIGURED", missing_env: ["DBD_BDEX_API_BASE_URL", "DBD_BDEX_API_KEY"] },
    ),
  }
})

import * as settings from "@/app/api/account/settings/route"
import * as registryConnect from "@/app/api/account/company-registry/connect/route"
import * as operations from "@/app/api/account/operations/route"
import * as bankAccount from "@/app/api/account/finance/bank-account/route"
import * as sites from "@/app/api/account/sites/route"

function dockerEnv(): string {
  return execSync(
    `docker inspect supabase_storage_${DB_CONTAINER.replace("supabase_db_", "")} --format '{{range .Config.Env}}{{println .}}{{end}}'`,
    { encoding: "utf8" },
  )
}

function envValue(env: string, key: string): string {
  const line = env.split("\n").find((entry) => entry.startsWith(`${key}=`))
  if (!line) throw new Error(`LOCAL_${key}_NOT_FOUND`)
  return line.slice(key.length + 1).trim()
}

function psql(sql: string): string {
  return execSync(
    `docker exec ${DB_CONTAINER} psql -U postgres -d postgres -tAc ${JSON.stringify(sql)}`,
    { encoding: "utf8" },
  ).trim()
}

const describeDb = RUN ? describe : describe.skip

describeDb("account settings on local Supabase", () => {
  let adminDb: SupabaseClient
  let anonDb: SupabaseClient
  const tag = `localsettings${Date.now()}`
  const createdUserIds: string[] = []
  const createdCompanyIds: string[] = []
  const createdOrgIds: string[] = []
  let identityA = ""
  let identityB = ""
  let userA = ""
  let userB = ""
  let companyA = ""
  let companyB = ""
  let orgId = ""
  const originalUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
  const originalAnon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  function authAs(id: string) {
    state.auth = { id, canonicalProfileId: id, resolvedBy: "id", emailConfirmed: true }
  }

  function requestJson(handler: (req: NextRequest) => Promise<Response>, method: string, path: string, body?: Record<string, unknown>) {
    return handler(new NextRequest(`http://127.0.0.1:55421${path}`, {
      method,
      headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    }))
  }

  function patchSettings(body: Record<string, unknown>) {
    return requestJson(settings.PATCH, "PATCH", "/api/account/settings", body)
  }

  function postConnect(body: Record<string, unknown>) {
    return requestJson(registryConnect.POST, "POST", "/api/account/company-registry/connect", body)
  }

  function patchOperations(body: Record<string, unknown>) {
    return requestJson(operations.PATCH, "PATCH", "/api/account/operations", body)
  }

  function patchBank(body: Record<string, unknown>) {
    return requestJson(bankAccount.PATCH, "PATCH", "/api/account/finance/bank-account", body)
  }

  function patchSites(body: Record<string, unknown>) {
    return requestJson(sites.PATCH, "PATCH", "/api/account/sites", body)
  }

  beforeAll(async () => {
    if (!LOCAL_URL.includes("127.0.0.1:55421")) throw new Error("LOCAL_URL_MUST_BE_LOCAL_TEST_STACK")
    const env = dockerEnv()
    const serviceKey = envValue(env, "SERVICE_KEY")
    const anonKey = envValue(env, "ANON_KEY")
    process.env.NEXT_PUBLIC_SUPABASE_URL = LOCAL_URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = anonKey

    adminDb = createClient(LOCAL_URL, serviceKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    anonDb = createClient(LOCAL_URL, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    state.db = adminDb

    const hasOwnerColumn = psql(
      "select count(*) from information_schema.columns where table_schema='public' and table_name='companies' and column_name='owner_user_id';",
    )
    if (hasOwnerColumn !== "1") {
      throw new Error("LOCAL_SCHEMA_PARITY_MIGRATION_NOT_APPLIED")
    }

    const registryColumns = psql(
      "select count(*) from information_schema.columns where table_schema='public' and table_name='business_profiles' and column_name in ('registry_source_reference','registry_snapshot','registry_verified_at');",
    )
    if (registryColumns !== "3") {
      throw new Error("LOCAL_REGISTRY_SNAPSHOT_MIGRATION_NOT_APPLIED")
    }

    const a = await adminDb.auth.admin.createUser({
      email: `${tag}-a@local.test`, password: "LocalTest!12345", email_confirm: true,
    })
    if (a.error || !a.data.user) throw new Error(`CREATE_USER_A_FAILED:${a.error?.message}`)
    userA = a.data.user.id
    createdUserIds.push(userA)

    const b = await adminDb.auth.admin.createUser({
      email: `${tag}-b@local.test`, password: "LocalTest!12345", email_confirm: true,
    })
    if (b.error || !b.data.user) throw new Error(`CREATE_USER_B_FAILED:${b.error?.message}`)
    userB = b.data.user.id
    createdUserIds.push(userB)

    const identityInsert = await adminDb.from("identities").insert([
      { auth_user_id: userA, email: `${tag}-a@local.test`, display_name: "Local A" },
      { auth_user_id: userB, email: `${tag}-b@local.test`, display_name: "Local B" },
    ]).select("identity_id, auth_user_id")
    if (identityInsert.error) throw new Error(`IDENTITY_INSERT_FAILED:${identityInsert.error.message}`)
    identityA = String(identityInsert.data.find((row) => row.auth_user_id === userA)?.identity_id)
    identityB = String(identityInsert.data.find((row) => row.auth_user_id === userB)?.identity_id)

    const orgInsert = await adminDb.from("organizations")
      .insert({ name: `${tag}-org`, created_by: userA })
      .select("id").single()
    if (orgInsert.error) throw new Error(`ORG_INSERT_FAILED:${orgInsert.error.message}`)
    orgId = String(orgInsert.data.id)
    createdOrgIds.push(orgId)

    const memberInsert = await adminDb.from("org_members")
      .insert({ organization_id: orgId, user_id: userA, role: "owner" })
    if (memberInsert.error) throw new Error(`MEMBER_INSERT_FAILED:${memberInsert.error.message}`)

    const companyInsert = await adminDb.from("companies").insert([
      {
        name: `${tag}-company-a`, type: "CUSTOMER", owner_user_id: userA,
        organization_id: orgId, email: "before@local.test", phone: "0000000000",
        address: "old address", updated_at: new Date().toISOString(),
      },
      {
        name: `${tag}-company-b`, type: "CUSTOMER", owner_user_id: userB,
        organization_id: null, updated_at: new Date().toISOString(),
      },
    ]).select("id, owner_user_id")
    if (companyInsert.error) throw new Error(`COMPANY_INSERT_FAILED:${companyInsert.error.message}`)
    companyA = String(companyInsert.data.find((row) => row.owner_user_id === userA)?.id)
    companyB = String(companyInsert.data.find((row) => row.owner_user_id === userB)?.id)
    createdCompanyIds.push(companyA, companyB)

    const profileInsert = await adminDb.from("business_profiles").insert({
      company_id: companyA, company_name: `${tag}-company-a`,
      channel_origin: "HUMAN_CONFIRMED",
    })
    if (profileInsert.error) throw new Error(`PROFILE_INSERT_FAILED:${profileInsert.error.message}`)

    const signIn = await anonDb.auth.signInWithPassword({
      email: `${tag}-a@local.test`, password: "LocalTest!12345",
    })
    if (signIn.error || !signIn.data.session) throw new Error(`LOCAL_SIGNIN_FAILED:${signIn.error?.message}`)
  })

  afterAll(async () => {
    try {
      if (adminDb) {
        if (companyA) await adminDb.from("customer_sites").delete().eq("customer_company_id", companyA)
        if (companyA) await adminDb.from("business_profiles").delete().eq("company_id", companyA)
        if (createdCompanyIds.length) await adminDb.from("companies").delete().in("id", createdCompanyIds)
        if (createdOrgIds.length) await adminDb.from("org_members").delete().in("organization_id", createdOrgIds)
        if (createdOrgIds.length) await adminDb.from("organizations").delete().in("id", createdOrgIds)
        if (identityA || identityB) {
          await adminDb.from("identities").delete().in("identity_id", [identityA, identityB].filter(Boolean))
        }
        for (const id of createdUserIds) {
          await adminDb.from("profiles").delete().eq("id", id)
          await adminDb.auth.admin.deleteUser(id)
        }
      }
    } finally {
      process.env.NEXT_PUBLIC_SUPABASE_URL = originalUrl
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = originalAnon
    }
  })

  beforeEach(() => {
    state.db = adminDb
    state.registryResult = null
    authAs(userA)
  })

  it("reads only owned companies and returns separate account identity + read-only legal identity", async () => {
    const response = await settings.GET()
    expect(response.status).toBe(200)
    const data = await response.json()
    expect(data.account_identity.identity_id).toBe(identityA)
    expect(data.companies.map((row: { id: string }) => row.id)).toEqual([companyA])
    expect(data.company_legal_identity.map((row: { company_id: string }) => row.company_id)).toEqual([companyA])
    expect(data.company_legal_identity[0]).toMatchObject({
      verification_status: "UNVERIFIED",
      source_reference: null,
      verified_at: null,
      snapshot: null,
      is_read_only: false,
    })

    authAs(userB)
    const other = await (await settings.GET()).json()
    expect(other.companies.map((row: { id: string }) => row.id)).toEqual([companyB])
  })

  it("edits account identity + contact channels, rejects moved fields and invalid pending legal values without changing legal fields", async () => {
    const response = await patchSettings({
      company_id: companyA,
      display_name: "สมชาย ใจดี",
      contactEmail: "after@local.test",
      contactPhone: "0999999999",
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ ok: true, updated: true })

    const readBack = await (await settings.GET()).json()
    expect(readBack.account_identity.display_name).toBe("สมชาย ใจดี")
    expect(readBack.companies[0]).toMatchObject({
      id: companyA, email: "after@local.test", phone: "0999999999",
    })

    const beforeProfile = await adminDb.from("business_profiles")
      .select("company_name, legal_status, registry_source_reference")
      .eq("company_id", companyA).single()

    for (const body of [
      { company_id: companyA, taxId: "123" },
      { company_id: companyA, businessType: "company" },
      { company_id: companyA, businessType: "JURISTIC" },
      { company_id: companyA, registeredName: "   " },
      { company_id: companyA, businessCategory: "SERVICE_PROVIDER" },
      { company_id: companyA, bankAccounts: [{ bankName: "Bank", accountNumber: "000001", isPrimary: true, type: "receive" }] },
      { company_id: companyA, locations: [{ label: "site", address: "x", province: "p", district: "d", subdistrict: "s", postalCode: "10100" }] },
      { company_id: companyA, docSlots: [] },
    ]) {
      const rejected = await patchSettings(body)
      expect(rejected.status).toBe(400)
    }

    const companyAfter = await adminDb.from("companies").select("name, address, tax_id").eq("id", companyA).single()
    expect(companyAfter.data).toMatchObject({
      name: `${tag}-company-a`, address: "old address",
    })
    const profileAfter = await adminDb.from("business_profiles")
      .select("company_name, legal_status, registry_source_reference")
      .eq("company_id", companyA).single()
    expect(profileAfter.data).toEqual(beforeProfile.data)

    authAs(userB)
    const cross = await patchSettings({ company_id: companyA, contactPhone: "0888888888" })
    expect(cross.status).toBe(403)
  })

  it("saves unverified legal identity claims as PENDING for the owner and blocks cross-account edits", async () => {
    const response = await patchSettings({
      company_id: companyA,
      registeredName: `${tag}-pending`,
      registrationNumber: "REG-PENDING-LOCAL",
      taxId: "1234567890123",
      registeredAddress: "Pending local address",
      businessType: "legal_entity",
    })
    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ ok: true, updated: true })

    const readBack = await (await settings.GET()).json()
    expect(readBack.company_legal_identity[0]).toMatchObject({
      company_name: `${tag}-pending`,
      registration_number: "REG-PENDING-LOCAL",
      tax_id: "1234567890123",
      registered_address: "Pending local address",
      entity_type: "JURISTIC",
      verification_status: "UNVERIFIED",
      source_reference: null,
      verified_at: null,
      is_read_only: false,
    })

    const stored = await adminDb.from("business_profiles")
      .select("legal_status, verified_status, company_name, entity_type, commercial_registration_no, registry_source_reference, registry_snapshot, registry_verified_at")
      .eq("company_id", companyA).single()
    expect(stored.data).toMatchObject({
      legal_status: "PENDING",
      verified_status: false,
      company_name: `${tag}-pending`,
      entity_type: "JURISTIC",
      commercial_registration_no: "REG-PENDING-LOCAL",
      registry_source_reference: null,
      registry_snapshot: null,
      registry_verified_at: null,
    })

    authAs(userB)
    const cross = await patchSettings({ company_id: companyA, registeredName: "CROSS TENANT NAME" })
    expect(cross.status).toBe(403)
    const stillPending = await adminDb.from("companies").select("name").eq("id", companyA).single()
    expect(stillPending.data?.name).toBe(`${tag}-pending`)
    authAs(userA)
  })

  it("never auto-verifies legacy self-entered data, then verifies only with person + authority evidence", async () => {
    await adminDb.from("business_profiles").update({
      channel_origin: "HUMAN_CONFIRMED", legal_status: "VERIFIED", verified_status: true, commercial_registration_no: "LEGACY-CLAIM",
    }).eq("company_id", companyA)

    const legacyRead = await (await settings.GET()).json()
    expect(legacyRead.company_legal_identity[0]).toMatchObject({
      verification_status: "UNVERIFIED",
      registration_number: "LEGACY-CLAIM",
      source_reference: null,
      snapshot: null,
      legacy_unverified: true,
    })

    const unconfigured = await postConnect({ company_id: companyA, consent: true })
    expect(unconfigured.status).toBe(503)
    expect((await unconfigured.json()).error).toBe("REGISTRY_PROVIDER_NOT_CONFIGURED")

    state.registryResult = {
      ok: true,
      evidence: {
        provider: "DBD_BDEX",
        source_reference: "DBD/REF/LOCAL-1",
        verified_at: "2026-12-15T01:00:00.000Z",
        snapshot: {
          provider: "DBD_BDEX",
          source_reference: "DBD/REF/LOCAL-1",
          verified_at: "2026-12-15T01:00:00.000Z",
          company: {
            name: `${tag}-official`, registration_number: "REG-OFFICIAL-1",
            entity_type: "JURISTIC", tax_id: "1234567890123", registered_address: "Official Address",
          },
          person_identity: { verified: true, evidence_ref: "PERSON-EVIDENCE-1" },
          linking_authority: { verified: false },
        },
      },
    }
    const insufficient = await postConnect({ company_id: companyA, consent: true })
    expect(insufficient.status).toBe(422)
    expect((await insufficient.json()).error).toBe("INSUFFICIENT_VERIFICATION_EVIDENCE")
    const notChanged = await adminDb.from("business_profiles")
      .select("registry_source_reference").eq("company_id", companyA).single()
    expect(notChanged.data?.registry_source_reference).toBeNull()

    state.registryResult = {
      ok: true,
      evidence: {
        provider: "DBD_BDEX",
        source_reference: "DBD/REF/LOCAL-1",
        verified_at: "2026-12-15T01:00:00.000Z",
        snapshot: {
          provider: "DBD_BDEX",
          source_reference: "DBD/REF/LOCAL-1",
          verified_at: "2026-12-15T01:00:00.000Z",
          company: {
            name: `${tag}-official`, registration_number: "REG-OFFICIAL-1",
            entity_type: "JURISTIC", tax_id: "1234567890123", registered_address: "Official Address",
          },
          person_identity: { verified: true, evidence_ref: "PERSON-EVIDENCE-1" },
          linking_authority: { verified: true, evidence_ref: "AUTHORITY-EVIDENCE-1", role: "director" },
        },
      },
    }
    const linked = await postConnect({ company_id: companyA, consent: true })
    expect(linked.status).toBe(200)
    expect(await linked.json()).toMatchObject({
      ok: true, verified: true, verification_status: "VERIFIED",
      source_reference: "DBD/REF/LOCAL-1",
    })

    const readBack = await (await settings.GET()).json()
    expect(readBack.company_legal_identity[0]).toMatchObject({
      verification_status: "VERIFIED",
      company_name: `${tag}-official`,
      registration_number: "REG-OFFICIAL-1",
      tax_id: "1234567890123",
      registered_address: "Official Address",
      source_reference: "DBD/REF/LOCAL-1",
      person_identity_verified: true,
      linking_authority_verified: true,
      is_read_only: true,
    })
    expect(readBack.company_legal_identity[0].snapshot.linking_authority.evidence_ref).toBe("AUTHORITY-EVIDENCE-1")

    const stored = await adminDb.from("business_profiles")
      .select("legal_status, registry_source_reference, registry_snapshot, registry_verified_at")
      .eq("company_id", companyA).single()
    expect(stored.data).toMatchObject({
      legal_status: "VERIFIED",
      registry_source_reference: "DBD/REF/LOCAL-1",
    })
    expect(new Date(String(stored.data?.registry_verified_at)).toISOString()).toBe("2026-12-15T01:00:00.000Z")

    const overwrite = await patchSettings({
      company_id: companyA,
      registeredName: "OVERWRITE OFFICIAL",
      taxId: "9999999999999",
    })
    expect(overwrite.status).toBe(400)
    expect((await overwrite.json()).error).toBe("LEGAL_IDENTITY_READ_ONLY")
    const officialAfter = await adminDb.from("companies").select("name, tax_id").eq("id", companyA).single()
    expect(officialAfter.data).toMatchObject({ name: `${tag}-official`, tax_id: "1234567890123" })
    const profileAfter = await adminDb.from("business_profiles")
      .select("legal_status, registry_source_reference, registry_snapshot")
      .eq("company_id", companyA).single()
    expect(profileAfter.data).toMatchObject({
      legal_status: "VERIFIED",
      registry_source_reference: "DBD/REF/LOCAL-1",
      registry_snapshot: {
        provider: "DBD_BDEX",
        company: { name: `${tag}-official` },
      },
    })

    authAs(userB)
    const unauthorized = await postConnect({ company_id: companyA, consent: true })
    expect(unauthorized.status).toBe(403)
    const crossOverwrite = await patchSettings({ company_id: companyA, registeredName: "CROSS OVERWRITE" })
    expect(crossOverwrite.status).toBe(403)
    authAs(userA)
  })

  it("moves operational type, bank account and sites to their account-scoped routes", async () => {
    const op = await patchOperations({ company_id: companyA, operation_type: "SERVICE_PROVIDER" })
    expect(op.status).toBe(200)
    const opRead = await operations.GET(new NextRequest(`http://127.0.0.1:55421/api/account/operations?company_id=${companyA}`))
    expect(await opRead.json()).toMatchObject({ ok: true, operation_type: "SERVICE_PROVIDER" })
    expect((await patchOperations({ company_id: companyA, operation_type: "NOT_VALID" })).status).toBe(400)

    const bank = await patchBank({
      company_id: companyA, bankName: "Local Bank", accountNumber: "000001",
    })
    expect(bank.status).toBe(200)
    const bankRead = await bankAccount.GET(new NextRequest(`http://127.0.0.1:55421/api/account/finance/bank-account?company_id=${companyA}`))
    expect(await bankRead.json()).toMatchObject({
      ok: true, bank_name: "Local Bank", bank_account_no: "000001",
    })
    expect((await patchBank({ company_id: companyA, bankName: "Bank", accountNumber: "x" })).status).toBe(400)

    const site = await patchSites({
      company_id: companyA,
      locations: [{
        label: "สาขาทดสอบ", address: "123 ถนนทดสอบ", province: "กรุงเทพมหานคร",
        district: "เขตทดสอบ", subdistrict: "แขวงทดสอบ", postalCode: "10100",
      }],
    })
    expect(site.status).toBe(200)
    const siteRead = await sites.GET(new NextRequest(`http://127.0.0.1:55421/api/account/sites?company_id=${companyA}`))
    expect(await siteRead.json()).toMatchObject({
      ok: true,
      locations: [{
        label: "สาขาทดสอบ", address: "123 ถนนทดสอบ", province: "กรุงเทพมหานคร",
        district: "เขตทดสอบ", subdistrict: "แขวงทดสอบ", postalCode: "10100",
      }],
    })

    const storedSites = await adminDb.from("customer_sites")
      .select("site_name, province, district, subdistrict, postal_code")
      .eq("customer_company_id", companyA)
    expect(storedSites.data).toEqual([{
      site_name: "สาขาทดสอบ", province: "กรุงเทพมหานคร", district: "เขตทดสอบ",
      subdistrict: "แขวงทดสอบ", postal_code: "10100",
    }])

    authAs(userB)
    expect((await patchOperations({ company_id: companyA, operation_type: "OTHER" })).status).toBe(403)
    expect((await patchBank({ company_id: companyA, bankName: "Local Bank", accountNumber: "000002" })).status).toBe(403)
    expect((await patchSites({
      company_id: companyA,
      locations: [{ label: "x", address: "x", province: "p", district: "d", subdistrict: "s", postalCode: "10100" }],
    })).status).toBe(403)
    authAs(userA)
  })
  describe("atomic company registration", () => {
    const number = tag.slice(-13)
    const registration = {
      registerNew: true, registeredName: tag + "-new", registrationNumber: number,
      businessType: "JURISTIC", registeredAddress: "Local address", taxId: number,
      contactPhone: "0123456789", contactEmail: tag + "@local.test",
    }

    async function createdRows() {
      const { data, error } = await adminDb.from("companies")
        .select("id, owner_user_id, type, address, tax_id, phone, email")
        .in("owner_user_id", [userA, userB]).not("id", "in", `(${companyA},${companyB})`)
      if (error) throw error
      return data ?? []
    }

    afterAll(async () => {
      if (!adminDb || !userA || !userB || !companyA || !companyB) return
      const ids = (await createdRows()).map(row => row.id)
      if (ids.length) {
        await adminDb.from("business_profiles").delete().in("company_id", ids).throwOnError()
        await adminDb.from("companies").delete().in("id", ids).throwOnError()
      }
    })

    it("rejects invalid input and foreign company IDs before creating any row", async () => {
      for (const invalid of [
        { registeredName: " " }, { taxId: "123" }, { registrationNumber: "bad" },
        { businessType: "invalid" }, { registeredAddress: "x".repeat(501) },
        { registerNew: "true" }, { owner_user_id: userB },
      ]) {
        expect((await patchSettings({ ...registration, ...invalid })).status).toBe(400)
      }
      expect((await patchSettings({ ...registration, company_id: companyB })).status).toBe(403)
      expect(await createdRows()).toEqual([])
    })

    it("denies a direct client RPC and a service request with mismatched identity", async () => {
      const args = {
        p_owner: userA, p_identity: identityA, p_first_only: false, p_name: tag + "-denied",
        p_entity: "JURISTIC", p_number: number, p_tax: null, p_address: null,
        p_email: null, p_phone: null, p_display: null,
      }
      const direct = await anonDb.rpc("register_account_company", args)
      expect(direct.error?.code).toBe("42501")
      const mismatch = await adminDb.rpc("register_account_company", { ...args, p_identity: identityB })
      expect(mismatch.error?.code).toBe("42501")
      expect(await createdRows()).toEqual([])
    })

    it("validates implicit first registration and commits only one first company", async () => {
      const email = tag + "-first@local.test"
      const result = await adminDb.auth.admin.createUser({ email, email_confirm: true })
      if (!result.data.user) throw result.error
      const id = result.data.user.id
      createdUserIds.push(id)
      try {
        await adminDb.from("identities").insert({ auth_user_id: id, email, display_name: tag }).throwOnError()
        authAs(id)
        const first = { ...registration, registerNew: false, registrationNumber: String(Number(number) + 1) }
        expect((await patchSettings({ ...first, registeredName: "" })).status).toBe(400)
        const responses = await Promise.all([
          patchSettings(first), patchSettings({ ...first, registrationNumber: String(Number(number) + 2) }),
        ])
        expect(responses.map(r => r.status).sort()).toEqual([200, 403])
        const owned = await adminDb.from("companies").select("id").eq("owner_user_id", id).throwOnError()
        expect(owned.data).toHaveLength(1)
      } finally {
        const owned = await adminDb.from("companies").select("id").eq("owner_user_id", id).throwOnError()
        for (const row of owned.data ?? []) {
          await adminDb.from("business_profiles").delete().eq("company_id", row.id).throwOnError()
          await adminDb.from("companies").delete().eq("id", row.id).throwOnError()
        }
        await adminDb.from("identities").delete().eq("auth_user_id", id).throwOnError()
      }
    })

    it("rolls back the company if the second insert fails in PostgreSQL", () => {
      // A transaction-local constraint forces a real failure without a persistent test trigger.
      const output = execFileSync("docker", ["exec", "-i", DB_CONTAINER, "psql", "-X", "-U", "postgres",
        "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt"], { encoding: "utf8", input: `
        BEGIN;
        SET LOCAL lock_timeout = '2s';
        ALTER TABLE public.business_profiles ADD CONSTRAINT reject_local_registration
          CHECK (commercial_registration_no <> '${number}') NOT VALID;
        DO $test$
        BEGIN
          PERFORM public.register_account_company('${userA}','${identityA}',false,'${tag}-fail',
            'JURISTIC','${number}',null,null,null,null,null);
          RAISE EXCEPTION 'Expected profile failure';
        EXCEPTION WHEN check_violation THEN
          IF SQLERRM NOT LIKE '%reject_local_registration%' THEN RAISE; END IF;
        END $test$;
        SELECT count(*) FROM public.companies WHERE owner_user_id='${userA}' AND name='${tag}-fail';
        ROLLBACK;
      ` })
      expect(output.trim()).toBe("0")
    })

    it("commits one pending claim under concurrent requests and denies cross-account retries", async () => {
      const responses = await Promise.all([patchSettings(registration), patchSettings(registration)])
      expect(responses.map(r => r.status).sort()).toEqual([200, 409])
      const rows = await createdRows()
      expect(rows).toHaveLength(1)
      const company = rows[0]
      expect(company).toMatchObject({ owner_user_id: userA, type: "REGISTERED", tax_id: number,
        address: registration.registeredAddress, email: registration.contactEmail, phone: registration.contactPhone })
      const profile = await adminDb.from("business_profiles")
        .select("company_id, company_name, legal_status, verified_status, commercial_registration_no")
        .eq("commercial_registration_no", number).single().throwOnError()
      expect(profile.data).toMatchObject({ company_id: company.id, company_name: registration.registeredName,
        commercial_registration_no: number, legal_status: "PENDING", verified_status: false })
      authAs(userB)
      expect((await patchSettings(registration)).status).toBe(409)
      expect((await patchSettings({ company_id: company.id, registeredName: "Other" })).status).toBe(403)
      expect((await (await settings.GET()).json()).companies.map((row: { id: string }) => row.id)).not.toContain(company.id)
      expect(await createdRows()).toEqual(rows)
    })
  })
})
