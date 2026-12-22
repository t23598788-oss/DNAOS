import { createClient } from "@supabase/supabase-js"
import { persistBusinessObservation } from "@/engines/business-intelligence/ingestion"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL!
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } })

const reg = process.env.CRASH_REG!
const hash = process.env.CRASH_HASH!
const nameTh = process.env.CRASH_NAME_TH ?? "บริษัท Crash Test จำกัด"

function snapshot(overrides: any = {}) {
  return {
    source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", registration_number: reg,
    name_th: nameTh, name_en: "CRASH TEST CO., LTD.", entity_type: "JURISTIC",
    entity_type_text: "บริษัทจำกัด", registration_status_code: "ACTIVE", registration_status_text: "ยังดำเนินกิจการอยู่",
    registered_address: "ที่อยู่ crash", province_code: "TH-40", province_name: "ขอนแก่น", district_code: "4001",
    district_name: "เมืองขอนแก่น", subdistrict_code: "40011800", subdistrict_name: "โนนท่อน", objective_code: "58202",
    objective_th: "ซอฟต์แวร์", objective_en: "Software", objectives: [],
    registered_capital: 1000000, paid_up_capital: null, registration_date: "2026-01-01", branch_name: "สำนักงานใหญ่",
    security_symbol: null, financials: [], person_identity_verified: false, linking_authority_verified: false,
    raw_schema_version: "CRASH_TEST", ...overrides,
  }
}
function observation(snap: any) {
  return {
    source_code: "OPEN_DBD", source_reference: "http://local.test/fixture", resource_url: "http://local.test/fixture",
    http_status: 200, fetched_at: new Date().toISOString(), published_at: null, content_type: "application/json",
    payload_hash: hash, raw_payload: { crash_test: true }, normalized: snap,
    verification_status: "UNVERIFIED" as const, conflict_reasons: [], evidence_type: "TEST_FIXTURE",
  }
}

const snap = snapshot()
const obs = observation(snap)
const res = await persistBusinessObservation(db as any, obs as any)
console.log("CRASH_CHILD_RESULT=" + JSON.stringify(res))
// keep process alive briefly so parent can SIGKILL during delay
await new Promise((r) => setTimeout(r, 10000))