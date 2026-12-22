/** Diagnostic probe: counts messages for a case and prints the breakdown. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  const CONV_ID = "216cd1a9-7f80-4a65-894a-afde5b81e7be";

  console.log("═══════════════════════════════════════════════════════════");
  console.log("① 384 messages — breakdown ตาม direction + status + time");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: allMsgs } = await db.from("messages")
    .select("direction, status, occurred_at")
    .eq("conversation_id", CONV_ID);

  const byDir = new Map<string, number>();
  const byStatus = new Map<string, number>();
  (allMsgs ?? []).forEach((m: any) => {
    byDir.set(m.direction ?? "?", (byDir.get(m.direction ?? "?") ?? 0) + 1);
    byStatus.set(m.status ?? "?", (byStatus.get(m.status ?? "?") ?? 0) + 1);
  });

  console.log(`  total: ${allMsgs?.length ?? 0}`);
  console.log(`  by direction:`);
  for (const [k, v] of byDir) console.log(`    ${k}: ${v}`);
  console.log(`  by status:`);
  for (const [k, v] of byStatus) console.log(`    ${k}: ${v}`);

  console.log("\n  ── 3 messages เก่าสุด vs 3 ใหม่สุด ──");
  const { data: oldest } = await db.from("messages").select("occurred_at, direction, status").eq("conversation_id", CONV_ID).order("occurred_at", { ascending: true }).limit(3);
  const { data: newest } = await db.from("messages").select("occurred_at, direction, status").eq("conversation_id", CONV_ID).order("occurred_at", { ascending: false }).limit(3);
  console.log("  oldest:", JSON.stringify(oldest, null, 2));
  console.log("  newest:", JSON.stringify(newest, null, 2));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② RPC กับ limit ต่างๆ — ดูว่า return เท่าเดิมหรือไม่");
  console.log("═══════════════════════════════════════════════════════════");
  const OWNER = "33a80907-9112-43a4-b7d6-555830b5beb2";
  for (const limit of [10, 33, 50, 100, 200]) {
    const { data } = await db.rpc("line_workspace_messages_for_owner", { p_owner_user_id: OWNER, p_limit: limit });
    const count = Array.isArray(data) ? data.length : 0;
    console.log(`  p_limit=${limit.toString().padEnd(3)} → ${count} rows`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ 33 rows ที่ RPC คืน — เป็น 33 ไหน (เก่า/ใหม่/random)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: rpcRows } = await db.rpc("line_workspace_messages_for_owner", { p_owner_user_id: OWNER, p_limit: 100 });
  const rows = Array.isArray(rpcRows) ? rpcRows : [];
  if (rows.length > 0) {
    const sorted = [...rows].sort((a: any, b: any) => new Date(a.occurred_at).getTime() - new Date(b.occurred_at).getTime());
    console.log(`  oldest: ${sorted[0].occurred_at}`);
    console.log(`  newest: ${sorted[sorted.length - 1].occurred_at}`);
    console.log(`  span: ${Math.round((new Date(sorted[sorted.length - 1].occurred_at).getTime() - new Date(sorted[0].occurred_at).getTime()) / (1000 * 60 * 60 * 24))} days`);

    console.log(`\n  ── 33 rows มี status อะไรบ้าง ──`);
    const statusCount = new Map<string, number>();
    rows.forEach((r: any) => statusCount.set(r.status ?? "?", (statusCount.get(r.status ?? "?") ?? 0) + 1));
    for (const [k, v] of statusCount) console.log(`    ${k}: ${v}`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ RPC version ใหม่ vs 384 — ถ้า RPC ใหม่ทำไมกรองเหลือ 33");
  console.log("═══════════════════════════════════════════════════════════");
  console.log("  ดู sample RPC row — fields อะไรที่ migration ไม่มี:");
  console.log("    - line_name");
  console.log("    - line_user_id");
  console.log("    - line_picture");
  console.log("  → RPC ใหม่ JOIN line_events เพิ่มเพื่อดึง 3 fields นี้");
  console.log("  → อาจมี WHERE filter เพิ่มเติม");

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ ทดสอบ SQL ตรง — ถ้า query ด้วยตนเอง ได้ 384 หรือ 33?");
  console.log("═══════════════════════════════════════════════════════════");
  // ใช้ raw query ผ่าน messages + connect_external_accounts
  const { data: directCheck } = await db.from("messages")
    .select("id, conversation_id, direction, status")
    .eq("conversation_id", CONV_ID);
  console.log(`  direct select * จาก messages = ${directCheck?.length ?? 0} rows`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ 33 rows ↔ 384 — overlap");
  console.log("═══════════════════════════════════════════════════════════");
  if (rows.length > 0) {
    const rpcIds = new Set(rows.map((r: any) => r.message_id));
    const allIds = new Set((directCheck ?? []).map((m: any) => m.id));
    let overlap = 0;
    for (const id of rpcIds) if (allIds.has(id)) overlap++;
    console.log(`  33 rows ที่ RPC คืน: ${rpcIds.size}`);
    console.log(`  384 rows ใน messages: ${allIds.size}`);
    console.log(`  overlap: ${overlap}`);
    console.log(`  RPC กรองออก: ${(allIds.size) - overlap} rows`);
  }
})();
