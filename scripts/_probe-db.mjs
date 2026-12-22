import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const f of [".env.local", ".env"]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const url = env.NEXT_PUBLIC_SUPABASE_URL;
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.log("MISSING_ENV url=" + !!url + " key=" + !!key); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });
console.log("URL =", url);
const ping = await db.from("connect_external_accounts").select("id", { count: "exact", head: true });
console.log("PING =", ping.error ? "FAILED " + ping.error.code + " " + ping.error.message : "OK count=" + ping.count);
for (const t of ["documents","document_versions","messages","line_events","connect_external_accounts"]) {
  const r = await db.from(t).select("*", { count: "exact", head: true });
  console.log("COUNT " + t + " =", r.error ? "ERR " + r.error.code + " " + r.error.message : r.count);
}
const owners = await db.from("connect_external_accounts").select("external_account_id,owner_user_id").eq("provider","line").limit(20);
console.log("LINE_ACCOUNTS =", owners.error ? owners.error.message : JSON.stringify(owners.data));
async function walk(prefix, acc) {
  let offset = 0;
  for (;;) {
    const { data, error } = await db.storage.from("attachments").list(prefix, { limit: 1000, offset, sortBy: { column: "name", order: "asc" } });
    if (error) { acc.error = error.message; return acc; }
    if (!data || !data.length) return acc;
    for (const e of data) {
      const path = prefix ? prefix + "/" + e.name : e.name;
      if (!e.id && !e.metadata) await walk(path, acc);
      else { acc.files += 1; acc.bytes += Number((e.metadata && e.metadata.size) || 0); }
    }
    if (data.length < 1000) return acc;
    offset += 1000;
  }
}
const acc = { files: 0, bytes: 0 };
await walk("", acc);
console.log("STORAGE attachments =", JSON.stringify(acc), "=>", (acc.bytes/1048576).toFixed(2), "MB");
