import fs from "node:fs";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
const spec = await (await fetch(url + "/rest/v1/", { headers: { apikey: key, Authorization: "Bearer " + key } })).json();
const want = ["document_canonical","document_versions","document_groups","document_artifacts","message_attachments","storage_resources","invoices","receipt_documents","payment_orders","companies","partners","line_events","messages","profiles","standalone_documents","invoice_payment_summary"];
for (const t of want) {
  const d = spec.definitions?.[t];
  if (!d) { console.log(t + ": (missing)"); continue; }
  console.log(t + " => " + Object.keys(d.properties || {}).join(","));
}
