import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  const OWNER_ID = "33a80907-9112-43a4-b7d6-555830b5beb2";

  console.log("  ── RPC result 33 rows ──");
  const { data: rpcRows, error } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: OWNER_ID,
    p_limit: 100,
  });
  if (error) {
    console.log(`    ERR: ${error.message}`);
    return;
  }
  const rows = Array.isArray(rpcRows) ? rpcRows : [];
  console.log(`    total: ${rows.length}`);

  // unique line_user_id ใน 33 rows
  const lineUsers = new Set<string>();
  const convs = new Set<string>();
  rows.forEach((r: any) => {
    if (r.line_user_id) lineUsers.add(r.line_user_id);
    if (r.conversation_id) convs.add(r.conversation_id);
  });
  console.log(`    unique line_user_id: ${lineUsers.size}`);
  [...lineUsers].forEach((u) => console.log(`      ${u}`));
  console.log(`    unique conversation_id: ${convs.size}`);
  [...convs].forEach((c) => console.log(`      ${c.slice(0, 12)}`));

  // ตรวจว่า 33 rows มาจาก conversation ไหน (ใน conversations table)
  const convIds = [...convs];
  if (convIds.length > 0) {
    const { data: convData } = await db.from("conversations").select("id, channel_type, owner_user_id, external_account_id").in("id", convIds);
    console.log("\n    conversations ที่ RPC เข้าถึง:");
    console.log(JSON.stringify(convData, null, 2).slice(0, 800));
  }

  console.log("\n  ── 912 messages ทั้งหมด — line_user_id distribution ──");
  const { data: allMsgs } = await db.from("messages").select("line_user_id, provider").eq("provider", "line").limit(1000);
  const userCount = new Map<string, number>();
  (allMsgs ?? []).forEach((m: any) => {
    const u = m.line_user_id ?? "(null)";
    userCount.set(u, (userCount.get(u) ?? 0) + 1);
  });
  console.log(`    unique line_user_id: ${userCount.size}`);
  [...userCount.entries()].sort((a, b) => b[1] - a[1]).forEach(([u, c]) => {
    console.log(`      ${u.slice(0, 20).padEnd(20)} ${c} messages`);
  });

  console.log("\n  ── 33 rows ↔ 912 messages: overlap ──");
  const rpcLineUsers = new Set(rows.map((r: any) => r.line_user_id).filter(Boolean));
  let reachable = 0;
  let orphan = 0;
  (allMsgs ?? []).forEach((m: any) => {
    if (rpcLineUsers.has(m.line_user_id)) reachable++;
    else orphan++;
  });
  console.log(`    ✅ ถึง: ${reachable} (จาก ${rows.length} rows ที่ได้)`);
  console.log(`    ❌ ไม่ถึง: ${orphan} (912 - ${reachable})`);

  console.log("\n  ── owner 33a80907 ผูก LINE OA อะไร? ──");
  const { data: accounts } = await db.from("connect_external_accounts")
    .select("external_account_id, owner_user_id")
    .eq("provider", "line")
    .eq("owner_user_id", OWNER_ID);
  console.log(JSON.stringify(accounts, null, 2));

  console.log("\n  ── conversations 17 แถว — external_account_id มีอะไร (ตรงกับ OA ไหม) ──");
  const { data: allConvs } = await db.from("conversations").select("id, external_account_id, external_conversation_key, channel_type");
  const extAccounts = new Set<string>();
  (allConvs ?? []).forEach((c: any) => {
    if (c.external_account_id) extAccounts.add(c.external_account_id);
  });
  console.log(`    unique external_account_id ใน conversations: ${extAccounts.size}`);
  [...extAccounts].forEach((e) => console.log(`      ${e}`));
  console.log(`    (owner ผูก: ${accounts?.[0]?.external_account_id})`);
  console.log(`    → match: ${extAccounts.has(accounts?.[0]?.external_account_id ?? "") ? "✅" : "❌"}`);
})();
