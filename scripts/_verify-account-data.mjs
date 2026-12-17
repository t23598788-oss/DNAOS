import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const owner = (await db.from("invoices").select("owner_user_id").limit(1)).data?.[0]?.owner_user_id;
console.log("owner from data:", owner);
const inv = await db.from("invoices").select("id,invoice_no,total_amount",{count:"exact"}).eq("owner_user_id", owner);
const sd = await db.from("standalone_documents").select("id,document_no,document_type",{count:"exact"}).eq("owner_user_id", owner);
const co = await db.from("companies").select("id,name",{count:"exact"}).eq("owner_user_id", owner);
console.log("invoices:", inv.count, inv.data?.map(r=>r.invoice_no));
console.log("standalone:", sd.count, sd.data?.map(r=>r.document_no+":"+r.document_type));
console.log("companies:", co.count, co.data?.map(r=>r.name));
const vers = [];
for (const t of [["invoice_id", inv.data.map(r=>r.id)], ["standalone_document_id", sd.data.map(r=>r.id)]]) {
  if (!t[1].length) continue;
  const v = await db.from("document_versions").select("id").in(t[0], t[1]);
  vers.push(...(v.data||[]).map(r=>r.id));
}
console.log("owned versions:", vers.length);
const art = await db.from("document_artifacts").select("storage_path,size_bytes,mime_type").in("document_version_id", vers);
console.log("artifacts:", (art.data||[]).length, "bytes:", (art.data||[]).reduce((s,a)=>s+Number(a.size_bytes||0),0));
const acc = (await db.from("connect_external_accounts").select("external_account_id,owner_user_id").eq("owner_user_id", owner)).data;
console.log("line accounts:", JSON.stringify(acc));
const ev = await db.from("line_events").select("id").in("extracted->>channel_destination", acc.map(a=>a.external_account_id));
console.log("owned events:", (ev.data||[]).length);
const msgIds = [];
for (let i=0;i<(ev.data||[]).length;i+=100) {
  const part = (ev.data||[]).slice(i,i+100).map(e=>e.id);
  const ms = await db.from("messages").select("id").eq("provider","line").in("source_line_event_id", part);
  msgIds.push(...(ms.data||[]).map(m=>m.id));
}
console.log("owned messages:", msgIds.length);
const att = [];
for (let i=0;i<msgIds.length;i+=100) {
  const part = msgIds.slice(i,i+100);
  const a = await db.from("message_attachments").select("storage_path,size_bytes,mime_type").in("message_id", part);
  att.push(...(a.data||[]));
}
console.log("attachments:", att.length);
const listed = await db.storage.from("attachments").list("line-media", { limit: 1000 });
const sizeMap = new Map((listed.data||[]).map(e=>["line-media/"+e.name, Number(e.metadata?.size||0)]));
let attBytes = 0;
for (const a of att) attBytes += Number(a.size_bytes ?? sizeMap.get(a.storage_path) ?? 0);
console.log("attachment bytes:", attBytes, "=>", (attBytes/1048576).toFixed(2), "MB");
const artBytes = (art.data||[]).reduce((s,a)=>s+Number(a.size_bytes||0),0);
console.log("owned media total:", ((artBytes+attBytes)/1048576).toFixed(2), "MB");
const msgs = await db.rpc("line_workspace_messages_for_owner", { p_owner_user_id: owner, p_limit: 1000 });
console.log("rpc messages:", msgs.error ? "ERR "+msgs.error.message : (msgs.data||[]).length);
const slips = await db.from("receipt_documents").select("id",{count:"exact"}).in("line_event_id", (ev.data||[]).slice(0,100).map(e=>e.id));
console.log("owned slips (first 100 events):", slips.count);
