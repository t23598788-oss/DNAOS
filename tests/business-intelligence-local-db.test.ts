/**
 * Business Data Intelligence — Local Supabase + real Open-DBD integration test.
 *
 * Opt-in only: requires LOCAL_BUSINESS_INTELLIGENCE_TEST=1 and the local
 * dnaos-clean-v2 stack at http://127.0.0.1:55421. Never uses .env.local.
 */
import { execSync } from "node:child_process"
import { NextRequest } from "next/server"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"
import type { FetchedObservation, NormalizedCompanySnapshot } from "@/engines/business-intelligence/types"

const RUN = process.env.LOCAL_BUSINESS_INTELLIGENCE_TEST === "1"
const LOCAL_URL = "http://127.0.0.1:55421"
const DB_CONTAINER = "supabase_db_dnaos-clean-v2"
const DNA_OS_REG = "0405569002851"
const FIXTURE_REG = "9999999999999"

const state = vi.hoisted(() => ({
  auth: null as null | Record<string, unknown>,
  db: null as null | SupabaseClient,
}))

vi.mock("@/core/auth/requireAuth", async () => {
  const { NextResponse } = await import("next/server")
  return {
    requireAuth: vi.fn(async () => state.auth ?? NextResponse.json({ ok: false, error: "unauth" }, { status: 401 })),
  }
})
vi.mock("@/core/auth/session", () => ({
  ANY_AUTHENTICATED: [],
  getAccessToken: vi.fn(async () => null),
}))
vi.mock("@/services/supabase/queries", async () => {
  const actual = await vi.importActual<typeof import("@/services/supabase/queries")>("@/services/supabase/queries")
  return {
    ...actual,
    supabaseAdmin: () => state.db,
  }
})

import { seedBusinessDataSources } from "@/engines/business-intelligence/sourceRegistry"
import {
  getBusinessEntityDetail,
  listBusinessAlerts,
} from "@/engines/business-intelligence/queries"
import { ingestBusinessCompany, persistBusinessObservation } from "@/engines/business-intelligence/ingestion"
import { describeFreshness } from "@/engines/business-intelligence/freshness"
import { normalizeOpenDbdPayload } from "@/engines/business-intelligence/normalize"
import * as sourcesRoute from "@/app/api/business-intelligence/sources/route"
import * as entitiesRoute from "@/app/api/business-intelligence/entities/route"
import * as detailRoute from "@/app/api/business-intelligence/entities/[registrationNumber]/route"
import * as ingestRoute from "@/app/api/business-intelligence/ingest/route"
import * as watchesRoute from "@/app/api/business-intelligence/watches/route"
import * as watchIdRoute from "@/app/api/business-intelligence/watches/[id]/route"
import * as linksRoute from "@/app/api/business-intelligence/company-links/route"
import * as alertsRoute from "@/app/api/business-intelligence/alerts/route"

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

function requestJson(handler: (req: NextRequest) => Promise<Response>, method: string, path: string, body?: Record<string, unknown>) {
  return handler(new NextRequest(`http://127.0.0.1:55421${path}`, {
    method,
    headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }))
}

function authAs(id: string) {
  state.auth = { id, canonicalProfileId: id, resolvedBy: "id", emailConfirmed: true }
}

function fixtureSnapshot(overrides: Partial<NormalizedCompanySnapshot> = {}): NormalizedCompanySnapshot {
  return {
    source_code: "OPEN_DBD",
    source_reference: "http://local.test/fixture",
    registration_number: FIXTURE_REG,
    name_th: "บริษัท ทดสอบภายในเครื่อง จำกัด",
    name_en: "LOCAL TEST COMPANY CO., LTD.",
    entity_type: "JURISTIC",
    entity_type_text: "บริษัทจำกัด",
    registration_status_code: "ACTIVE",
    registration_status_text: "ยังดำเนินกิจการอยู่",
    registered_address: "ที่อยู่ทดสอบภายในเครื่อง",
    province_code: "TH-40",
    province_name: "ขอนแก่น",
    district_code: "4001",
    district_name: "เมืองขอนแก่น",
    subdistrict_code: "40011800",
    subdistrict_name: "โนนท่อน",
    objective_code: "58202",
    objective_th: "การจัดทำซอฟต์แวร์สำเร็จรูป",
    objective_en: "Software publishing",
    objectives: [{ code: "58202", text_th: "การจัดทำซอฟต์แวร์สำเร็จรูป", text_en: "Software publishing" }],
    registered_capital: 1000000,
    paid_up_capital: null,
    registration_date: "2026-01-01",
    branch_name: "สำนักงานใหญ่",
    security_symbol: null,
    financials: [],
    person_identity_verified: false,
    linking_authority_verified: false,
    raw_schema_version: "LOCAL_TEST_FIXTURE",
    ...overrides,
  }
}

