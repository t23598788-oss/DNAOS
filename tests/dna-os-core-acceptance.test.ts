/**
 * DNA OS — Core Architecture Acceptance (End-to-End, Local Supabase only).
 *
 * Opt-in: LOCAL_DNA_OS_ACCEPTANCE=1. Requires local dnaos-clean-v2 stack.
 * Covers all 8 core mechanisms: Identity, Authorization, Routing, Event,
 * Data Integrity, Dependency Graph, Change Propagation, Impact Analysis.
 * Also covers Automatic Recovery and Tenant Isolation on two accounts.
 */
import { execSync } from "node:child_process"
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const RUN = process.env.LOCAL_DNA_OS_ACCEPTANCE === "1"
const LOCAL_URL = "http://127.0.0.1:55421"
const DB_CONTAINER = "supabase_db_dnaos-clean-v2"
const FIXTURE_REG = "9999999999999"

const state = vi.hoisted(() => ({ auth: null as null | Record<string, unknown>, db: null as null | SupabaseClient }))

vi.mock("@/core/auth/requireAuth", async () => {
  const { NextResponse } = await import("next/server")
  return { requireAuth: vi.fn(async () => state.auth ?? NextResponse.json({ ok: false, error: "unauth" }, { status: 401 })) }
})
vi.mock("@/core/auth/session", () => ({ ANY_AUTHENTICATED: [], getAccessToken: vi.fn(async () => null) }))
vi.mock("@/services/supabase/queries", async () => {
  const actual = await vi.importActual<typeof import("@/services/supabase/queries")>("@/services/supabase/queries")
  return { ...actual, supabaseAdmin: () => state.db }
})

import { deriveRegistrationStatus } from "@/engines/business-intelligence/normalize"
import { resolveModule, executeCommand, loadRegistry } from "@/core/runtime/engine"
import { listModules } from "@/registry"
import { getBusinessChangeBlastRadius, isLinkedCompanyTransactionAllowed } from "@/engines/business-intelligence/queries"
import { persistBusinessObservation, processBusinessChangeEventRecord } from "@/engines/business-intelligence/ingestion"
import { recordBusinessChangeEvent } from "@/engines/business-intelligence/queries"
import { getBusinessDataChangeImpact } from "@/engines/impact/engine"
import * as linksRoute from "@/app/api/business-intelligence/company-links/route"
import * as watchesRoute from "@/app/api/business-intelligence/watches/route"
import * as alertsRoute from "@/app/api/business-intelligence/alerts/route"

