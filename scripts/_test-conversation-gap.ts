import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  console.log("═══════════════════════════════════════════════════════════");
  console.log("① conversations — ทุกแถว (ดูว่าใครมี/ไม่มี owner_user_id)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: convs } = await db.from("conversations").select("*").order("created_at", { ascending: false });
  console.log(`  total conversations: ${convs?.length ?? 0}`);
  console.log("");
  (convs ?? []).forEach((c: any, i) => {
    const hasOwner = c.owner_user_id ? "✅" : "❌";
    const hasExt = c.external_account_id ? "✅" : "❌";
    console.log(`  ${i + 1}. id=${c.id?.slice(0, 8)}`);
    console.log(`     channel_type: ${c.channel_type ?? "(null)"}`);
    console.log(`     owner_user_id: ${c.owner_user_id?.slice(0, 8) ?? "(null)"} ${hasOwner}`);
    console.log(`     external_account_id: ${c.external_account_id ?? "(null)"} ${hasExt}`);
    console.log(`     created_at: ${c.created_at?.slice(0, 19)}`);
  });

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("② messages → conversation mapping (มีแถวไหม)");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: msgGroups } = await db.from("messages").select("conversation_id, provider");
  const byConv = new Map<string, number>();
  (msgGroups ?? []).forEach((m: any) => {
    const k = m.conversation_id ?? "(null)";
    byConv.set(k, (byConv.get(k) ?? 0) + 1);
  });
  console.log(`  messages กระจายใน ${byConv.size} conversations`);
  console.log("");
  // เทียบกับ conversations ที่มี
  const convIds = new Set((convs ?? []).map((c: any) => c.id));
  let orphanMessages = 0;
  let reachableMessages = 0;
  for (const [convId, count] of byConv) {
    if (convIds.has(convId)) reachableMessages += count;
    else orphanMessages += count;
  }
  console.log(`  ✅ messages ที่มี conversation ตรง:     ${reachableMessages}`);
  console.log(`  ❌ messages ที่ไม่มี conversation ตรง:  ${orphanMessages}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("③ RPC — ผลกับ owner user");
  console.log("═══════════════════════════════════════════════════════════");
  const { data: profiles } = await db.from("profiles").select("id, email");
  for (const p of profiles ?? []) {
    const { data: rpc } = await db.rpc("line_workspace_messages_for_owner", {
      p_owner_user_id: p.id,
      p_limit: 100,
    });
    const count = Array.isArray(rpc) ? rpc.length : 0;
    console.log(`  ${(p as any).email?.padEnd(32)} → ${count} rows`);
  }

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("④ ถ้า RPC ควรจะคืนทั้งหมด — ต้องมีอะไรใน conversations?");
  console.log("═══════════════════════════════════════════════════════════");
  const ownerId = "33a80907-9112-43a4-b7d6-555830b5beb2";
  const { data: lineAccount } = await db.from("connect_external_accounts")
    .select("external_account_id, owner_user_id")
    .eq("provider", "line")
    .eq("owner_user_id", ownerId)
    .maybeSingle();
  console.log(`  LINE OA ที่ owner ผูก: ${lineAccount?.external_account_id}`);
  console.log(`  → conversations ต้องมี external_account_id = "${lineAccount?.external_account_id}"`);
  console.log(`  → conversations ต้องมี owner_user_id = "${ownerId}"`);

  const { count: matchingConvs } = await db.from("conversations")
    .select("*", { count: "exact", head: true })
    .eq("external_account_id", lineAccount?.external_account_id)
    .eq("owner_user_id", ownerId);
  console.log(`  → conversations ที่ตรงทั้ง 2: ${matchingConvs ?? 0} / ${convs?.length ?? 0}`);

  console.log("\n═══════════════════════════════════════════════════════════");
  console.log("⑤ conversations เก่า — มี column อะไรบ้าง");
  console.log("═══════════════════════════════════════════════════════════");
  const oldest = (convs ?? []).filter((c: any) => !c.owner_user_id || !c.external_account_id)[0];
  if (oldest) {
    console.log("  sample conversation ที่ขาด:");
    console.log(JSON.stringify(oldest, null, 2).slice(0, 800));
  } else {
    console.log("  ✅ ทุก conversations มี owner_user_id + external_account_id");
  }
})();
