import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  // ใช้ service role query pg_proc
  const { data, error } = await db.rpc("line_workspace_messages_for_owner", {
    p_owner_user_id: "00000000-0000-0000-0000-000000000000",
    p_limit: 1,
  });
  console.log(`  RPC exists, 0-user test: ${error ? "ERR " + error.message : "✅ ok"}`);

  // อยากเห็น definition — query pg_proc ตรงๆ ผ่าน SQL ไม่ได้ (ต้อง psql)
  // แต่ทดสอบได้ว่า RPC resolve ผ่านอะไร — โดยตรวจ 33 rows
})();
