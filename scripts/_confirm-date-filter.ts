/** Diagnostic probe: confirms date range filtering on the messages table. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  const CONV_ID = "216cd1a9-7f80-4a65-894a-afde5b81e7be";

  console.log("═══════════════════════════════════════════════════════════");
  console.log("① ทดสอบ date range — 30/60/90/180 วัน");
  console.log("═══════════════════════════════════════════════════════════");
  const now = new Date();
  for (const days of [7, 30, 60, 90, 180, 365]) {
    const since = new Date(now.getTime() - days * 86400000).toISOString();
    const { count } = await db.from("messages")
      .select("*", { count: "exact", head: true })
      .eq("conversation_id", CONV_ID)
      .gte("occurred_at", since);
    console.log(`  >= ${days} days ago (${since.slice(0,10)}): ${count}`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② RPC vs date filter — ดูว่า 60 หรือ 90 วัน");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: rpcRows } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: "33a80907-9112-43a4-b7d6-555830b5beb2",
    p_limit: 200,
  });
  const rows = Array.isArray(rpcRows) ? rpcRows : [];
  const oldest = rows.length ? new Date(rows[0].occurred_at) : null;
  console.log(`  RPC oldest: ${oldest?.toISOString()}`);
  console.log(`  today:      ${now.toISOString()}`);
  if (oldest) {
    const diffDays = Math.round((now.getTime() - oldest.getTime()) / 86400000);
    console.log(`  span:       ${diffDays} days`);
    console.log(`  → น่าจะ filter: ${Math.ceil(diffDays / 30) * 30} days`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ ทดสอบ: ถ้า filter 60 days — ได้กี่ messages?");
  console.log("═══════════════════════════════════════════════════════════");
  const since60 = new Date(now.getTime() - 60 * 86400000).toISOString();
  const { count: c60 } = await db.from("messages")
    .select("*", { count: "exact", head: true })
    .eq("conversation_id", CONV_ID)
    .gte("occurred_at", since60);
  console.log(`  since 60 days ago: ${c60} (RPC: ${rows.length})`);
  console.log(`  → ${c60 === rows.length ? "✅ ตรง = filter 60 days" : "❌ ไม่ตรง"}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ ทดสอบ: ถ้า filter by created_at 60 days");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: c60c } = await db.from("messages")
    .select("*", { count: "exact", head: true })
    .eq("conversation_id", CONV_ID)
    .gte("created_at", since60);
  console.log(`  created_at >= 60 days: ${c60c}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ 384 messages → distribution by month");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: allMsgs } = await db.from("messages")
    .select("occurred_at, created_at")
    .eq("conversation_id", CONV_ID);
  const byMonth = new Map<string, number>();
  (allMsgs ?? []).forEach((m: any) => {
    const month = (m.occurred_at ?? "").slice(0, 7);
    if (month) byMonth.set(month, (byMonth.get(month) ?? 0) + 1);
  });
  for (const [m, c] of [...byMonth.entries()].sort()) {
    console.log(`  ${m}: ${c} messages`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ 384 messages — created_at vs occurred_at ต่างกันไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: sample } = await db.from("messages")
    .select("occurred_at, created_at")
    .eq("conversation_id", CONV_ID)
    .order("occurred_at", { ascending: true })
    .limit(3);
  console.log("  sample เก่าสุด:");
  (sample ?? []).forEach((m: any) => {
    const occurred = new Date(m.occurred_at);
    const created = new Date(m.created_at);
    const diffDays = Math.round((created.getTime() - occurred.getTime()) / 86400000);
    console.log(`    occurred: ${m.occurred_at.slice(0, 19)}  created: ${m.created_at.slice(0, 19)}  (ต่าง ${diffDays} วัน)`);
  });
})();
