/** TEMPORARY LOCAL PROBE (read-only, deleted after inspection). */
import fs from "node:fs";

// โหลด env ของโปรเจกต์เหมือน runtime จริง (ไม่พิมพ์ค่าใด ๆ)
const env: Record<string, string> = {};
for (const f of [".env.local", ".env"]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
for (const [k, v] of Object.entries(env)) if (!process.env[k]) process.env[k] = v;

const OWNER = "33a80907-9112-43a4-b7d6-555830b5beb2";

async function main() {
  const { parseQuestion } = await import("@/app/api/chat/_lib/questionFrame");
  const { runQuestionPlan } = await import("@/app/api/chat/_lib/questionPlan");
  const { runWithDataScope } = await import("@/core/authority/data-scope-context");

  const { loadOrganizationMembership } = await import("@/engines/authority/load");
  const membership = await loadOrganizationMembership(OWNER);
  const scope = {
    mode: (membership.organizations.length > 0 ? "organization" : "none") as "organization" | "none",
    profileId: OWNER,
    role: "owner",
    organizationIds: membership.organizations as string[],
    reason: "local-probe",
  };
  console.log("scope:", scope.mode, "orgs:", scope.organizationIds.length);
  const request = new Request("http://localhost:3000/api/chat", { method: "POST" });

  // ชื่อคู่ค้าจริงจาก DB (อ่านอย่างเดียว) เพื่อทดสอบการประสานหลายเครื่องยนต์ของ dossier
  const { supabaseAdmin } = await import("@/services/supabase/queries");
  const { data: comp } = await supabaseAdmin().from("companies").select("name").limit(1);
  const realName = String((comp ?? [])[0]?.name ?? "");
  console.log("real partner sample loaded:", realName ? "yes" : "none");

  const questions = [
    "ระบบดีเอ็นเอโอเอสคือระบบอะไร",
    "ระบบมีโมดูลอะไรบ้าง และขอดูรายการงานทั้งหมด",
    "สรุปการเงินและเงินสดคงเหลือของบริษัท",
    "ขอดูรายการงานทั้งหมด และเอกสารทั้งหมด",
    "ขอดูรายการงานทั้งหมด และยอดหนี้ของบริษัท ก",
    ...(realName ? [`ขอดูข้อมูลบริษัท ${realName} และรายการงานทั้งหมด`] : []),
  ];

  for (const q of questions) {
    const parsed = parseQuestion(q);
    console.log("\nQ:", q);
    console.log("  components:", parsed.components.map((c) => `"${c.raw}"[${c.frame.topic}${c.frame.party.name ? `:${c.frame.party.name}` : ""}]`).join(" | "));
    if (parsed.components.length < 2) {
      console.log("  -> single component: ใช้เส้นทางเดิมของ route");
      continue;
    }
    const { result, coverage } = await runWithDataScope(scope, () =>
      runQuestionPlan(parsed, { request, scope, actorProfileId: OWNER, traceId: "probe-trace" }),
    );
    for (const r of [...coverage.gaps, ...Array(0)]) console.log(`  gap: ${r.question} -> ${r.status} (${r.reader ?? "no reader"})`);
    console.log("  coverage:", JSON.stringify({ total: coverage.total, answered: coverage.answered, gaps: coverage.gaps.map((g) => `${g.topic}:${g.status}`), readers: coverage.reads }));
    if (result.type === "sections") {
      console.log("  blocks:", result.blocks.map((b) => `${b.kind}:${b.id}`).join(", "));
      const ev = result.blocks.find((b) => b.id === "coverage.evidence");
      if (ev && ev.kind === "fields") for (const f of ev.fields) console.log(`   • ${f.label}: ${String(f.value).slice(0, 160)}`);
      const gaps = result.blocks.find((b) => b.id === "coverage.gaps");
      if (gaps && gaps.kind === "lines") for (const i of gaps.items) if ("text" in i) console.log("   !", i.text.slice(0, 180));
      const tables = result.blocks.filter((b) => b.kind === "table");
      for (const t of tables) console.log(`   rows ${t.id}: ${t.rows.length} (${t.title ?? ""})`);
    }
  }

  // ── NEGATIVE TEST: บัญชีอื่นต้องไม่อ่านข้อมูลของเจ้าของนี้ ───────────────
  const { data: otherProfiles } = await supabaseAdmin()
    .from("profiles")
    .select("id")
    .neq("id", OWNER)
    .limit(1);
  const FOREIGN = String((otherProfiles ?? [])[0]?.id ?? "");
  if (!FOREIGN) {
    console.log("\n[NEGATIVE] skipped: no second profile row to test with");
    return;
  }
  const foreignMembership = await loadOrganizationMembership(FOREIGN);
  const foreignScope = {
    mode: (foreignMembership.organizations.length > 0 ? "organization" : "none") as "organization" | "none",
    profileId: FOREIGN,
    role: "customer",
    organizationIds: foreignMembership.organizations as string[],
    reason: "local-probe-foreign",
  };
  console.log("\n[NEGATIVE] foreign scope:", foreignScope.mode, "orgs:", foreignScope.organizationIds.length);
  const q = parseQuestion("ขอดูรายการงานทั้งหมด และเอกสารทั้งหมด");
  const neg = await runWithDataScope(foreignScope, () =>
    runQuestionPlan(q, { request, scope: foreignScope, actorProfileId: FOREIGN, traceId: "probe-negative" }),
  );
  console.log(
    "[NEGATIVE] coverage:",
    JSON.stringify({
      total: neg.coverage.total,
      answered: neg.coverage.answered,
      gaps: neg.coverage.gaps.map((g) => `${g.topic}:${g.status}`),
    }),
  );
  if (neg.result.type === "sections") {
    const tables = neg.result.blocks.filter((b) => b.kind === "table");
    console.log("[NEGATIVE] tables returned:", tables.length, "total rows:", tables.reduce((n, t) => n + t.rows.length, 0));
  }
}

void main();
