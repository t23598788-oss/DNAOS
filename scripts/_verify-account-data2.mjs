import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const owner = "33a80907-9112-43a4-b7d6-555830b5beb2";
const acc = (await db.from("connect_external_accounts").select("external_account_id").eq("owner_user_id", owner)).data.map(a=>a.external_account_id);
const cv1 = await db.from("conversations").select("id").eq("owner_user_id", owner);
const cv2 = acc.length ? await db.from("conversations").select("id").in("external_account_id", acc) : { data: [] };
const convIds = [...new Set([...(cv1.data||[]), ...(cv2.data||[])].map(c=>c.id))];
console.log("owned conversations:", convIds.length);
const msgIds = [];
for (let i=0;i<convIds.length;i+=100) {
  const r = await db.from("messages").select("id").eq("provider","line").in("conversation_id", convIds.slice(i,i+100));
  msgIds.push(...(r.data||[]).map(m=>m.id));
}
console.log("owned messages:", msgIds.length);
const att = [];
for (let i=0;i<msgIds.length;i+=100) {
  const r = await db.from("message_attachments").select("storage_path,size_bytes,mime_type").in("message_id", msgIds.slice(i,i+100));
  att.push(...(r.data||[]));
}
const listed = await db.storage.from("attachments").list("line-media", { limit: 1000 });
const sizeMap = new Map((listed.data||[]).map(e=>["line-media/"+e.name, Number(e.metadata?.size||0)]));
let bytes = 0; for (const a of att) bytes += Number(a.size_bytes ?? sizeMap.get(a.storage_path) ?? 0);
const ext = {}; for (const a of att) { const e=(a.storage_path.split(".").pop()||"").toLowerCase(); ext[e]=(ext[e]||0)+1; }
console.log("owned attachments:", att.length, "bytes:", bytes, "=>", (bytes/1048576).toFixed(2), "MB", "ext:", JSON.stringify(ext));
const inv = await db.from("invoices").select("id",{count:"exact"}).eq("owner_user_id", owner);
const sd = await db.from("standalone_documents").select("id,document_type",{count:"exact"}).eq("owner_user_id", owner);
const co = await db.from("companies").select("id",{count:"exact"}).eq("owner_user_id", owner);
console.log("invoices:", inv.count, "| standalone:", sd.count, JSON.stringify((sd.data||[]).reduce((a,r)=>{a[r.document_type]=(a[r.document_type]||0)+1;return a;},{})) , "| companies:", co.count);
const vers = [];
for (const [k, ids] of [["invoice_id",(inv.data||[]).map(r=>r.id)],["standalone_document_id",(sd.data||[]).map(r=>r.id)]]) {
  if (!ids.length) continue;
  const v = await db.from("document_versions").select("id").in(k, ids);
  vers.push(...(v.data||[]).map(r=>r.id));
}
const art = await db.from("document_artifacts").select("storage_path,size_bytes,mime_type,kind").in("document_version_id", vers);
console.log("owned artifacts:", (art.data||[]).length, "bytes:", (art.data||[]).reduce((s,a)=>s+Number(a.size_bytes||0),0), "types:", JSON.stringify((art.data||[]).reduce((a,r)=>{a[r.kind]=(a[r.kind]||0)+1;return a;},{})));
const msgs = await db.rpc("line_workspace_messages_for_owner", { p_owner_user_id: owner, p_limit: 1000 });
console.log("workspace messages:", msgs.error ? "ERR " + msgs.error.message : (msgs.data||[]).length);
const signed = await db.storage.from("attachments").createSignedUrl(att[0]?.storage_path ?? "line-media/623092349966483543.jpg", 60);
console.log("signed url ok:", !!signed.data?.signedUrl, signed.error?.message ?? "");
console.log("total owned media MB:", (((art.data||[]).reduce((s,a)=>s+Number(a.size_bytes||0),0) + bytes)/1048576).toFixed(2));