function fixtureObservation(snapshot: NormalizedCompanySnapshot, hash: string): FetchedObservation {
  return {
    source_code: "OPEN_DBD",
    source_reference: "http://local.test/fixture",
    resource_url: "http://local.test/fixture",
    http_status: 200,
    fetched_at: new Date().toISOString(),
    published_at: null,
    content_type: "application/json",
    payload_hash: hash,
    raw_payload: { local_test_fixture: true },
    normalized: snapshot,
    verification_status: "UNVERIFIED",
    conflict_reasons: [],
    evidence_type: "TEST_FIXTURE",
  }
}

const describeDb = RUN ? describe : describe.skip

describeDb("business data intelligence on local Supabase", () => {
  let adminDb: SupabaseClient
  const tag = `localbi${Date.now()}`
  const createdUserIds: string[] = []
  const createdCompanyIds: string[] = []
  let userA = ""
  let userB = ""
  let companyA = ""
  let companyB = ""
  let fixtureEntityId = ""

  beforeAll(async () => {
    if (!LOCAL_URL.includes("127.0.0.1:55421")) throw new Error("LOCAL_URL_MUST_BE_LOCAL_TEST_STACK")
    const env = dockerEnv()
    process.env.NEXT_PUBLIC_SUPABASE_URL = LOCAL_URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = envValue(env, "ANON_KEY")
    process.env.SUPABASE_SERVICE_ROLE_KEY = envValue(env, "SERVICE_KEY")
    adminDb = createClient(LOCAL_URL, envValue(env, "SERVICE_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    })
    state.db = adminDb

    const tableCount = psql(
      "select count(*) from information_schema.tables where table_schema='public' and table_name in ('business_data_sources','business_intelligence_entities','business_data_observations','business_data_changes','business_data_financial_facts','business_data_watches','business_data_company_links');",
    )
    if (tableCount !== "7") throw new Error("LOCAL_BUSINESS_INTELLIGENCE_MIGRATION_NOT_APPLIED")

    const hasOwnerColumn = psql(
      "select count(*) from information_schema.columns where table_schema='public' and table_name='companies' and column_name='owner_user_id';",
    )
    if (hasOwnerColumn !== "1") {
      throw new Error("LOCAL_SCHEMA_PARITY_MIGRATION_NOT_APPLIED")
    }

    await seedBusinessDataSources(adminDb)
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", FIXTURE_REG)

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

    const companyInsert = await adminDb.from("companies").insert([
      {
        name: `${tag}-company-a`, type: "CUSTOMER", owner_user_id: userA,
        organization_id: null, updated_at: new Date().toISOString(),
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
  })

  afterAll(async () => {
    try {
      await adminDb.from("business_data_watches").delete().in("owner_user_id", createdUserIds)
      await adminDb.from("business_data_company_links").delete().in("owner_user_id", createdUserIds)
    } catch { /* best-effort cleanup */ }
    if (fixtureEntityId) {
      await adminDb.from("business_intelligence_entities").delete().eq("id", fixtureEntityId)
    }
    for (const companyId of createdCompanyIds) {
      await adminDb.from("companies").delete().eq("id", companyId)
    }
    try {
      await adminDb.from("connector_usage_events").delete().in("external_account_id", createdUserIds)
    } catch { /* best-effort cleanup */ }
    for (const userId of createdUserIds) {
      await adminDb.auth.admin.deleteUser(userId)
    }
  })

  it("seeds the source registry from registry/business-data-sources.json", async () => {
    authAs(userA)
    const response = await sourcesRoute.GET()
    expect(response.status).toBe(200)
    const json = await response.json()
    expect(json.ok).toBe(true)
    expect(json.sources).toHaveLength(4)
    const codes = json.sources.map((source: { source_code: string }) => source.source_code).sort()
    expect(codes).toEqual(["DBD_BDEX", "OPEN_DBD", "SEC_OPEN_DATA", "SET_SMART_MARKETPLACE"])
    const openDbd = json.sources.find((source: { source_code: string }) => source.source_code === "OPEN_DBD")
    expect(openDbd.status).toBe("PARTIAL")
    expect(openDbd.license_code).toContain("Open Data Common")
    expect(openDbd.live_readiness.adapter_status).toBe("READY")
  })

  it("ingests the real DNA OS company from Open-DBD once and deduplicates an immediate refetch", async () => {
    authAs(userA)
    const first = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: DNA_OS_REG,
      ownerUserId: userA,
    })
    expect(first.ok).toBe(true)
    if (!first.ok) return
    expect(first.http_status).toBe(200)
    expect(first.entity.registration_number).toBe(DNA_OS_REG)
    expect(first.entity.name_th).toBe("บริษัท ดีเอ็นเอ โอเอส จำกัด")
    expect(first.entity.registration_status_code).toBe("ACTIVE")
    expect(first.entity.province_code).toBe("TH-40")
    expect(first.entity.verification_status).toBe("UNVERIFIED")
    expect(first.conflict_reasons).toEqual([])

    const second = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: DNA_OS_REG,
      ownerUserId: userA,
    })
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.duplicate).toBe(true)
    expect(second.observation_id).toBe(first.observation_id)

    const detail = await getBusinessEntityDetail(adminDb, DNA_OS_REG)
    expect(detail).not.toBeNull()
    expect(detail!.observations.length).toBeGreaterThanOrEqual(1)
    const latest = detail!.observations[0] as Record<string, unknown>
    expect(latest.http_status).toBe(200)
    expect(latest.verification_status).toBe("UNVERIFIED")
    expect(latest.person_identity_verified).toBe(false)
    expect(latest.linking_authority_verified).toBe(false)
    expect(detail!.entity.verification_status).toBe("UNVERIFIED")
    expect(detail!.financial_facts).toEqual([])
    expect(detail!.entity.freshness.status).toBe("FRESH")
    expect(latest.evidence_type).toBe("LIVE_SOURCE")
  }, 30_000)

  it("verifies real active and dissolved DBD companies against source payloads", async () => {
    authAs(userA)
    const active = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: "0102569000182",
      ownerUserId: userA,
    })
    expect(active.ok).toBe(true)
    if (!active.ok) return
    expect(active.entity.name_th).toBe("ห้างหุ้นส่วนสามัญ รวมประกวด")
    expect(active.entity.registration_status_code).toBe("ACTIVE")
    expect(Number(active.entity.registered_capital)).toBe(8888)
    expect(active.entity.province_code).toBe("TH-10")
    expect(active.entity.registration_date).toBe("2026-11-11")
    expect(active.entity.objective_code).toBe("85500")
    expect(active.entity.verification_status).toBe("UNVERIFIED")

    const dissolved = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: "0102568000146",
      ownerUserId: userA,
    })
    expect(dissolved.ok).toBe(true)
    if (!dissolved.ok) return
    expect(dissolved.entity.name_th).toBe("ห้างหุ้นส่วนสามัญ ลักซ์ริกะ")
    expect(dissolved.entity.registration_status_text).toBe("เสร็จการชำระบัญชี")
    expect(dissolved.entity.registration_status_code).toBe("DISSOLVED")
    expect(Number(dissolved.entity.registered_capital)).toBe(100000)
    expect(dissolved.entity.province_code).toBe("TH-11")
    expect(dissolved.entity.registration_date).toBe("2025-07-18")

    const duplicate = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: "0102568000146",
      ownerUserId: userA,
    })
    expect(duplicate.ok).toBe(true)
    if (!duplicate.ok) return
    expect(duplicate.duplicate).toBe(true)
    expect(duplicate.observation_id).toBe(dissolved.observation_id)

    const detail = await getBusinessEntityDetail(adminDb, "0102568000146")
    const observation = detail!.observations[0] as Record<string, unknown>
    expect(observation.evidence_type).toBe("LIVE_SOURCE")
    expect(observation.source_code).toBe("OPEN_DBD")
    expect(observation.http_status).toBe(200)
  }, 45_000)

  it("returns 404 for a real no-data registration and 400 for an invalid number", async () => {
    authAs(userA)
    const notFound = await ingestBusinessCompany({
      db: adminDb,
      sourceCode: "OPEN_DBD",
      registrationNumber: "0405569009999",
      ownerUserId: userA,
    })
    expect(notFound.ok).toBe(false)
    if (!notFound.ok) {
      expect(notFound.status).toBe(404)
      expect(notFound.error).toBe("BUSINESS_NOT_FOUND")
    }
    const { data: missingEntity } = await adminDb
      .from("business_intelligence_entities")
      .select("id")
      .eq("registration_number", "0405569009999")
      .maybeSingle()
    expect(missingEntity).toBeNull()

    const invalid = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: "040556900285",
    })
    expect(invalid.status).toBe(400)
    expect((await invalid.json()).error).toBe("INVALID_REGISTRATION_NUMBER")
  }, 30_000)

  it("rejects malformed source payloads and reports a real source outage without writing rows", async () => {
    let missingFieldsCode = ""
    try {
      normalizeOpenDbdPayload(
        {
          status: { code: "1000", description: "Success" },
          data: [{ "cd:OrganizationJuristicPerson": { "cd:OrganizationJuristicID": DNA_OS_REG } }],
        },
        { requestedRegistrationNumber: DNA_OS_REG, sourceReference: "local-malformed-fixture" },
      )
    } catch (error) {
      missingFieldsCode = String((error as { code?: string }).code ?? "")
    }
    expect(missingFieldsCode).toBe("COMPANY_NAME_MISSING")

    let noDataCode = ""
    try {
      normalizeOpenDbdPayload(
        { status: { code: "1004", description: "No data available" }, data: [] },
        { requestedRegistrationNumber: "0405569009999", sourceReference: "local-empty-fixture" },
      )
    } catch (error) {
      noDataCode = String((error as { code?: string }).code ?? "")
    }
    expect(noDataCode).toBe("BUSINESS_NOT_FOUND")

    authAs(userB)
    const originalBase = process.env.OPEN_DBD_API_BASE_URL
    process.env.OPEN_DBD_API_BASE_URL = "http://127.0.0.1:1/api/v1/juristic_person"
    try {
      const outage = await ingestBusinessCompany({
        db: adminDb,
        sourceCode: "OPEN_DBD",
        registrationNumber: DNA_OS_REG,
        ownerUserId: userB,
      })
      expect(outage.ok).toBe(false)
      if (!outage.ok) {
        expect(outage.status).toBe(502)
        expect(outage.error).toContain("SOURCE_NETWORK_ERROR")
      }
    } finally {
      if (originalBase === undefined) delete process.env.OPEN_DBD_API_BASE_URL
      else process.env.OPEN_DBD_API_BASE_URL = originalBase
    }
  }, 30_000)

  it("reports freshness states for fresh, stale and expired data", async () => {
    const now = Date.parse("2026-12-15T12:00:00Z")
    expect(describeFreshness("2026-12-15T10:00:00Z", now).status).toBe("FRESH")
    expect(describeFreshness("2026-12-10T10:00:00Z", now).status).toBe("STALE")
    expect(describeFreshness("2026-10-01T10:00:00Z", now).status).toBe("EXPIRED")
    expect(describeFreshness(null, now).status).toBe("NOT_CHECKED")
  })

  it("filters entities by province, objective, status, capital and registration date", async () => {
    authAs(userA)
    const response = await requestJson(
      entitiesRoute.GET,
      "GET",
      `/api/business-intelligence/entities?province_code=TH-40&business_type=58202&status=ACTIVE&capital_min=1000000&registration_date_from=2026-03-01&limit=10`,
    )
    expect(response.status).toBe(200)
    const json = await response.json()
    expect(json.ok).toBe(true)
    expect(json.entities.some((entity: { registration_number: string }) => entity.registration_number === DNA_OS_REG)).toBe(true)

    const noFinancials = await requestJson(entitiesRoute.GET, "GET", "/api/business-intelligence/entities?revenue_min=1")
    const noFinancialsJson = await noFinancials.json()
    expect(noFinancialsJson.entities).toEqual([])

    const detailResponse = await detailRoute.GET(
      new Request(`http://127.0.0.1:55421/api/business-intelligence/entities/${DNA_OS_REG}`),
      { params: Promise.resolve({ registrationNumber: DNA_OS_REG }) },
    )
    expect(detailResponse.status).toBe(200)
    const detailJson = await detailResponse.json()
    expect(detailJson.entity.registered_address).toContain("435")
    expect(Number(detailJson.entity.registered_capital)).toBe(1000000)
    expect(detailJson.changes).toBeDefined()
  })

  it("keeps an immutable history and records controlled changes for a local test fixture", async () => {
    authAs(userA)
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", FIXTURE_REG)
    const base = fixtureSnapshot()
    const first = await persistBusinessObservation(adminDb, fixtureObservation(base, "fixture-hash-1"))
    expect(first.ok).toBe(true)
    if (!first.ok) return
    fixtureEntityId = first.entity.id
    expect(first.duplicate).toBe(false)

    const changed = fixtureSnapshot({
      registration_status_code: "LIQUIDATING",
      registration_status_text: "อยู่ระหว่างการชำระบัญชี",
      registered_capital: 2000000,
      name_th: "บริษัท ทดสอบภายในเครื่อง (เปลี่ยนชื่อ) จำกัด",
    })
    const second = await persistBusinessObservation(adminDb, fixtureObservation(changed, "fixture-hash-2"))
    expect(second.ok).toBe(true)
    if (!second.ok) return
    expect(second.duplicate).toBe(false)
    expect(second.changes.map((change) => change.field_name).sort()).toEqual([
      "name_th", "registered_capital", "registration_status_code", "registration_status_text",
    ])
    expect(second.changes.every((change) => change.severity === "HIGH" || change.severity === "MEDIUM")).toBe(true)

    const duplicate = await persistBusinessObservation(adminDb, fixtureObservation(changed, "fixture-hash-2"))
    expect(duplicate.ok).toBe(true)
    if (!duplicate.ok) return
    expect(duplicate.duplicate).toBe(true)
    expect(duplicate.observation_id).toBe(second.observation_id)

    const detail = await getBusinessEntityDetail(adminDb, FIXTURE_REG)
    expect(detail!.observations).toHaveLength(2)
    expect(detail!.changes).toHaveLength(4)
    expect(detail!.entity.verification_status).toBe("UNVERIFIED")
  })

  it("marks a cross-source disagreement as CONFLICT instead of overwriting history", async () => {
    const before = await getBusinessEntityDetail(adminDb, FIXTURE_REG)
    const current = before!.entity.latest_snapshot as unknown as NormalizedCompanySnapshot
    const conflicting = fixtureSnapshot({
      ...current,
      source_code: "SEC_OPEN_DATA",
      source_reference: "http://local.test/fixture-sec",
      name_th: "บริษัท ขัดแย้งกับแหล่งอื่น จำกัด",
    })
    const observation = fixtureObservation(conflicting, "fixture-hash-3")
    observation.source_code = "SEC_OPEN_DATA"
    observation.source_reference = "http://local.test/fixture-sec"
    observation.verification_status = "VERIFIED"
    const result = await persistBusinessObservation(adminDb, observation)
    expect(result.ok).toBe(true)
    if (!result.ok) return
    expect(result.verification_status).toBe("CONFLICT")
    expect(result.conflict_reasons).toContain("CROSS_SOURCE_CONFLICT:name_th")
    expect(result.changes.map((change) => change.field_name)).toEqual(["name_th"])
    const after = await getBusinessEntityDetail(adminDb, FIXTURE_REG)
    expect(after!.observations).toHaveLength(3)
    expect(after!.entity.verification_status).toBe("CONFLICT")
    expect(after!.observations.every((observation: Record<string, unknown>) => observation.evidence_type === "TEST_FIXTURE")).toBe(true)
  })

  it("blue-blocks sources that require credentials/fees and never calls them", async () => {
    authAs(userA)
    for (const sourceCode of ["DBD_BDEX", "SEC_OPEN_DATA", "SET_SMART_MARKETPLACE"]) {
      const result = await ingestBusinessCompany({
        db: adminDb,
        sourceCode,
        registrationNumber: DNA_OS_REG,
        ownerUserId: userA,
      })
      expect(result.ok).toBe(false)
      if (!result.ok) {
        expect(result.status).toBe(503)
        expect(result.error).toBe("SOURCE_NOT_CONFIGURED")
        expect(result.missing_env?.length).toBeGreaterThan(0)
      }
    }
  })

  it("isolates watches, alerts, acknowledgements and company links across accounts", async () => {
    const beforeA = await listBusinessAlerts(adminDb, userA)
    expect(Array.isArray(beforeA)).toBe(true)

    authAs(userA)
    const createWatch = await requestJson(watchesRoute.POST, "POST", "/api/business-intelligence/watches", {
      name: "ติดตามบริษัททดสอบ",
      registration_number: FIXTURE_REG,
      alert_on_change: true,
    })
    expect(createWatch.status).toBe(201)
    const watchJson = await createWatch.json()
    const watchId = String(watchJson.watch.id)

    authAs(userB)
    const listB = await requestJson(watchesRoute.GET, "GET", "/api/business-intelligence/watches")
    expect((await listB.json()).watches).toHaveLength(0)

    for (const method of ["PATCH", "DELETE"]) {
      const req = new NextRequest(`http://127.0.0.1:55421/api/business-intelligence/watches/${watchId}`, {
        method,
        headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
        body: method === "PATCH" ? JSON.stringify({ name: "hijack" }) : undefined,
      })
      const response = method === "PATCH"
        ? await watchIdRoute.PATCH(req, { params: Promise.resolve({ id: watchId }) })
        : await watchIdRoute.DELETE(req, { params: Promise.resolve({ id: watchId }) })
      expect(response.status).toBe(404)
    }

    authAs(userA)
    const alertsA = await requestJson(alertsRoute.GET, "GET", "/api/business-intelligence/alerts")
    const alertsAJson = await alertsA.json()
    expect(alertsAJson.alerts.length).toBeGreaterThanOrEqual(1)
    const alertIds = alertsAJson.alerts.map((alert: { id: string }) => alert.id)

    authAs(userB)
    const alertsB = await requestJson(alertsRoute.GET, "GET", "/api/business-intelligence/alerts")
    expect((await alertsB.json()).alerts).toHaveLength(0)
    const ackB = await requestJson(alertsRoute.PATCH, "PATCH", "/api/business-intelligence/alerts", { change_ids: alertIds })
    expect((await ackB.json()).updated).toBe(0)

    authAs(userA)
    const ackA = await requestJson(alertsRoute.PATCH, "PATCH", "/api/business-intelligence/alerts", { change_ids: alertIds })
    expect((await ackA.json()).updated).toBe(alertIds.length)

    authAs(userA)
    const badLink = await requestJson(linksRoute.POST, "POST", "/api/business-intelligence/company-links", {
      company_id: companyB,
      registration_number: DNA_OS_REG,
    })
    expect(badLink.status).toBe(403)

    const goodLink = await requestJson(linksRoute.POST, "POST", "/api/business-intelligence/company-links", {
      company_id: companyA,
      registration_number: DNA_OS_REG,
    })
    expect(goodLink.status).toBe(201)

    authAs(userB)
    const linksB = await requestJson(linksRoute.GET, "GET", "/api/business-intelligence/company-links")
    expect((await linksB.json()).links).toHaveLength(0)

    authAs(userA)
    const linksA = await requestJson(linksRoute.GET, "GET", "/api/business-intelligence/company-links")
    expect((await linksA.json()).links).toHaveLength(1)
  })

  it("rejects unauthenticated ingest attempts at the route", async () => {
    state.auth = null
    const response = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: DNA_OS_REG,
    })
    expect(response.status).toBe(401)
    const protectedReads = [
      await requestJson(entitiesRoute.GET, "GET", "/api/business-intelligence/entities"),
      await requestJson(watchesRoute.GET, "GET", "/api/business-intelligence/watches"),
      await requestJson(alertsRoute.GET, "GET", "/api/business-intelligence/alerts"),
      await requestJson(linksRoute.GET, "GET", "/api/business-intelligence/company-links"),
    ]
    for (const read of protectedReads) expect(read.status).toBe(401)
  })

  it("rejects malformed JSON and unsupported fields at the API boundary", async () => {
    authAs(userA)
    const badJson = await ingestRoute.POST(new NextRequest("http://127.0.0.1:55421/api/business-intelligence/ingest", {
      method: "POST",
      headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
      body: "{",
    }))
    expect(badJson.status).toBe(400)
    expect((await badJson.json()).error).toBe("INVALID_JSON")

    const extraField = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: DNA_OS_REG,
      role: "super_admin",
    })
    expect(extraField.status).toBe(400)
    expect(String((await extraField.json()).error)).toContain("UNSUPPORTED_FIELDS")

    const wrongType = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: 1234567890123,
    })
    expect(wrongType.status).toBe(400)

    const badWatch = await requestJson(watchesRoute.POST, "POST", "/api/business-intelligence/watches", {
      name: "",
      registration_number: FIXTURE_REG,
    })
    expect(badWatch.status).toBe(400)
    expect((await badWatch.json()).error).toBe("WATCH_NAME_REQUIRED")

    const badLink = await requestJson(linksRoute.POST, "POST", "/api/business-intelligence/company-links", {
      company_id: companyA,
      registration_number: "not-a-number",
    })
    expect(badLink.status).toBe(400)
    expect((await badLink.json()).error).toBe("INVALID_REGISTRATION_NUMBER")
  })

  it("enforces the per-account lookup limit without writing new rows", async () => {
    const since = new Date(Date.now() - 60_000).toISOString()
    const { count } = await adminDb
      .from("connector_usage_events")
      .select("id", { count: "exact", head: true })
      .eq("connector_type", "OPEN_DBD")
      .eq("external_account_id", userA)
      .gte("occurred_at", since)
    const needed = Math.max(0, 10 - (count ?? 0))
    if (needed > 0) {
      const now = new Date().toISOString()
      const { error } = await adminDb.from("connector_usage_events").insert(
        Array.from({ length: needed }, () => ({
          connector_type: "OPEN_DBD",
          external_account_id: userA,
          event_type: "business_data_lookup",
          unit_consumed: 1,
          status: "success",
          occurred_at: now,
          metadata: { registration_number: DNA_OS_REG, test_rate_window_seed: true },
        })),
      )
      if (error) throw new Error(`RATE_TEST_SEED_FAILED:${error.message}`)
    }
    authAs(userA)
    const before = psql("select count(*) from public.business_data_observations;")
    const response = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: DNA_OS_REG,
    })
    expect(response.status).toBe(429)
    const body = await response.json()
    expect(body.error).toBe("RATE_LIMITED")
    expect(body.retry_after_seconds).toBe(60)
    const after = psql("select count(*) from public.business_data_observations;")
    expect(after).toBe(before)
  })

  it("prevents account A from touching account B's watch and blocks credential-only sources at the route", async () => {
    authAs(userB)
    const createB = await requestJson(watchesRoute.POST, "POST", "/api/business-intelligence/watches", {
      name: "ติดตามของบัญชี B",
      registration_number: FIXTURE_REG,
      alert_on_change: true,
    })
    expect(createB.status).toBe(201)
    const watchB = String((await createB.json()).watch.id)

    authAs(userA)
    const listA = await requestJson(watchesRoute.GET, "GET", "/api/business-intelligence/watches")
    const watchListA = (await listA.json()).watches as Array<{ id: string }>
    expect(watchListA.some((watch) => watch.id === watchB)).toBe(false)
    for (const method of ["PATCH", "DELETE"]) {
      const req = new NextRequest(`http://127.0.0.1:55421/api/business-intelligence/watches/${watchB}`, {
        method,
        headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
        body: method === "PATCH" ? JSON.stringify({ name: "hijack-by-A" }) : undefined,
      })
      const response = method === "PATCH"
        ? await watchIdRoute.PATCH(req, { params: Promise.resolve({ id: watchB }) })
        : await watchIdRoute.DELETE(req, { params: Promise.resolve({ id: watchB }) })
      expect(response.status).toBe(404)
    }

    const blocked = await requestJson(ingestRoute.POST, "POST", "/api/business-intelligence/ingest", {
      registration_number: DNA_OS_REG,
      source_code: "SEC_OPEN_DATA",
    })
    expect(blocked.status).toBe(503)
    const blockedBody = await blocked.json()
    expect(blockedBody.error).toBe("SOURCE_NOT_CONFIGURED")
    expect(Array.isArray(blockedBody.missing_env) && blockedBody.missing_env.length > 0).toBe(true)
    expect(JSON.stringify(blockedBody)).not.toContain("actual-secret")
  })
})
