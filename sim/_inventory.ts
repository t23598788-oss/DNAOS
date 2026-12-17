/** sim/_inventory.ts — READ-ONLY schema/data inventory for scenario design. */
import { createClient } from "@supabase/supabase-js";
import { loadEnv } from "./env";
loadEnv();

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
  auth: { persistSession: false },
});
const OWNER = "33a80907-9112-43a4-b7d6-555830b5beb2";

const tables = [
  "companies", "business_profiles", "organizations", "org_members", "identities",
  "pit_profiles", "pit_materials", "material_types", "material_source_evidence",
  "vehicle_types", "vehicles", "driver_profiles", "driver_equipment_permissions",
  "equipment_assets", "equipment_telemetry_pings", "maintenance_tickets",
  "jobs", "customer_orders", "customer_sites", "business_events",
  "invoices", "invoice_items", "documents", "document_versions", "document_artifacts",
  "standalone_documents", "receipt_documents", "debt_events", "payment_allocations",
  "company_expenses", "partner_payable_requests", "payables", "payout_audit_log",
  "products", "stock_items", "stock_movements", "inventory_items",
  "ai_tasks", "line_events", "messages", "connect_external_accounts",
];
const q = async (t: string) => {
  const { count, error } = await db.from(t).select("*", { count: "exact", head: true });
  return error ? { table: t, error: error.code } : { table: t, count };
};
const out: any[] = [];
for (const t of tables) out.push(await q(t));
console.log(JSON.stringify({ tables: out }, null, 0));

const own = async (t: string, col = "owner_user_id") => {
  const { count, error } = await db.from(t).select("*", { count: "exact", head: true }).eq(col, OWNER);
  return error ? { table: t, error: error.code } : { table: t, ownerRows: count };
};
const owned: any[] = [];
for (const [t, col] of [
  ["companies", "owner_user_id"], ["pit_profiles", "owner_user_id"], ["vehicles", "owner_user_id"],
  ["equipment_assets", "owner_user_id"], ["jobs", "owner_user_id"], ["business_events", "owner_user_id"],
  ["invoices", "owner_user_id"], ["standalone_documents", "owner_user_id"], ["company_expenses", "owner_user_id"],
] as const) owned.push(await own(t, col));
console.log(JSON.stringify({ owned }, null, 0));

for (const [t, sel, extra] of [
  ["pit_profiles", "id,name,is_open,owner_user_id", ""],
  ["material_types", "id,name,unit,density_ton_per_cbm", ""],
  ["vehicle_types", "id,name,load_capacity", ""],
  ["equipment_assets", "id,name,kind,status,owner_user_id", ""],
  ["customer_orders", "id,order_no,status,customer_company_id,created_at", "order=created_at.desc&limit=3"],
  ["invoices", "id,invoice_no,invoice_status,total_amount,owner_user_id", "order=created_at.desc&limit=5"],
  ["standalone_documents", "id,document_no,document_type,status,total_amount,owner_user_id", "order=created_at.desc&limit=5"],
] as const) {
  const { data, error } = await db.from(t).select(sel).limit(5);
  console.log(JSON.stringify({ sample: t, error: error?.code, rows: data }, null, 0));
}
