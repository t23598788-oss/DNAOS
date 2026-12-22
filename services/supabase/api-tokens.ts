/**
 * API Token management — ท่อเชื่อม AI ภายนอก
 *
 * ใช้ service role key เพื่อเข้าถึง api_tokens table
 * (anon key ถูก RLS บล็อกไว้)
 */

import { createClient } from "@supabase/supabase-js";

// Exported (2026-08-04, AI Connection Stage 1) so services/ai-connection/*
// reuses this exact client construction instead of duplicating it — same
// service-role posture, one definition.
export class MissingServiceRoleKeyError extends Error {
  constructor() {
    super("SUPABASE_SERVICE_ROLE_KEY is not set — api_tokens table is unreachable");
    this.name = "MissingServiceRoleKeyError";
  }
}

export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  // Fail LOUD but typed (2026-10-24 real-incident fix): when the service-role
  // key is absent (local dev without .env.local secret, drained runtime), an
  // `undefined` client throws an opaque error the caller surfaced as a raw 500.
  // Now the ONE miss is a typed, catchable error every route translates to 503.
  if (!url || !key) throw new MissingServiceRoleKeyError();
  return createClient(url, key, { auth: { persistSession: false } });
}

export interface ApiToken {
  id: string;
  user_email: string;
  token: string;
  label: string;
  scopes: string[];
  last_used_at: string | null;
  created_at: string;
  revoked_at: string | null;
}

// TEMPORARY DIAGNOSTIC (owner-approved, 2026-08-04) — API token UNAUTHORIZED
// root-cause audit. requestId is optional so every other caller of this
// function is unaffected. Logs shape only, never the raw token or a hash.
// Remove once root cause is confirmed from real Production logs.
export async function validateApiToken(token: string, requestId?: string): Promise<ApiToken | null> {
  const { data, error } = await serviceClient()
    .from("api_tokens")
    .select("id, user_email, token, label, scopes, last_used_at, created_at, revoked_at")
    .eq("token", token)
    .is("revoked_at", null)
    .single();

  if (requestId) {
    console.log("[validateApiToken][diag]", JSON.stringify({
      request_id: requestId,
      database_query_error_code: error?.code ?? null,
      matching_row_found: !!data,
      matched_row_revoked: data ? data.revoked_at !== null : null,
    }))
  }

  if (error || !data) return null;

  // อัพเดท last_used_at แบบ fire-and-forget
  const updatePromise = serviceClient()
    .from("api_tokens")
    .update({ last_used_at: new Date().toISOString() })
    .eq("id", data.id)

  if (requestId) {
    updatePromise.then(({ error: updateError }) => {
      console.log("[validateApiToken][diag]", JSON.stringify({
        request_id: requestId,
        last_used_update_success: !updateError,
      }))
    })
  } else {
    updatePromise.then(() => {})
  }

  return data as ApiToken;
}

export async function listTokensForEmail(email: string): Promise<ApiToken[]> {
  const { data, error } = await serviceClient()
    .from("api_tokens")
    .select("id, user_email, token, label, scopes, last_used_at, created_at, revoked_at")
    .eq("user_email", email)
    .is("revoked_at", null)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as ApiToken[];
}

/**
 * Scopes the system ACTUALLY enforces today. Explicit allow-list, derived from
 * the only consumers that exist:
 *   - "read"                 → app/api/v1/mcp/governance/_lib/auth.ts (read tier) + every read-only MCP tool
 *   - "governance:read"      → same auth helper's read tier (accepted synonym)
 *   - "governance:propose"   → session-proposals / registry-proposals / contractor.task.claim / contractor.evidence.submit
 *   - "machine:status"       → read-only local machine status commands (e.g. computer.system.status) via /api/v1/query.
 *                              Explicit capability grant; not implied by org role.
 *   - "machine:control"      → commanding machine actions (computer.* requiring confirmation).
 *                              Strictly stronger than machine:status; never implied by read/status.
 * Deliberately ABSENT: "write" (supabase/migrations/20260705000006_api_tokens.sql
 * documents it as "ยังไม่รองรับ" — no runtime implements it), any wildcard, and
 * any admin scope. Adding one of those requires the runtime to exist first.
 */