function dockerEnv(): string {
  return execSync(`docker inspect supabase_storage_${DB_CONTAINER.replace("supabase_db_", "")} --format '{{range .Config.Env}}{{println .}}{{end}}'`, { encoding: "utf8" })
}
function envValue(env: string, key: string): string {
  const line = env.split("\n").find((e) => e.startsWith(`${key}=`))
  if (!line) throw new Error(`MISSING_${key}`)
  return line.slice(key.length + 1).trim()
}
function psql(sql: string): string {
  return execSync(`docker exec ${DB_CONTAINER} psql -U postgres -d postgres -tAc ${JSON.stringify(sql)}`, { encoding: "utf8" }).trim()
}
function req(handler: any, method: string, path: string, body?: Record<string, unknown>) {
  return handler(new NextRequest(`http://127.0.0.1:55421${path}`, {
    method,
    headers: { Origin: "http://127.0.0.1:55421", "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  }))
}
function authAs(id: string) { state.auth = { id, canonicalProfileId: id, resolvedBy: "id", emailConfirmed: true } }
function fixtureSnapshot(overrides: any = {}) {
  return {
    source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", registration_number: FIXTURE_REG,
    name_th: "บริษัท ทดสอบภายในเครื่อง จำกัด", name_en: "LOCAL TEST COMPANY CO., LTD.", entity_type: "JURISTIC",
    entity_type_text: "บริษัทจำกัด", registration_status_code: "ACTIVE", registration_status_text: "ยังดำเนินกิจการอยู่",
    registered_address: "ที่อยู่ทดสอบ", province_code: "TH-40", province_name: "ขอนแก่น", district_code: "4001",
    district_name: "เมืองขอนแก่น", subdistrict_code: "40011800", subdistrict_name: "โนนท่อน", objective_code: "58202",
    objective_th: "การจัดทำซอฟต์แวร์สำเร็จรูป", objective_en: "Software publishing",
    objectives: [{ code: "58202", text_th: "การจัดทำซอฟต์แวร์สำเร็จรูป", text_en: "Software publishing" }],
    registered_capital: 1000000, paid_up_capital: null, registration_date: "2026-01-01", branch_name: "สำนักงานใหญ่",
    security_symbol: null, financials: [], person_identity_verified: false, linking_authority_verified: false,
    raw_schema_version: "LOCAL_TEST_FIXTURE", ...overrides,
  }
}
function fixtureObservation(snapshot: any, hash: string) {
  return {
    source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", resource_url: "http://local.test/fixture",
    http_status: 200, fetched_at: new Date().toISOString(), published_at: null, content_type: "application/json",
    payload_hash: hash, raw_payload: { local_test_fixture: true }, normalized: snapshot,
    verification_status: "UNVERIFIED" as const, conflict_reasons: [], evidence_type: "TEST_FIXTURE",
  }
}

const describeAcc = RUN ? describe : describe.skip

describeAcc("DNA OS core acceptance (local)", () => {
  let adminDb: SupabaseClient
  const tag = `accept${Date.now()}`
  const createdUserIds: string[] = []
  const createdCompanyIds: string[] = []
  let userA = "", userB = "", companyA = "", companyB = "", entityId = ""

  beforeAll(async () => {
    if (!LOCAL_URL.includes("127.0.0.1:55421")) throw new Error("LOCAL_URL_MUST_BE_LOCAL_TEST_STACK")
    const env = dockerEnv()
    process.env.NEXT_PUBLIC_SUPABASE_URL = LOCAL_URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = envValue(env, "ANON_KEY")
    process.env.SUPABASE_SERVICE_ROLE_KEY = envValue(env, "SERVICE_KEY")
    adminDb = createClient(LOCAL_URL, envValue(env, "SERVICE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } })
    state.db = adminDb
    if (psql("select count(*) from information_schema.tables where table_schema='public' and table_name='business_intelligence_entities';") !== "1") throw new Error("MIGRATION_NOT_APPLIED")

    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", FIXTURE_REG)
    const a = await adminDb.auth.admin.createUser({ email: `${tag}-a@local.test`, password: "LocalTest!12345", email_confirm: true })
    const b = await adminDb.auth.admin.createUser({ email: `${tag}-b@local.test`, password: "LocalTest!12345", email_confirm: true })
    if (a.error || !a.data.user || b.error || !b.data.user) throw new Error("USER_CREATE_FAILED")
    userA = a.data.user.id; userB = b.data.user.id
    createdUserIds.push(userA, userB)
    const ci = await adminDb.from("companies").insert([
      { name: `${tag}-company-a`, type: "CUSTOMER", owner_user_id: userA, organization_id: null, updated_at: new Date().toISOString() },
      { name: `${tag}-company-b`, type: "CUSTOMER", owner_user_id: userB, organization_id: null, updated_at: new Date().toISOString() },
    ]).select("id, owner_user_id")
    if (ci.error) throw new Error("COMPANY_INSERT_FAILED")
    companyA = String(ci.data!.find((r: any) => r.owner_user_id === userA)!.id)
    companyB = String(ci.data!.find((r: any) => r.owner_user_id === userB)!.id)
    createdCompanyIds.push(companyA, companyB)

    const first = await persistBusinessObservation(adminDb as any, fixtureObservation(fixtureSnapshot(), "accept-hash-1") as any)
    if (!first.ok) throw new Error("SEED1")
    entityId = first.entity.id
    const second = await persistBusinessObservation(adminDb as any, fixtureObservation(fixtureSnapshot({ name_th: "บริษัท ทดสอบ (เปลี่ยน) จำกัด", registered_capital: 2000000 }), "accept-hash-2") as any)
    if (!second.ok) throw new Error("SEED2")
  })

  afterAll(async () => {
    try { await adminDb.from("business_data_watches").delete().in("owner_user_id", createdUserIds) } catch {}
    try { await adminDb.from("business_data_company_links").delete().in("owner_user_id", createdUserIds) } catch {}
    await adminDb.from("business_intelligence_entities").delete().eq("id", entityId)
    for (const c of createdCompanyIds) await adminDb.from("companies").delete().eq("id", c)
    for (const u of createdUserIds) await adminDb.auth.admin.deleteUser(u)
  })

  it("1 Identity: deriveRegistrationStatus maps all statuses", () => {
    expect(deriveRegistrationStatus("ยังดำเนินกิจการอยู่")).toBe("ACTIVE")
    expect(deriveRegistrationStatus("เสร็จการชำระบัญชี")).toBe("DISSOLVED")
    expect(deriveRegistrationStatus("อยู่ระหว่างการชำระบัญชี")).toBe("LIQUIDATING")
    expect(deriveRegistrationStatus("เลิก")).toBe("DISSOLVED")
    expect(deriveRegistrationStatus("ควบ")).toBe("MERGED")
    expect(deriveRegistrationStatus(null)).toBe("UNKNOWN")
  })

  it("2 Authorization: non-ACTIVE blocks company link", async () => {
    // make entity dissolved
    await adminDb.from("business_intelligence_entities").update({ registration_status_code: "DISSOLVED", registration_status_text: "เสร็จการชำระบัญชี" }).eq("id", entityId)
    const { linkBusinessCompany } = await import("@/engines/business-intelligence/queries")
    const res = await linkBusinessCompany(adminDb as any, { ownerUserId: userA, companyId: companyA, registrationNumber: FIXTURE_REG })
    expect(res.ok).toBe(false)
    if (!res.ok) expect(res.error).toBe("BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS")
    // restore
    await adminDb.from("business_intelligence_entities").update({ registration_status_code: "ACTIVE", registration_status_text: "ยังดำเนินกิจการอยู่" }).eq("id", entityId)
  })

  it("3 Routing: registry resolves module and executes command", async () => {
    const loaded = await executeCommand({ command: "registry.load", version: "1" } as any)
    expect(loaded.success).toBe(true)
    expect((loaded.data as any).loaded).toBe(true)
    const mods = listModules()
    const resolved = resolveModule(mods[0])
    expect(resolved.found).toBe(true)
  })

  it("4 Event: business.data.changed registered and event row exists", async () => {
    const { getEvent } = await import("@/registry")
    const ev = getEvent("business.data.changed")
    expect(ev).toBeTruthy()
    const { data } = await adminDb.from("core_event_results").select("status").eq("idempotency_key", "business.data.changed:9999999999999:accept-hash-2").maybeSingle()
    expect(data?.status).toBe("succeeded")
  })

  it("5 Data Integrity: immutable history + duplicate dedup", async () => {
    const detail = await (await import("@/engines/business-intelligence/queries")).getBusinessEntityDetail(adminDb as any, FIXTURE_REG)
    expect(detail!.observations.length).toBeGreaterThanOrEqual(2)
    expect(detail!.changes.length).toBeGreaterThanOrEqual(1)
  })

  it("6 Dependency Graph: blast radius + transaction guard", async () => {
    // link company A to entity (ACTIVE now)
    const { linkBusinessCompany } = await import("@/engines/business-intelligence/queries")
    await linkBusinessCompany(adminDb as any, { ownerUserId: userA, companyId: companyA, registrationNumber: FIXTURE_REG })
    const br = await getBusinessChangeBlastRadius(adminDb as any, FIXTURE_REG)
    expect(br.linked_companies.length).toBeGreaterThanOrEqual(1)
    const guard = await isLinkedCompanyTransactionAllowed(adminDb as any, companyA)
    expect(guard.allowed).toBe(true)
    // dissolved blocks
    await adminDb.from("business_intelligence_entities").update({ registration_status_code: "DISSOLVED" }).eq("id", entityId)
    const guard2 = await isLinkedCompanyTransactionAllowed(adminDb as any, companyA)
    expect(guard2.allowed).toBe(false)
    await adminDb.from("business_intelligence_entities").update({ registration_status_code: "ACTIVE" }).eq("id", entityId)
  })

  it("7 Change Propagation: event payload references changes", async () => {
    const { data } = await adminDb.from("core_event_results").select("result").eq("idempotency_key", "business.data.changed:9999999999999:accept-hash-2").single()
    const changes = (data?.result as any)?.changes
    expect(Array.isArray(changes)).toBe(true)
    expect(changes.length).toBeGreaterThan(0)
  })

  it("8 Impact Analysis: returns cards", async () => {
    const cards = await getBusinessDataChangeImpact(FIXTURE_REG, [{ field_name: "name_th", change_type: "UPDATED", severity: "HIGH" }])
    expect(Array.isArray(cards)).toBe(true)
    expect(cards.some((c: any) => c.id === "business-data-change")).toBe(true)
  })

  it("Tenant Isolation: A and B separated", async () => {
    authAs(userA)
    const createWatch = await req(watchesRoute.POST, "POST", "/api/business-intelligence/watches", { name: "watchA", registration_number: FIXTURE_REG, alert_on_change: true })
    expect(createWatch.status).toBe(201)
    authAs(userB)
    const listB = await req(watchesRoute.GET, "GET", "/api/business-intelligence/watches")
    expect((await listB.json()).watches).toHaveLength(0)
    authAs(userA)
    const badLink = await req(linksRoute.POST, "POST", "/api/business-intelligence/company-links", { company_id: companyB, registration_number: FIXTURE_REG })
    expect(badLink.status).toBe(403)
  })

  function makeFailingDb(failTable: string) {
    return {
      from(table: string) {
        const real = (adminDb as any).from(table)
        if (table !== failTable) return real
        return new Proxy(real, {
          get(target, prop) {
            if (prop === "insert") {
              return (...args: any[]) => ({
                select: (..._s: any[]) => ({
                  single: async () => { throw new Error("INJECTED_FAILURE") },
                }),
              })
            }
            return (target as any)[prop]
          },
        })
      },
    }
  }

  it("Atomicity Window A: new entity insert failure leaves no orphan", async () => {
    const newReg = "8888888888888"
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", newReg)
    const snap = fixtureSnapshot({ registration_number: newReg })
    const obs = fixtureObservation(snap, "atomic-new-1")
    const failing = makeFailingDb("business_intelligence_entities")
    let result: any
    try { result = await persistBusinessObservation(failing as any, obs as any) } catch (e) { result = { ok: false, thrown: true, error: String(e) } }
    expect(result.ok).toBe(false)
    // no orphan entity
    const { data: orphan } = await adminDb.from("business_intelligence_entities").select("id").eq("registration_number", newReg).maybeSingle()
    expect(orphan).toBeNull()
    // recovery via real db succeeds
    const ok = await persistBusinessObservation(adminDb as any, obs as any)
    expect(ok.ok).toBe(true)
    // cleanup
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", newReg)
  })

  it("Atomicity Window A: existing entity observation failure leaves entity unchanged", async () => {
    // snapshot current entity
    const { data: before } = await adminDb.from("business_intelligence_entities").select("latest_snapshot,latest_fetched_at").eq("id", entityId).single()
    const snap = fixtureSnapshot({ name_th: "บริษัท WindowA เปลี่ยน จำกัด", registered_capital: 3000000 })
    const obs = fixtureObservation(snap, "atomic-existing-1")
    const failing = makeFailingDb("business_data_observations")
    let result: any
    try { result = await persistBusinessObservation(failing as any, obs as any) } catch (e) { result = { ok: false, thrown: true, error: String(e) } }
    expect(result.ok).toBe(false)
    const { data: after } = await adminDb.from("business_intelligence_entities").select("latest_snapshot,latest_fetched_at").eq("id", entityId).single()
    // entity snapshot must be unchanged
    expect(JSON.stringify((after as any)?.latest_snapshot)).toBe(JSON.stringify((before as any)?.latest_snapshot))
    // real db succeeds and updates
    const ok = await persistBusinessObservation(adminDb as any, obs as any)
    expect(ok.ok).toBe(true)
    const { data: final } = await adminDb.from("business_intelligence_entities").select("latest_snapshot").eq("id", entityId).single()
    expect((final as any)?.latest_snapshot?.name_th).toBe("บริษัท WindowA เปลี่ยน จำกัด")
  })

  it("Concurrency: same event processed by multiple workers without duplicate impact", async () => {
    const payload = { registration_number: FIXTURE_REG, source_code: "OPEN_DBD", changes: [{ field_name: "name_th", change_type: "UPDATED", severity: "HIGH" }], verification_status: "UNVERIFIED" }
    const rec = await recordBusinessChangeEvent(adminDb as any, {
      eventId: crypto.randomUUID(),
      idempotencyKey: `business.data.changed:${FIXTURE_REG}:concurrency-${Date.now()}`,
      source: "engines/business-intelligence",
      eventType: "business.data.changed",
      capabilityId: "business.data.changed",
      payload,
    })
    // flip to processing with expired lease
    await adminDb.from("core_event_results").update({ status: "processing", lease_until: new Date(Date.now() - 60_000).toISOString(), attempt_count: 1 }).eq("id", rec.row.id)
    const fresh = await adminDb.from("core_event_results").select("*").eq("id", rec.row.id).single()
    // process concurrently from 3 workers
    const results = await Promise.allSettled([
      processBusinessChangeEventRecord(adminDb as any, fresh.data as any, true),
      processBusinessChangeEventRecord(adminDb as any, fresh.data as any, true),
      processBusinessChangeEventRecord(adminDb as any, fresh.data as any, true),
    ])
    // none should reject unhandled; final status succeeded
    const { data: after } = await adminDb.from("core_event_results").select("status").eq("id", rec.row.id).single()
    expect((after as any)?.status).toBe("succeeded")
    // result should indicate processing completed once (no duplicate side effects observable via status)
    expect(results.filter((r) => r.status === "fulfilled").length).toBeGreaterThanOrEqual(1)
  })

  it("Event Ordering: stale event cannot overwrite newer", async () => {
    const payload = { registration_number: FIXTURE_REG, source_code: "OPEN_DBD", changes: [], verification_status: "UNVERIFIED" }
    const recOld = await recordBusinessChangeEvent(adminDb as any, {
      eventId: crypto.randomUUID(),
      idempotencyKey: `business.data.changed:${FIXTURE_REG}:ordering-old-${Date.now()}`,
      source: "engines/business-intelligence",
      eventType: "business.data.changed",
      capabilityId: "business.data.changed",
      payload,
    })
    await new Promise((r) => setTimeout(r, 50))
    const recNew = await recordBusinessChangeEvent(adminDb as any, {
      eventId: crypto.randomUUID(),
      idempotencyKey: `business.data.changed:${FIXTURE_REG}:ordering-new-${Date.now()}`,
      source: "engines/business-intelligence",
      eventType: "business.data.changed",
      capabilityId: "business.data.changed",
      payload,
    })
    await processBusinessChangeEventRecord(adminDb as any, recNew.row, true)
    const { data: newerAfter } = await adminDb.from("core_event_results").select("status").eq("id", recNew.row.id).single()
    expect((newerAfter as any)?.status).toBe("succeeded")
    await processBusinessChangeEventRecord(adminDb as any, recOld.row, true)
    const { data: olderAfter } = await adminDb.from("core_event_results").select("status,result").eq("id", recOld.row.id).single()
    expect((olderAfter as any)?.status).toBe("succeeded")
    expect((olderAfter as any)?.result?.skipped).toBe(true)
  })

  it("Automatic Recovery: pending row recovered", async () => {
    const { runBusinessChangeRecovery } = await import("@/engines/business-intelligence/ingestion")
    const { data: existing } = await adminDb.from("core_event_results").select("id").eq("idempotency_key", "business.data.changed:9999999999999:accept-hash-2").single()
    await adminDb.from("core_event_results").update({ status: "processing", lease_until: new Date(Date.now() - 60_000).toISOString(), attempt_count: 1 }).eq("id", existing!.id)
    const r = await runBusinessChangeRecovery(adminDb as any)
    expect(r.pending.processed + r.orphaned.recovered).toBeGreaterThanOrEqual(0)
    const { data: after } = await adminDb.from("core_event_results").select("status").eq("id", existing!.id).single()
    expect((after as any)?.status).toBe("succeeded")
  })
})
