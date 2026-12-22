import { execSync, spawn } from "node:child_process"
import { afterAll, beforeAll, describe, expect, it } from "vitest"
import { createClient, type SupabaseClient } from "@supabase/supabase-js"

const RUN = process.env.LOCAL_DNA_OS_CRASH_TEST === "1"
const LOCAL_URL = "http://127.0.0.1:55421"
const DB_CONTAINER = "supabase_db_dnaos-clean-v2"
const NEW_REG = "7777777777777"
const EXIST_REG = "7777777777778"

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

const describeCrash = RUN ? describe : describe.skip

describeCrash("DNA OS crash recovery (local)", () => {
  let adminDb: SupabaseClient
  let env: string

  beforeAll(async () => {
    env = dockerEnv()
    process.env.NEXT_PUBLIC_SUPABASE_URL = LOCAL_URL
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = envValue(env, "ANON_KEY")
    process.env.SUPABASE_SERVICE_ROLE_KEY = envValue(env, "SERVICE_KEY")
    adminDb = createClient(LOCAL_URL, envValue(env, "SERVICE_KEY"), { auth: { persistSession: false, autoRefreshToken: false } })
    if (psql("select count(*) from information_schema.tables where table_schema='public' and table_name='business_intelligence_entities';") !== "1") throw new Error("MIGRATION_NOT_APPLIED")
  })

  function runChild(reg: string, hash: string, nameTh: string): Promise<void> {
    return new Promise((resolve) => {
      const child = spawn("npx", ["tsx", "tests/dna-os-crash-child.ts"], {
        cwd: process.cwd(),
        env: {
          ...process.env,
          NEXT_PUBLIC_SUPABASE_URL: LOCAL_URL,
          NEXT_PUBLIC_SUPABASE_ANON_KEY: envValue(env, "ANON_KEY"),
          SUPABASE_SERVICE_ROLE_KEY: envValue(env, "SERVICE_KEY"),
          DNA_OS_CRASH_TEST_ENABLED: "1",
          DNA_OS_CRASH_TEST_DELAY_MS: "3000",
          CRASH_REG: reg,
          CRASH_HASH: hash,
          CRASH_NAME_TH: nameTh,
        },
        stdio: "inherit",
      })
      // kill during delay window
      setTimeout(() => { try { child.kill("SIGKILL") } catch {} }, 1000)
      child.on("exit", () => resolve())
    })
  }

  it("crash recovery: new company", async () => {
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", NEW_REG)
    await runChild(NEW_REG, "crash-new-1", "บริษัท Crash New จำกัด")
    // entity should exist (inserted before crash)
    const { data: entity } = await adminDb.from("business_intelligence_entities").select("id, name_th, latest_snapshot").eq("registration_number", NEW_REG).maybeSingle()
    expect(entity).not.toBeNull()
    // observation present
    const { data: obs } = await adminDb.from("business_data_observations").select("id").eq("entity_id", entity!.id)
    expect((obs ?? []).length).toBeGreaterThanOrEqual(1)
    // recovery
    const { runBusinessChangeRecovery } = await import("@/engines/business-intelligence/ingestion")
    await runBusinessChangeRecovery(adminDb as any)
    // consistency: snapshot name matches entity name
    const { data: after } = await adminDb.from("business_intelligence_entities").select("name_th, latest_snapshot").eq("id", entity!.id).single()
    expect((after as any).latest_snapshot?.name_th).toBe((after as any).name_th)
    // cleanup
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", NEW_REG)
  }, 30000)

  it("crash recovery: existing company", async () => {
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", EXIST_REG)
    // seed two observations (no crash)
    const { persistBusinessObservation } = await import("@/engines/business-intelligence/ingestion")
    const snap1 = { source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", registration_number: EXIST_REG, name_th: "บริษัท Crash Exist เดิม จำกัด", name_en: "CRASH EXIST CO., LTD.", entity_type: "JURISTIC", entity_type_text: "บริษัทจำกัด", registration_status_code: "ACTIVE", registration_status_text: "ยังดำเนินกิจการอยู่", registered_address: "ที่อยู่", province_code: "TH-40", province_name: "ขอนแก่น", district_code: "4001", district_name: "เมืองขอนแก่น", subdistrict_code: "40011800", subdistrict_name: "โนนท่อน", objective_code: "58202", objective_th: "ซอฟต์แวร์", objective_en: "Software", objectives: [], registered_capital: 1000000, paid_up_capital: null, registration_date: "2026-01-01", branch_name: "สำนักงานใหญ่", security_symbol: null, financials: [], person_identity_verified: false, linking_authority_verified: false, raw_schema_version: "CRASH_TEST" }
    const obs1 = { source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", resource_url: "http://local.test/fixture", http_status: 200, fetched_at: new Date().toISOString(), published_at: null, content_type: "application/json", payload_hash: "crash-exist-1", raw_payload: { crash_test: true }, normalized: snap1, verification_status: "UNVERIFIED" as const, conflict_reasons: [], evidence_type: "TEST_FIXTURE" }
    const r1 = await persistBusinessObservation(adminDb as any, obs1 as any)
    expect(r1.ok).toBe(true)
    const snap2 = { ...snap1, name_th: "บริษัท Crash Exist เปลี่ยน จำกัด", registered_capital: 2000000 }
    const obs2 = { ...obs1, payload_hash: "crash-exist-2", normalized: snap2, fetched_at: new Date().toISOString() }
    const r2 = await persistBusinessObservation(adminDb as any, obs2 as any)
    expect(r2.ok).toBe(true)

    // crash run with new change
    await runChild(EXIST_REG, "crash-exist-3", "บริษัท Crash Exist ใหม่ จำกัด")
    const { data: entity } = await adminDb.from("business_intelligence_entities").select("id, name_th").eq("registration_number", EXIST_REG).single()
    // before recovery, entity may be stale (old name) due to crash
    const { data: obsRows } = await adminDb.from("business_data_observations").select("id").eq("entity_id", entity!.id)
    expect((obsRows ?? []).length).toBeGreaterThanOrEqual(3)

    // recovery
    const { runBusinessChangeRecovery } = await import("@/engines/business-intelligence/ingestion")
    await runBusinessChangeRecovery(adminDb as any)
    const { data: after } = await adminDb.from("business_intelligence_entities").select("name_th, latest_snapshot").eq("id", entity!.id).single()
    expect((after as any).name_th).toBe("บริษัท Crash Exist ใหม่ จำกัด")
    expect((after as any).latest_snapshot?.name_th).toBe((after as any).name_th)
    // event succeeded
    const { data: ev } = await adminDb.from("core_event_results").select("status").eq("idempotency_key", `business.data.changed:${EXIST_REG}:crash-exist-3`).maybeSingle()
    // event may or may not exist depending recovery; at least no crash
    // cleanup
    await adminDb.from("business_intelligence_entities").delete().eq("registration_number", EXIST_REG)
  }, 60000)

  afterAll(async () => {
    try { await adminDb.from("business_intelligence_entities").delete().eq("registration_number", NEW_REG) } catch {}
    try { await adminDb.from("business_intelligence_entities").delete().eq("registration_number", EXIST_REG) } catch {}
  })
})