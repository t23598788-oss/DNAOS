/** Diagnostic probe: reads conversations rows via Supabase and compares with the RPC contract. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① conversations — ค่าจริงเทียบกับที่ RPC ต้องการ");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: convs } = await db.from("conversations").select("*").limit(5);
  console.log("  sample 3 conversations:");
  (convs ?? []).slice(0, 3).forEach((c: any) => {
    console.log(`    id=${c.id?.slice(0, 8)}`);
    console.log(`      owner_user_id:        ${c.owner_user_id}`);
    console.log(`      external_account_id:  ${c.external_account_id}`);
    console.log(`      channel_type:         "${c.channel_type}"`);
    console.log(`      provider:             ${c.provider ?? "(none)"}`);
  });

  console.log("\n  ── unique values ใน conversations ──");
  const { data: allConvs } = await db.from("conversations").select("channel_type, owner_user_id, external_account_id");
  const channelTypes = new Set<string>();
  const owners = new Set<string>();
  const extAccts = new Set<string>();
  (allConvs ?? []).forEach((c: any) => {
    channelTypes.add(c.channel_type ?? "(null)");
    owners.add(c.owner_user_id ?? "(null)");
    extAccts.add(c.external_account_id ?? "(null)");
  });
  console.log(`    channel_type values:   ${[...channelTypes].map(v => `"${v}"`).join(", ")}`);
  console.log(`    owner_user_id values:  ${[...owners].map(v => v.slice(0, 8)).join(", ")}`);
  console.log(`    external_account_ids:  ${[...extAccts].map(v => v.slice(0, 20)).join(", ")}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② connect_external_accounts — owner_user_id ตรงกับ conversations ไหม");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: accounts } = await db.from("connect_external_accounts").select("provider, external_account_id, owner_user_id").eq("provider", "line");
  console.log("  LINE accounts:");
  (accounts ?? []).forEach((a: any) => {
    console.log(`    external_account_id:  ${a.external_account_id}`);
    console.log(`    owner_user_id:        ${a.owner_user_id}`);
  });

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ messages — provider + conversation_id");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: msgs } = await db.from("messages").select("provider, direction, conversation_id, body_text").limit(5);
  console.log("  sample 3 messages:");
  (msgs ?? []).slice(0, 3).forEach((m: any) => {
    console.log(`    provider:        "${m.provider}"`);
    console.log(`    direction:       "${m.direction}"`);
    console.log(`    conversation_id: ${m.conversation_id?.slice(0, 8)}`);
    console.log(`    body_text:       ${m.body_text?.slice(0, 40) ?? "(null)"}`);
  });

  console.log("\n  ── messages.provider unique ──");
  const { data: allMsgs } = await db.from("messages").select("provider");
  const providers = new Set<string>();
  (allMsgs ?? []).forEach((m: any) => providers.add(m.provider ?? "(null)"));
  console.log(`    provider values: ${[...providers].map(v => `"${v}"`).join(", ")}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ SIMULATE RPC — ทดสอบทีละ JOIN condition");
  console.log("═══════════════════════════════════════════════════════════");

  const ownerId = "33a80907-9112-43a4-b7d6-555830b5beb2"; // จาก connect_external_accounts
  console.log(`  p_owner_user_id = ${ownerId}`);

  console.log("\n  ── Test A: WHERE c.owner_user_id = p_owner_user_id ──");
  const { count: convByOwner } = await db.from("conversations").select("*", { count: "exact", head: true }).eq("owner_user_id", ownerId);
  console.log(`    conversations ที่ owner ตรง: ${convByOwner}`);

  console.log("\n  ── Test B: WHERE c.channel_type = 'LINE' ──");
  const { count: convByType } = await db.from("conversations").select("*", { count: "exact", head: true }).eq("channel_type", "LINE");
  console.log(`    conversations channel_type='LINE': ${convByType}`);

  console.log("\n  ── Test C: WHERE m.provider = 'line' ──");
  const { count: msgByProvider } = await db.from("messages").select("*", { count: "exact", head: true }).eq("provider", "line");
  console.log(`    messages provider='line': ${msgByProvider}`);

  console.log("\n  ── Test D: JOIN ทั้ง 3 (แบบ RPC) ──");
  const { data: fullJoin, error: joinErr } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: ownerId,
    p_limit: 5,
  });
  if (joinErr) {
    console.log(`    RPC error: ${joinErr.message}`);
  } else {
    console.log(`    RPC returned: ${Array.isArray(fullJoin) ? fullJoin.length : typeof fullJoin} rows`);
    if (Array.isArray(fullJoin) && fullJoin.length > 0) {
      console.log(`    sample:`, JSON.stringify(fullJoin[0], null, 2).slice(0, 300));
    }
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ ถ้า RPC ว่าง — ลอง manual JOIN เพื่อหาว่าตัวไหนขาด");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: manualJoin } = await db
    .from("messages")
    .select("id, conversation_id, provider, conversations!inner(id, owner_user_id, external_account_id, channel_type)")
    .eq("provider", "line")
    .limit(3);
  console.log("  manual join sample (ยังไม่กรอง owner):");
  console.log(JSON.stringify(manualJoin, null, 2).slice(0, 800));

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑥ RPC อีกครั้ง ด้วย auth.id จริงของผู้ใช้");
  console.log("═══════════════════════════════════════════════════════════");
  console.log("  (ต้อง login ผ่าน browser → ค่าของ auth.id)");
  console.log("  ปัจจุบัน profiles มี 3 rows — ลองทุกคน:");
  const { data: profiles } = await db.from("profiles").select("id, email, role");
  (profiles ?? []).forEach((p: any) => {
    console.log(`    ${p.email} (${p.role}) id=${p.id.slice(0, 8)}`);
  });

  console.log("\n  ── ลอง RPC กับทุก profile ──");
  for (const p of profiles ?? []) {
    const { data: rpcData, error: rpcErr } = await db.rpc("line_workspace_messages_for_owner", {
      p_owner_user_id: p.id,
      p_limit: 3,
    });
    const count = rpcErr ? "ERR" : (Array.isArray(rpcData) ? rpcData.length : 0);
    console.log(`    ${(p as any).email?.padEnd(30)} → ${count} rows ${rpcErr ? `(${rpcErr.message.slice(0, 40)})` : ""}`);
  }
})();