export const ALLOWED_API_TOKEN_SCOPES = ["read", "governance:read", "governance:propose", "machine:status", "machine:control"] as const;
export type ApiTokenScope = (typeof ALLOWED_API_TOKEN_SCOPES)[number];

// Commands that expose local machine control/status. These require an explicit
// token capability (machine:status) and are never authorized by org role alone.
export const MACHINE_STATUS_COMMANDS = new Set<string>(["computer.system.status"]);

/**
 * คำสั่งควบคุมเครื่อง (computer.*) และคำสั่งอ่านทะเบียน Driver ไม่เปิดแก่ token ทั่วไป (read)
 * แยกสิทธิ์อ่านสถานะออกจากสิทธิ์สั่งงาน:
 *  - อ่านสถานะ/อ่านทะเบียน (ไม่ต้องยืนยัน) → machine:status
 *  - สั่งงานที่ต้องยืนยัน (requires_confirmation ในทะเบียน) → machine:control
 * token เดิมที่ไม่มี scope เหล่านี้จะไม่ถูกขยายสิทธิ์อัตโนมัติ
 * (validateApiTokenScopes คงพฤติกรรมเดิม: ไม่ขอ scope ย่อย จะได้เฉพาะ ["read"])
 */
export function isMachineControlCommand(command: string): boolean {
  return (
    MACHINE_STATUS_COMMANDS.has(command) ||
    command.startsWith("computer.") ||
    command === "registry.list_drivers" ||
    command === "registry.get_driver"
  );
}

export function requiredScopeForCommand(command: string): ApiTokenScope {
  if (isMachineControlCommand(command)) {
    return (command === "computer.system.status" ||
            command === "registry.list_drivers" ||
            command === "registry.get_driver")
      ? "machine:status"
      : "machine:control";
  }
  return "read";
}

export function tokenHasScope(scopes: string[] | null | undefined, required: ApiTokenScope): boolean {
  const s = new Set((scopes ?? []).map((x) => String(x)));
  if (required === "read") return s.has("read") || s.has("governance:read");
  if (required === "machine:status") return s.has("machine:status") || s.has("machine:control");
  return s.has(required);
}

// TODO (contractor/MCP runtime activation — PAUSED, Owner 2026-09-23, TASK-082):
// Runtime activation intentionally deferred until DNA OS Owner Settings / Credential
// Authorization surface is available. Do not create alternate token/credential path.
// Issuing a contractor token ([read, governance:propose]) and activating the
// contractor runtime must go through that canonical Owner-authorised surface later —
// not through an ad-hoc call, temporary UI, or a new issuer introduced here.

/**
 * Validate a REQUESTED scope set. The requester here is always the
 * admin-authenticated issuer (POST /api/admin/api-tokens); a contractor/MCP
 * client can never supply scopes — its routes never read such a field.
 * `read` is implied whenever any higher scope is granted, and omitting the
 * argument keeps the historical default exactly as it was: ["read"].
 */
export function validateApiTokenScopes(
  input: unknown,
): { ok: true; scopes: ApiTokenScope[] } | { ok: false; rejected: string[] } {
  if (input === undefined || input === null) return { ok: true, scopes: ["read"] };
  if (!Array.isArray(input)) return { ok: false, rejected: [String(input)] };
  const requested = [...new Set(input.map((s) => String(s).trim()).filter((s) => s.length > 0))];
  const rejected = requested.filter((s) => !ALLOWED_API_TOKEN_SCOPES.includes(s as ApiTokenScope));
  if (rejected.length > 0) return { ok: false, rejected };
  if (requested.length === 0) return { ok: true, scopes: ["read"] };
  return {
    ok: true,
    scopes: (requested.includes("read") ? requested : ["read", ...requested]) as ApiTokenScope[],
  };
}

