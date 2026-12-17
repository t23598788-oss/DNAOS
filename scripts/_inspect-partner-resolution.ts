import { createClient } from "@supabase/supabase-js";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① 15 LINE users ↔ partner_id ที่ผูกไว้ใน business_events");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: events } = await db
    .from("business_events")
    .select("source_line_user_id, partner_id, event_type, event_code")
    .not("partner_id", "is", null)
    .not("source_line_user_id", "is", null);

  // group by line_user_id → partner_id
  const mapping = new Map<string, Set<string>>();
  (events ?? []).forEach((e: any) => {
    if (!mapping.has(e.source_line_user_id)) mapping.set(e.source_line_user_id, new Set());
    mapping.get(e.source_line_user_id)!.add(e.partner_id);
  });

  console.log(`  unique line_user_id ที่มี partner: ${mapping.size}`);
  console.log(`  mapping:`);
  for (const [lineId, partners] of mapping) {
    const partnerArr = [...partners];
    const consistency = partnerArr.length === 1 ? "✅ 1 partner" : `⚠️ ${partnerArr.length} partners!`;
    console.log(`    ${lineId.slice(0, 24).padEnd(24)} → ${partnerArr.length} partner(s) ${consistency}`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② partner_id ที่ผูก — ตรงกับ companies ไหน");
  console.log("═══════════════════════════════════════════════════════════");
  const partnerIds = [...new Set((events ?? []).map((e: any) => e.partner_id))];
  const { data: companies } = await db
    .from("companies")
    .select("id, name")
    .in("id", partnerIds);
  console.log(`  partner_id ทั้งหมด: ${partnerIds.length}`);
  console.log(`  companies ที่ match: ${companies?.length ?? 0}`);
  companies?.slice(0, 10).forEach((c: any) => {
    console.log(`    ${c.id.slice(0, 8)}... ${c.name}`);
  });

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ business_events 22 rows ที่ไม่มี partner — คืออะไร");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: noPartner } = await db
    .from("business_events")
    .select("id, event_type, event_code, source_line_user_id, status, created_at")
    .is("partner_id", null)
    .order("created_at", { ascending: false })
    .limit(10);
  console.log(JSON.stringify(noPartner, null, 2).slice(0, 1200));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ ใครเขียน business_events.partner_id — grep source");
  console.log("═══════════════════════════════════════════════════════════");
  // (จริงๆ ต้องไป grep ใน shell — ตรงนี้แค่ note)

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ line_channels — ตรวจว่ามีจริงไหม (try อีกครั้ง)");
  console.log("═══════════════════════════════════════════════════════════");
  for (const t of ["line_channels", "line_oa_channels", "line_official_accounts"]) {
    try {
      const { data, error } = await db.from(t).select("*", { count: "exact", head: true });
      if (error) console.log(`  ${t.padEnd(28)} ❌ ${error.message.slice(0, 50)}`);
      else console.log(`  ${t.padEnd(28)} ✅ ${data?.length ?? "?"} rows`);
    } catch (e: any) {
      console.log(`  ${t.padEnd(28)} ❌ ${e.message?.slice(0, 50)}`);
    }
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ connect_external_accounts 3 rows — ดูทั้งหมด");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: accounts } = await db.from("connect_external_accounts").select("*");
  console.log(JSON.stringify(accounts, null, 2).slice(0, 1500));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑦ partner_id ที่มีใน business_events → ชี้ไป table ไหนจริง");
  console.log("═══════════════════════════════════════════════════════════");
  const sample = partnerIds.slice(0, 3);
  const { data: asPartner } = await db.from("partners").select("id, name").in("id", sample);
  const { data: asCompany } = await db.from("companies").select("id, name").in("id", sample);
  console.log(`  ใน partners: ${asPartner?.length ?? 0} match`);
  console.log(`  ใน companies: ${asCompany?.length ?? 0} match`);
  if (asCompany && asCompany.length > 0) {
    console.log(`  → partner_id ชี้ไป companies (FK ถูก แต่ชื่อ column สื่อผิด)`);
  }
}

main().catch(e => { console.error("FATAL:", e); process.exit(1); });
