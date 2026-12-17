import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const att = await db.from("message_attachments").select("message_id,storage_path").limit(1000);
const ids = [...new Set((att.data||[]).map(a=>a.message_id))];
const msgs = [];
for (let i=0;i<ids.length;i+=100) {
  const r = await db.from("messages").select("id,source_line_event_id,direction,message_type,conversation_id").in("id", ids.slice(i,i+100));
  msgs.push(...(r.data||[]));
}
console.log("attachments:", (att.data||[]).length, "messages:", msgs.length);
console.log("sample msg:", JSON.stringify(msgs.slice(0,3)));
const events = await db.from("line_events").select("id,extracted,channel_destination,direction").limit(2000);
const destByEvent = new Map((events.data||[]).map(e=>[e.id, e.channel_destination ?? e.extracted?.channel_destination ?? null]));
const counts = {};
for (const m of msgs) counts[String(destByEvent.get(m.source_line_event_id) ?? "NO_EVENT")] = (counts[String(destByEvent.get(m.source_line_event_id) ?? "NO_EVENT")] ?? 0) + 1;
console.log("attachment messages by channel_destination:", JSON.stringify(counts));
const convs = [...new Set(msgs.map(m=>m.conversation_id).filter(Boolean))];
const cv = await db.from("conversations").select("*").in("id", convs.slice(0,3));
console.log("conversations columns:", cv.data?.[0] ? Object.keys(cv.data[0]).join(",") : cv.error?.message);
console.log("conversation rows:", JSON.stringify(cv.data?.slice(0,3)));
