// SYSTEM_ADMIN_SCOPE (2026-12 scope hardening): central/system data under
// registry ADMIN_TIER only. No tenant business rows are read here, so no
// tenant company filter applies; super_admin system tier must never be
// used as a business-data scope on other routes. Writes carry canonical
// actor via resolveActorProfileId where audit_logs.actor_user_id is written.
/**
 * GET /api/admin/connectors/catalog — real, merged Connector Catalog
 * (DB connectors + AI Worker Adapter Registry + Integration Gateway
 * adapters) for the /admin/connectors 3-pane UI. Read-only, no live/
 * costed calls — see app/api/admin/connectors/_lib/catalog.ts.
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER } from "@/core/auth/session";
import { buildConnectorCatalog, groupByFamily } from "../_lib/catalog";

export async function GET() {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) return auth;

  const catalog = await buildConnectorCatalog();
  return NextResponse.json({ catalog, groups: groupByFamily(catalog) });
}