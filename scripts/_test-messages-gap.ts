/** Diagnostic probe: reads messages rows via Supabase and compares with the RPC contract. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① messages table — มีข้อมูลไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: msgCount, error: msgErr } = await db.from("messages").select("*", { count: "exact", head: true });
  console.log(`  messages count: ${msgErr ? "ERR " + msgErr.message : msgCount}`);

  if (!msgErr && msgCount && msgCount > 0) {
    const { data: sample } = await db.from("messages").select("id, provider, direction, body_text, occurred_at, conversation_id, external_account_id").limit(3);
    console.log("  sample:");
    console.log(JSON.stringify(sample, null, 2).slice(0, 800));
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② conversations table — มีไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: convCount, error: convErr } = await db.from("conversations").select("*", { count: "exact", head: true });
  console.log(`  conversations count: ${convErr ? "ERR " + convErr.message : convCount}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ RPC line_workspace_messages_for_owner — มีในระบบไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: rpcTest, error: rpcErr } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: "00000000-0000-0000-0000-000000000000",
    p_limit: 1,
  });
  console.log(`  RPC status: ${rpcErr ? "❌ " + rpcErr.message.slice(0, 100) : "✅ exists"}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ line_events ที่มี extracted.channel_destination (แยก OA)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: eventsWithChannel } = await db
    .from("line_events")
    .select("id, extracted, direction, created_at")
    .not("extracted", "is", null)
    .limit(5);
  console.log("  sample 5 events ที่มี extracted:");
  console.log(JSON.stringify(eventsWithChannel, null, 2).slice(0, 800));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ migrations — มี CREATE TABLE messages ไหม");
  console.log("═══════════════════════════════════════════════════════════");
  // (ตรวจใน shell — ตรงนี้แค่ note)

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ connect_external_accounts — owner_user_id มีไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: accounts } = await db.from("connect_external_accounts").select("provider, external_account_id, owner_user_id, label").eq("provider", "line");
  console.log("  LINE accounts:");
  console.log(JSON.stringify(accounts, null, 2));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑦ profiles — มี owner ที่ active ไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: profileCount } = await db.from("profiles").select("*", { count: "exact", head: true });
  console.log(`  profiles count: ${profileCount}`);
})();
