import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
const env = {};
for (const f of [".env.local"]) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
const db = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

const d = await db.from("documents").select("*").limit(1);
console.log("documents probe:", JSON.stringify({ status: d.status, count: d.count, error: d.error, sampleKeys: d.data && d.data[0] ? Object.keys(d.data[0]) : null }));

for (const t of ["documents","document_versions"]) {
  const r = await db.from(t).select("*", { count: "exact", head: true });
  console.log("EXACT " + t + ":", JSON.stringify({ status: r.status, count: r.count, code: r.error?.code, msg: r.error?.message }));
}

const ids = await db.from("connect_external_accounts").select("*").eq("provider","line");
console.log("ACC_COLUMNS:", JSON.stringify(ids.data && ids.data[0] ? Object.keys(ids.data[0]) : ids.error));

const owner = "33a80907-9112-43a4-b7d6-555830b5beb2";
const owners = await db.from("line_events").select("*", { count: "exact", head: true })
  .eq("extracted->>channel_destination", "U1a53f582650575fbf4b0918d7c2a5818");
console.log("line_events for OA:", JSON.stringify({ count: owners.count, code: owners.error?.code, msg: owners.error?.message }));

const withMedia = await db.from("line_events").select("*", { count: "exact", head: true })
  .eq("extracted->>channel_destination", "U1a53f582650575fbf4b0918d7c2a5818").not("media_path","is",null);
console.log("line_events with media_path:", JSON.stringify({ count: withMedia.count, code: withMedia.error?.code, msg: withMedia.error?.message }));

const top = await db.storage.from("attachments").list("", { limit: 1000 });
const folders = (top.data ?? []).filter(e => !e.id).map(e => e.name);
console.log("top-level entries:", (top.data ?? []).length, "folders:", folders.length, JSON.stringify(folders.slice(0,15)));
for (const folder of folders.slice(0, 10)) {
  const l = await db.storage.from("attachments").list(folder, { limit: 1000 });
  const bytes = (l.data ?? []).reduce((s,e) => s + Number(e.metadata?.size || 0), 0);
  console.log("  folder " + folder + ": files=" + (l.data ?? []).length + " bytes=" + bytes);
}
const rootFiles = (top.data ?? []).filter(e => e.id);
console.log("root files:", rootFiles.length, "bytes:", rootFiles.reduce((s,e)=>s+Number(e.metadata?.size||0),0));
