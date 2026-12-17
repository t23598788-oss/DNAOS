/** Diagnostic probe: reads raw messages rows via Supabase and compares with the RPC contract. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  console.log("\n── A. messages schema (มี line_user_id column ไหม) ──");
  const { data: sampleMsg } = await db.from("messages").select("*").limit(1);
  if (sampleMsg && sampleMsg.length > 0) {
    const m = sampleMsg[0] as any;
    const keys = Object.keys(m);
    console.log(`  columns: ${keys.join(", ")}`);
    console.log(`  has line_user_id: ${keys.includes("line_user_id")}`);
    console.log(`  has line_name:    ${keys.includes("line_name")}`);
    console.log(`  has line_picture: ${keys.includes("line_picture")}`);
    console.log(`  sample full row:`);
    console.log(JSON.stringify(m, null, 2).slice(0, 800));
  }

  console.log("\n── B. conversations schema ──");
  const { data: sampleConv } = await db.from("conversations").select("*").limit(1);
  if (sampleConv && sampleConv.length > 0) {
    console.log(`  columns: ${Object.keys(sampleConv[0] as any).join(", ")}`);
    console.log(`  sample full row:`);
    console.log(JSON.stringify(sampleConv[0], null, 2).slice(0, 600));
  }

  console.log("\n── C. external_conversation_key — ค่าจริง 17 แถว ──");
  const { data: convs } = await db.from("conversations").select("id, channel_type, external_conversation_key, external_account_id, owner_user_id").order("created_at", { ascending: false });
  (convs ?? []).forEach((c: any, i) => {
    console.log(`  ${i+1}. ${c.id?.slice(0,8)}`);
    console.log(`     type:  "${c.channel_type}"`);
    console.log(`     key:   "${c.external_conversation_key ?? "(null)"}"`);
    console.log(`     acct:  "${c.external_account_id ?? "(null)"}"`);
    console.log(`     owner: "${c.owner_user_id?.slice(0,8) ?? "(null)"}"`);
  });

  console.log("\n── D. 33 rows ที่ owner เห็น — conversation_id เต็ม ──");
  const OWNER_ID = "33a80907-9112-43a4-b7d6-555830b5beb2";
  const { data: rpcRows } = await db.rpc("line_workspace_messages_for_owner", { p_owner_user_id: OWNER_ID, p_limit: 100 });
  const rows = Array.isArray(rpcRows) ? rpcRows : [];
  const convIds = [...new Set(rows.map((r: any) => r.conversation_id))];
  console.log(`  unique conversation_id (เต็ม):`);
  convIds.forEach((id) => console.log(`    ${id}`));

  console.log("\n── E. conversation_id เหล่านั้นอยู่ใน conversations table ไหม ──");
  for (const cid of convIds) {
    const { data: c } = await db.from("conversations").select("id, external_account_id, owner_user_id, external_conversation_key").eq("id", cid).maybeSingle();
    if (c) {
      console.log(`  ✅ ${cid.slice(0, 8)}`);
      console.log(`     ext_key: "${(c as any).external_conversation_key}"`);
      console.log(`     ext_acct: ${(c as any).external_account_id ?? "(null)"}`);
      console.log(`     owner:    ${(c as any).owner_user_id?.slice(0,8) ?? "(null)"}`);
    } else {
      console.log(`  ❌ ${cid.slice(0, 8)} — ไม่มีใน conversations (ลบไปแล้ว?)`);
    }
  }

  console.log("\n── F. 912 messages ทั้งหมด — external_account_id ใน conversations ──");
  const { data: allMsgs } = await db.from("messages").select("conversation_id").eq("provider", "line");
  const mConvIds = [...new Set((allMsgs ?? []).map((m: any) => m.conversation_id))];
  console.log(`  unique conversations ที่ messages อ้างถึง: ${mConvIds.length}`);
  console.log(`  (เทียบกับ conversations table ที่มี 17 แถว)`);

  let matchCount = 0;
  let orphanCount = 0;
  for (const cid of mConvIds) {
    const { data: c } = await db.from("conversations").select("id").eq("id", cid).maybeSingle();
    if (c) matchCount++;
    else orphanCount++;
  }
  console.log(`  ✅ conversations มีใน table: ${matchCount}`);
  console.log(`  ❌ conversations ไม่มีใน table (orphan): ${orphanCount}`);

  console.log("\n── G. Orphan messages count ──");
  if (orphanCount > 0) {
    console.log(`  ${orphanCount} conversations ถูกอ้างถึงโดย messages แต่ไม่มีใน conversations table`);
    console.log(`  → นี่คือสาเหตุที่ 879 messages ไม่ถึง owner!`);
  }
})();
