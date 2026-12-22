/**
 * Test scenario — ไม่แก้อะไร แค่ทดสอบว่า runtime crash จริงไหม
 * ทดสอบ 3 ชั้น: DB / Engine / API
 */
import { createClient } from "@supabase/supabase-js";
// dotenv ไม่ต้อง — ใช้ --env-file ตอนรัน

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const db = createClient(URL, KEY, { auth: { persistSession: false } });

interface TestResult {
  layer: string;
  test: string;
  status: "OK" | "CRASH" | "NULL" | "EMPTY" | "UNKNOWN";
  detail: string;
}

const results: TestResult[] = [];

async function test1_schema() {
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("LAYER 1 — DB schema: ตารางมีจริงไหม");
  console.log("═══════════════════════════════════════════════════════════");

  const tables = [
    "connect_external_accounts",
    "connect_external_identities",
    "connect_identity_current",
    "company_line_links",
    "line_profiles",
  ];

  for (const t of tables) {
    const { data, error } = await db.from(t).select("*", { count: "exact", head: true });

    if (error) {
      const code = (error as any).code ?? "UNKNOWN";
      const isMissing = code === "42P01" || code === "PGRST205";
      const isDenied = code === "42501";
      results.push({
        layer: "DB",
        test: `table ${t}`,
        status: isMissing ? "CRASH" : isDenied ? "UNKNOWN" : "UNKNOWN",
        detail: `code=${code} msg=${error.message.slice(0, 80)}`,
      });
      console.log(`  ${t.padEnd(35)} ${isMissing ? "❌ MISSING" : isDenied ? "🔒 DENIED" : "❓ " + code}`);
      console.log(`    ${error.message.slice(0, 100)}`);
    } else {
      results.push({
        layer: "DB",
        test: `table ${t}`,
        status: "OK",
        detail: `count=${data?.length ?? 0}`,
      });
      console.log(`  ${t.padEnd(35)} ✅ EXISTS (${data?.length ?? 0} rows)`);
    }
  }
}

async function test2_identity_resolver() {
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("LAYER 2 — resolveExternalIdentity() return null หรือ crash");
  console.log("═══════════════════════════════════════════════════════════");

  try {
    const { resolveExternalIdentity } = await import("../engines/connect/identity");

    const testIds = ["test-user-1", "U1234567890abcdef", "unknown-user"];
    for (const id of testIds) {
      try {
        const result = await resolveExternalIdentity(db, {
          provider: "line",
          externalSubjectId: id,
        });
        const status = result === null ? "NULL" : "OK";
        console.log(`  line:${id.padEnd(25)} → ${status}${result ? ` (company=${result.companyId})` : ""}`);
        results.push({
          layer: "ENGINE",
          test: `resolve line:${id}`,
          status: result === null ? "NULL" : "OK",
          detail: result ? JSON.stringify(result) : "returned null (fail-closed)",
        });
      } catch (e) {
        console.log(`  line:${id.padEnd(25)} → 💥 CRASH: ${(e as Error).message.slice(0, 60)}`);
        results.push({
          layer: "ENGINE",
          test: `resolve line:${id}`,
          status: "CRASH",
          detail: (e as Error).message.slice(0, 100),
        });
      }
    }
  } catch (e) {
    console.log(`  ❌ cannot import engines/connect/identity: ${(e as Error).message}`);
    results.push({
      layer: "ENGINE",
      test: "import resolveExternalIdentity",
      status: "CRASH",
      detail: (e as Error).message.slice(0, 100),
    });
  }
}

async function test3_insert_crash() {
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("LAYER 3 — INSERT connect_external_accounts crash?");
  console.log("═══════════════════════════════════════════════════════════");

  try {
    const { error } = await db.from("connect_external_accounts").insert({
      provider: "test",
      external_account_id: `test-${Date.now()}`,
      label: "test-crash",
      config: {},
      credential_ref: "test:ref",
    });

    if (error) {
      const code = (error as any).code ?? "UNKNOWN";
      const isMissing = code === "42P01" || code === "PGRST205";
      console.log(`  INSERT → ${isMissing ? "❌ CRASH (table missing)" : "⚠️ " + code}`);
      console.log(`    ${error.message.slice(0, 120)}`);
      results.push({
        layer: "API",
        test: "INSERT connect_external_accounts",
        status: isMissing ? "CRASH" : "UNKNOWN",
        detail: `code=${code}`,
      });
    } else {
      console.log(`  INSERT → ✅ OK (table exists!)`);
      results.push({
        layer: "API",
        test: "INSERT connect_external_accounts",
        status: "OK",
        detail: "table exists, insert succeeded",
      });
    }
  } catch (e) {
    console.log(`  INSERT → 💥 CRASH: ${(e as Error).message.slice(0, 80)}`);
    results.push({
      layer: "API",
      test: "INSERT connect_external_accounts",
      status: "CRASH",
      detail: (e as Error).message.slice(0, 100),
    });
  }
}

