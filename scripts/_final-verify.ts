import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① conversations schema จริง — มี owner_user_id หรือไม่");
  console.log("═══════════════════════════════════════════════════════════");

  // ลอง select owner_user_id ตรงๆ
  const { data: test1, error: err1 } = await db.from("conversations").select("owner_user_id").limit(1);
  console.log(`  select owner_user_id: ${err1 ? "❌ " + err1.message : "✅ มี column"}`);

  const { data: test2, error: err2 } = await db.from("conversations").select("external_account_id").limit(1);
  console.log(`  select external_account_id: ${err2 ? "❌ " + err2.message : "✅ มี column"}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② 216cd1a9 มีใน conversations table จริงไหม (select *)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: conv, error: convErr } = await db.from("conversations")
    .select("*")
    .eq("id", "216cd1a9-7f80-4a65-894a-afde5b81e7be")
    .maybeSingle();
  if (convErr) {
    console.log(`  ❌ error: ${convErr.message}`);
  } else if (conv) {
    console.log(`  ✅ เจอ!`);
    console.log(JSON.stringify(conv, null, 2).slice(0, 800));
  } else {
    console.log(`  ❌ ไม่เจอ`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ messages ที่ conversation = 216cd1a9 — มาจากไหน");
  console.log("═══════════════════════════════════════════════════════════");
  const { count: msgCount, error: msgErr } = await db.from("messages")
    .select("*", { count: "exact", head: true })
    .eq("conversation_id", "216cd1a9-7f80-4a65-894a-afde5b81e7be");
  console.log(`  messages count: ${msgErr ? "ERR " + msgErr.message : msgCount}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ RPC — ทดสอบกับ user อื่นเพื่อดู pattern");
  console.log("═══════════════════════════════════════════════════════════");
  const users = [
    { id: "33a80907-9112-43a4-b7d6-555830b5beb2", label: "owner (tam)" },
    { id: "00000000-0000-0000-0000-000000000000", label: "fake user" },
    { id: "c8cf2d52-XXXX", label: "dnaos.tech" },
  ];
  for (const u of users.slice(0, 2)) {
    const { data: rpc } = await db.rpc("line_workspace_messages_for_owner", {
      p_owner_user_id: u.id,
      p_limit: 100,
    });
    const rows = Array.isArray(rpc) ? rpc : [];
    console.log(`  ${u.label.padEnd(15)} → ${rows.length} rows`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ 33 rows ของ owner — join จากที่ไหน (ดู source_line_event_id)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: rpcRows } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: "33a80907-9112-43a4-b7d6-555830b5beb2",
    p_limit: 100,
  });
  const rows = Array.isArray(rpcRows) ? rpcRows : [];
  if (rows.length > 0) {
    console.log(`  sample row ที่ RPC คืน:`);
    console.log(JSON.stringify(rows[0], null, 2).slice(0, 800));

    // ดูว่า 216cd1a9 มีจริงไหม
    console.log(`\n  conversation_id ของ RPC = ${rows[0].conversation_id}`);

    // เทียบกับ conversations table
    const { data: convCheck } = await db.from("conversations")
      .select("id, external_conversation_key, channel_type")
      .eq("id", rows[0].conversation_id)
      .maybeSingle();
    console.log(`  conversations lookup: ${convCheck ? "✅ เจอ" : "❌ ไม่เจอ"}`);
    if (convCheck) {
      console.log(`    external_conversation_key: ${(convCheck as any).external_conversation_key}`);
      console.log(`    channel_type: ${(convCheck as any).channel_type}`);
    }
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ external_conversation_key ของ 216cd1a9 ↔ owner");
  console.log("═══════════════════════════════════════════════════════════");
  if (rows.length > 0) {
    const { data: convCheck } = await db.from("conversations")
      .select("*")
      .eq("id", rows[0].conversation_id)
      .maybeSingle();
    if (convCheck) {
      const key = (convCheck as any).external_conversation_key;
      console.log(`  key: ${key}`);
      // ตรวจว่า key นี้เป็น LINE user ที่ owner รู้จักไหม
      const { data: events } = await db.from("line_events")
        .select("line_user_id, line_name, raw_type")
        .eq("line_user_id", key)
        .limit(3);
      console.log(`  line_events matching: ${events?.length ?? 0}`);
      if (events && events.length > 0) {
        console.log(`    sample:`, JSON.stringify(events[0], null, 2));
      }
    }
  }
})();
