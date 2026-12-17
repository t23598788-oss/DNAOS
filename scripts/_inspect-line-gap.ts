/** Diagnostic probe: inspects line_events rows for the LINE profile gap. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } }
);

async function main() {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① line_events — 3 ตัวอย่างล่าสุด (ดูว่าใครส่ง)")
  console.log("═══════════════════════════════════════════════════════════");
  const { data: events } = await db
    .from("line_events")
    .select("id, line_user_id, line_name, raw_type, raw_text, event_type, confidence, status, created_at")
    .order("created_at", { ascending: false })
    .limit(3);
  console.log(JSON.stringify(events, null, 2).slice(0, 800));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② line_user_id ที่ไม่ซ้ำ — มีกี่คน?");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: distinctUsers } = await db
    .from("line_events")
    .select("line_user_id, line_name");
  const unique = new Map<string, string>();
  (distinctUsers ?? []).forEach((u: any) => {
    if (u.line_user_id) unique.set(u.line_user_id, u.line_name ?? "");
  });
  console.log(`  unique LINE users: ${unique.size}`);
  console.log(`  sample 5:`);
  [...unique.entries()].slice(0, 5).forEach(([id, name]) => {
    console.log(`    ${id.slice(0, 20).padEnd(20)}  ${name || "(no name)"}`);
  });

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ connect_external_accounts (3 rows) — มีอะไรบ้าง");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: accounts } = await db.from("connect_external_accounts").select("*").limit(5);
  console.log(JSON.stringify(accounts, null, 2).slice(0, 600));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ business_events — partner_id มีหรือว่าง?");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: bizEvents } = await db
    .from("business_events")
    .select("id, event_type, partner_id, source_line_user_id, status, created_at")
    .order("created_at", { ascending: false })
    .limit(5);
  console.log(JSON.stringify(bizEvents, null, 2).slice(0, 700));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ นับ business_events ที่ partner_id ว่าง vs มี");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: total } = await db.from("business_events").select("*", { count: "exact", head: true });
  const { count: withPartner } = await db.from("business_events").select("*", { count: "exact", head: true }).not("partner_id", "is", null);
  console.log(`  total:        ${total}`);
  console.log(`  with partner: ${withPartner}`);
  console.log(`  without:      ${(total ?? 0) - (withPartner ?? 0)}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ line_channels (LINE OA) — มีกี่ account");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: channels } = await db.from("line_channels").select("id, name, is_active").limit(5);
  console.log(JSON.stringify(channels, null, 2).slice(0, 500));
}

main().catch(e => { console.error("FATAL:", e); process.exit(1); });