export async function createApiToken(email: string, label: string, scopes?: string[]): Promise<ApiToken> {
  const validated = validateApiTokenScopes(scopes);
  if (!validated.ok) {
    // fail-closed: an unknown/wildcard/admin scope never reaches the database
    throw new Error(`API_TOKEN_SCOPE_NOT_ALLOWED:${validated.rejected.join(",")}`);
  }

  const { data, error } = await serviceClient()
    .from("api_tokens")
    .insert({ user_email: email, label, scopes: validated.scopes })
    .select("id, user_email, token, label, scopes, last_used_at, created_at, revoked_at")
    .single();

  if (error) throw new Error(error.message);
  return data as ApiToken;
}

export async function revokeApiToken(id: string, email: string): Promise<void> {
  const { error } = await serviceClient()
    .from("api_tokens")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", id)
    .eq("user_email", email); // guard: เจ้าของเท่านั้น

  if (error) throw new Error(error.message);
}

/**
 * The token's canonical profile (id + current role). Used by /api/v1/query to
 * build the read scope — the role alone is not enough once reads are
 * organization-scoped. Missing profile ⇒ null ⇒ no scope ⇒ DENY (fail-closed).
 */
export async function getApiTokenCallerProfile(
  email: string,
): Promise<{ id: string; role: string | null } | null> {
  const { data, error } = await serviceClient()
    .from("profiles")
    .select("id, role")
    .ilike("email", email)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data?.id) return null;
  return { id: String(data.id), role: (data.role as string | null) ?? null };
}

/** Token → caller role (single-value convenience over the profile reader). */
export async function getApiTokenCallerRole(email: string): Promise<string | null> {
  const profile = await getApiTokenCallerProfile(email);
  return profile?.role ?? null;
}

export type TokenCallerAuthorization = {
  profile: { id: string; role: string | null } | null;
  orgRoles: string[];
  hasAdminTierMembership: boolean;
  hasAdminTierProfileRole: boolean;
  // Gateway access requires a real account + admin-tier authority evidence from the same
  // identity/membership contract. Data access and machine-control capability are checked
  // separately (tenant scope + token scope/capability) — this flag is NOT sufficient alone.
  gatewayAccountAllowed: boolean;
  reason: string;
};

const ADMIN_TIER_ROLES = new Set(["super_admin", "admin", "employee"]);
const ORG_ROLE_TO_ADMIN_TIER = new Set(["owner", "admin"]);

export async function resolveApiTokenCallerAuthorization(email: string): Promise<TokenCallerAuthorization> {
  const profile = await getApiTokenCallerProfile(email);
  if (!profile?.id) {
    return {
      profile: null,
      orgRoles: [],
      hasAdminTierMembership: false,
      hasAdminTierProfileRole: false,
      gatewayAccountAllowed: false,
      reason: "PROFILE_NOT_FOUND",
    };
  }

  const profileRole = (profile.role ?? "").trim().toLowerCase();
  const hasAdminTierProfileRole = ADMIN_TIER_ROLES.has(profileRole);
  const isPlatformSuperAdmin = profileRole === "super_admin";

  const { data: memberships, error } = await serviceClient()
    .from("org_members")
    .select("role")
    .eq("user_id", profile.id);
  if (error) throw new Error(error.message);

  const orgRoles = Array.from(new Set((memberships ?? []).map((m: any) => String(m.role ?? "").trim().toLowerCase()).filter(Boolean)));
  const hasAdminTierMembership = orgRoles.some((r) => ORG_ROLE_TO_ADMIN_TIER.has(r));

  // Same identity contract as session: account authority may come from profile role
  // or from an actual org membership. This does NOT grant data/machine access by itself.
  const gatewayAccountAllowed = isPlatformSuperAdmin || hasAdminTierProfileRole || hasAdminTierMembership;
  const reason = isPlatformSuperAdmin
    ? "PLATFORM_SUPER_ADMIN"
    : hasAdminTierProfileRole
      ? "PROFILE_ADMIN_TIER"
      : hasAdminTierMembership
        ? "ORG_MEMBERSHIP_ADMIN_TIER"
        : "NO_ADMIN_TIER_AUTHORITY";

  return { profile, orgRoles, hasAdminTierMembership, hasAdminTierProfileRole, gatewayAccountAllowed, reason };
}
