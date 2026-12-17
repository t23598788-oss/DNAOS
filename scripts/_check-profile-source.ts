/** Diagnostic probe: reads line_events profile source rows. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

(async () => {
  const { data: events } = await db.from("line_events").select("line_user_id, line_name, line_picture").not("line_name", "is", null).limit(5);
  console.log("=== line_events (ชื่อ/รูป) ===");
  console.log(JSON.stringify(events, null, 2));

  const { data: profiles } = await db.from("line_profiles").select("line_user_id, display_name, picture_url").limit(5);
  console.log("\n=== line_profiles ===");
  console.log(JSON.stringify(profiles, null, 2));

  const { count: msgCount } = await db.from("messages").select("*", { count: "exact", head: true }).eq("provider", "line");
  console.log(`\n=== messages ทั้งหมด: ${msgCount} ===`);
})();
