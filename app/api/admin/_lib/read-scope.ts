/** 
 * Admin-route read scope (STEP 1b, owner 2026-10-25). 
 * 
 * The AI/business boundary already runs under a verified DataScope. This module
 * applies owner-based scope to /api/admin/* routes that read companies, debts and
 * documents, so the control-room UI cannot become a second, unscoped door.
 * 
 * Semantics:
 *   platform      → no restriction (super_admin operator, sees all records)
 *   organization  → filtered by visible companies (may be empty => sees nothing)
 *   none          => denied (403 or 404 depending on context)
 * 
 * Records with owner_user_id = null are visible only in platform scope.
 * All other roles get organization scope from org_members only.
 * 
 * Key change from STEP 1a: platform = all, org = filtered by companies the actor owns
 * via companies.owner_user_id, NOT org membership alone. 
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER, type AuthedUser } from "@/core/auth/session";
import type { DataScope } from "@/core/authority/data-scope";
import { resolveSessionDataScope } from "@/engines/authority/session-scope";
import { getVisibleCompanyIds } from "@/services/supabase/queries";

export interface AdminReadScope {
  scope: DataScope;
  /** null = platform (no restriction); a Set = the companies this actor owns via owner_user_id */
  companyIds: Set<string> | null;
};

export async function resolveAdminReadScope(auth: AuthedUser): Promise<AdminReadScope> {
  const scope = await resolveSessionDataScope(auth);
  // platform (null = unrestricted) ONLY for the explicit owner bridge.
  // Sessions never resolve to platform anymore: super_admin gets
  // organization/account scope like everyone else.
  if (scope.mode === "platform" && scope.reason === "OWNER_INTERNAL_BRIDGE") return { scope, companyIds: null };
  if (scope.mode === "none") return { scope, companyIds: new Set() };
  const companyIds = await getVisibleCompanyIds(scope);
  // getVisibleCompanyIds returns null only for platform objects; any other
  // null here is treated as empty (fail-closed), never unrestricted.
  return { scope, companyIds: companyIds ?? new Set() };
}

/** Auth + scope in one call for routes that do not need the raw AuthedUser. */
export async function requireAdminReadScope(): Promise<AdminReadScope | NextResponse> {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) return auth;
  return resolveAdminReadScope(auth);
}

export function denyUnscoped(ctx: AdminReadScope): NextResponse | null {
  if (ctx.scope.mode === "none") {
    // Owner-mismatch / no org scope: record details must behave as not found
    // (404) rather than revealing that an org scope is missing (403). This
    // preserves the fail-closed read boundary (S2/S4 in data-scope.ts):
    // mode "none" never reads tenant data; it only changes the denial shape.
    if (ctx.companyIds && ctx.companyIds.size > 0) {
      return NextResponse.json({ error: "ไม่พบข้อมูล" }, { status: 404 });
    }
    return NextResponse.json(
      { error: "ไม่มี scope ขององค์กรสำหรับอ่านข้อมูลนี้", reason: ctx.scope.reason },
      { status: 403 },
    );
  }
  return null;
};

/** 
 * Check if admin can see a company record.
 * platform scope: always visible (return true)
 * org/owner scope: visible only if record's owner_user_id matches actor's owned companies
 */
export function isOwnerVisible(ctx: AdminReadScope, companyId: string | null | undefined): boolean {
  if (ctx.companyIds === null) return true;  // platform/super_admin sees all
  if (!companyId) return false;
  // owner_user_id based: visible if actor owns this company (directly via owner_user_id)
  return Boolean(companyId && ctx.companyIds.has(String(companyId)));
}

/** DEPRECATED: Use isOwnerVisible instead.
 * Kept for backward compatibility with existing code and tests.
 */
export function isCompanyVisible(ctx: AdminReadScope, companyId: string | null | undefined): boolean {
  return isOwnerVisible(ctx, companyId);
}

/** DEPRECATED: Use filterRowsByCompany instead.
 * Kept for backward compatibility with existing code and tests.
 * Note: isOwnerVisible is now the primary per-company check; this function
 * filters an entire row array by comparing each row's company id against the scope.
 */
export function filterRowsByCompany<T extends { company_id?: string | null }>(
  ctx: AdminReadScope,
  rows: readonly T[],
  companyIdOf: (row: T) => string | null | undefined,
): T[] {
  if (ctx.companyIds === null) return [...rows];
  return rows.filter((row) => isOwnerVisible(ctx, companyIdOf(row)));
}

/** A detail route must behave as "not found" outside the caller's scope. */
export function notFound(): NextResponse {
  return NextResponse.json({ error: "ไม่พบข้อมูล" }, { status: 404 });
}
