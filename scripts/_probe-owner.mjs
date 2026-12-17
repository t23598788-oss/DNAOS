import fs from "node:fs";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
const H = { apikey: key, Authorization: "Bearer " + key };
const get = async (p) => {
  const r = await fetch(url + "/rest/v1/" + p, { headers: H });
  return { status: r.status, body: await r.json() };
};
for (const t of ["standalone_documents","invoices","companies","document_artifacts","message_attachments","receipt_documents","storage_resources"]) {
  const { body } = await get(t + "?select=*&limit=2");
  console.log(t + " sample:", JSON.stringify(Array.isArray(body) ? body : body).slice(0, 600));
}
const sd = await get("standalone_documents?select=owner_user_id,document_type&limit=1000");
const byOwner = {};
for (const r of sd.body ?? []) byOwner[r.owner_user_id ?? "null"] = (byOwner[r.owner_user_id ?? "null"] ?? 0) + 1;
console.log("standalone_documents rows:", (sd.body ?? []).length, "byOwner:", JSON.stringify(byOwner));
const types = {};
for (const r of sd.body ?? []) types[r.document_type] = (types[r.document_type] ?? 0) + 1;
console.log("document_types:", JSON.stringify(types));
const inv = await get("invoices?select=owner_user_id,invoice_status&limit=1000");
console.log("invoices rows:", (inv.body ?? []).length, "byOwner:", JSON.stringify((inv.body ?? []).reduce((a,r)=>{a[r.owner_user_id ?? "null"]=(a[r.owner_user_id ?? "null"]??0)+1;return a;},{})));
const art = await get("document_artifacts?select=kind,mime_type,size_bytes,storage_path&limit=1000");
console.log("artifacts rows:", (art.body ?? []).length, "sample:", JSON.stringify((art.body ?? []).slice(0,3)));
const ma = await get("message_attachments?select=mime_type,size_bytes,storage_path&limit=1000");
console.log("message_attachments rows:", (ma.body ?? []).length, "sample:", JSON.stringify((ma.body ?? []).slice(0,3)));
const rd = await get("receipt_documents?select=document_type,media_path,media_size_bytes,media_mime_type,source_channel&limit=1000");
console.log("receipt_documents rows:", (rd.body ?? []).length, "types:", JSON.stringify((rd.body ?? []).reduce((a,r)=>{a[r.document_type]=(a[r.document_type]??0)+1;return a;},{})));
const sr = await get("storage_resources?select=path,size_bytes&limit=1000");
console.log("storage_resources rows:", (sr.body ?? []).length, "bytes:", (sr.body ?? []).reduce((s,r)=>s+Number(r.size_bytes||0),0));
