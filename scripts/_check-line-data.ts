/** Diagnostic probe: counts rows in a set of tables. */

import { createClient } from "@supabase/supabase-js";
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

async function count(t: string) {
  const { count, error } = await db.from(t).select("*", { count: "exact", head: true });
  return error ? `ERR ${error.message.slice(0, 40)}` : `${count} rows`;
}

(async () => {
  for (const t of ["line_events", "line_profiles", "company_line_links", "connect_external_identities", "connect_external_accounts", "business_events", "companies", "partners"]) {
    console.log(`  ${t.padEnd(35)} ${await count(t)}`);
  }
})();