async function test4_legacy_data() {
  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("LAYER 4 — legacy tables มีข้อมูลไหม (ถ้าว่าง ระบบ lookup ไม่เจอ)");
  console.log("═══════════════════════════════════════════════════════════");

  for (const t of ["company_line_links", "line_profiles"]) {
    const { data, error, count } = await db
      .from(t)
      .select("*", { count: "exact" })
      .limit(3);

    if (error) {
      console.log(`  ${t.padEnd(25)} ❌ ${error.message.slice(0, 60)}`);
      results.push({
        layer: "LEGACY",
        test: `${t} rows`,
        status: "CRASH",
        detail: error.message.slice(0, 100),
      });
    } else {
      const isEmpty = !data || data.length === 0;
      console.log(`  ${t.padEnd(25)} ${isEmpty ? "⚠️ EMPTY" : "✅ " + count + " rows"}`);
      if (!isEmpty) {
        console.log(`    sample: ${JSON.stringify(data[0]).slice(0, 120)}`);
      }
      results.push({
        layer: "LEGACY",
        test: `${t} rows`,
        status: isEmpty ? "EMPTY" : "OK",
        detail: `count=${count ?? 0}`,
      });
    }
  }
}

async function main() {
  console.log("\n╔═══════════════════════════════════════════════════════════╗");
  console.log("║  TEST SCENARIO — Connect identity runtime crash            ║");
  console.log("║  ไม่แก้อะไร · ทดสอบเท่านั้น                                ║");
  console.log("╚═══════════════════════════════════════════════════════════╝");

  await test1_schema();
  await test2_identity_resolver();
  await test3_insert_crash();
  await test4_legacy_data();

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("SUMMARY");
  console.log("═══════════════════════════════════════════════════════════");
  const crash = results.filter(r => r.status === "CRASH");
  const nulls = results.filter(r => r.status === "NULL");
  const empty = results.filter(r => r.status === "EMPTY");
  const ok = results.filter(r => r.status === "OK");

  console.log(`  ✅ OK:    ${ok.length}`);
  console.log(`  💥 CRASH: ${crash.length}`);
  console.log(`  ⚠️ NULL:  ${nulls.length}`);
  console.log(`  ⚠️ EMPTY: ${empty.length}`);
  console.log("");

  if (crash.length > 0) {
    console.log("  🔴 CRASHES:");
    crash.forEach(r => console.log(`    - [${r.layer}] ${r.test}: ${r.detail}`));
  }

  if (nulls.length > 0) {
    console.log("\n  🟡 NULL (fail-closed, ไม่ crash แต่ functional broken):");
    nulls.forEach(r => console.log(`    - [${r.layer}] ${r.test}`));
  }

  if (empty.length > 0) {
    console.log("\n  🟡 EMPTY (ตารางมีแต่ไม่มีข้อมูล):");
    empty.forEach(r => console.log(`    - [${r.layer}] ${r.test}`));
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("DIAGNOSIS");
  console.log("═══════════════════════════════════════════════════════════");

  const missingTables = results.filter(r => r.layer === "DB" && r.status === "CRASH");
  const nullResolver = results.filter(r => r.layer === "ENGINE" && r.status === "NULL");
  const emptyLegacy = results.filter(r => r.layer === "LEGACY" && r.status === "EMPTY");

  if (missingTables.length > 0) {
    console.log(`  🔴 ${missingTables.length} tables ขาด → code ที่เรียกจะ crash / return null`);
  }
  if (nullResolver.length > 0) {
    console.log(`  🔴 resolveExternalIdentity return null ทุกครั้ง → identity lookup ล้มเหลว`);
  }
  if (emptyLegacy.length > 0) {
    console.log(`  🟡 legacy tables ว่าง → 18 ไฟล์ที่อ่านจะได้ข้อมูลว่าง`);
  }
  if (missingTables.length === 0 && nullResolver.length === 0) {
    console.log(`  ✅ ไม่พบ CRASH — ระบบพร้อมใช้`);
  }
}

main().catch(e => {
  console.error("FATAL:", e);
  process.exit(1);
});
