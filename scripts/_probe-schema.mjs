import fs from "node:fs";
const env = {};
for (const line of fs.readFileSync(".env.local","utf8").split("\n")) {
  const m = line.match(/^\s*([A-Za-z0-9_]+)\s*=\s*(.*)\s*$/);
  if (m && !env[m[1]]) env[m[1]] = m[2].replace(/^["']|["']$/g,"");
}
const url = env.NEXT_PUBLIC_SUPABASE_URL, key = env.SUPABASE_SERVICE_ROLE_KEY;
const res = await fetch(url + "/rest/v1/", { headers: { apikey: key, Authorization: "Bearer " + key } });
const spec = await res.json();
const tables = Object.keys(spec.definitions || {}).sort();
console.log("TABLES(" + tables.length + "):");
console.log(tables.join(", "));
