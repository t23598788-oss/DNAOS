import { getServerSupabaseClient } from "@/gateway/auth";
import permissions from "@/registry/permissions.json";
import { isConfirmedEmail, resolveIdentityContext, type ProfileLookup, type LinkedIdentity } from "@/core/identity/identity";
import { cookies } from "next/headers";
import { sanitizeOrgCookie } from "./orgContext";

type RoleRow = { role: string | null };
const ROLE_RANK: Record<string, number> = {
  customer: 1,
  partner: 2,
  employee: 3,
  admin: 4,
  super_admin: 5,
  ai_service: 5,
};
const ORG_ROLE_TO_APP: Record<string, AppRole> = {
  owner: "admin",
  admin: "admin",
  employee: "employee",
  member: "employee",
};
function asAppRole(v: string | null | undefined): AppRole | null {
  if (!v) return null;
  const r = v.trim().toLowerCase();
  return (ROLE_RANK[r] ? (r as AppRole) : null);
}
function strongestRole(candidates: Array<string | null | undefined>, fallback: AppRole): AppRole {
  let best: AppRole = fallback;
  let bestRank = ROLE_RANK[best] ?? 0;
  for (const c of candidates) {
    const role = asAppRole(c);
    if (!role) continue;
    const rank = ROLE_RANK[role] ?? 0;
    if (rank > bestRank) { best = role; bestRank = rank; }
  }
  return best;
}

export type AppRole =
  | "super_admin"
  | "admin"
  | "employee"
  | "partner"
  | "customer"
  | "ai_service";

export interface AuthedUser {
  avatarPath?: string | null;
  id: string;
  email: string;
  role: AppRole;
  /** linked provider identities (Identity Layer) — identifiers only, never credentials */
  identities?: LinkedIdentity[];
  /** THE profiles row for this human (=== id unless resolved via email fallback) */
  canonicalProfileId?: string;
  /**
   * How the canonical profile was resolved (STEP 1 authority separation).
   * P0 SECURITY CLOSURE (2026-11-30): resolution is by auth user id ONLY, so a
   * real session always reports "id". The legacy "email" member stays in the
   * type for already-stored evidence, but this runtime never produces it —
   * authority loaders still reject it if it ever appears.
   */
  resolvedBy?: "id" | "email";
  /** GoTrue-confirmed email for this session — organization scope requires it. */
  emailConfirmed?: boolean;
}

// P0 IDENTITY (owner directive 2026-11-30): the stable ownership key is the
// canonical profiles.id — never the email, never the transient session id.
// When an auth user resolves to an existing profile by email (separate auth
// user, same human), the session id and the profile id are DIFFERENT, so any
// writer that stores `auth.id` as owner would strand the row outside the
// human's account. Every ownership read/write goes through this one function.
export function resolveActorProfileId(user: Pick<AuthedUser, "id" | "canonicalProfileId">): string {
  return user.canonicalProfileId ?? user.id;
}

export const ADMIN_TIER = permissions.role_tiers.admin_tier as AppRole[];
export const SUPER_ADMIN_ONLY = permissions.role_tiers.super_admin_only as AppRole[];
export const ANY_AUTHENTICATED = permissions.role_tiers.any_authenticated as AppRole[];

// The one place that resolves "who is making this request" from the shared
// Supabase Auth session cookie (TASK-001) — every requireAuth/requireAuthPage
// call goes through this, so there is exactly one session-reading code path.
export async function getAuthedUser(): Promise<AuthedUser | null> {
  const supabase = await getServerSupabaseClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (!user) {
    console.log("[TRACE-AUTH] getAuthedUser: no user", { userError: userError?.message });
    return null;
  }

  // Identity Layer (core/identity/identity.ts, owner 2026-09-24): session →
  // canonical profile BY AUTH USER ID (no email lookup at all as of the P0
  // SECURITY CLOSURE 2026-11-30) → linked provider identities. The CHAIN lives
  // in the layer; this file only keeps the query (core cannot import services —
  // gateway pattern) and delegates. Connections/credentials stay behind
  // core/connector-loader (server capability code only); /login reveals none.
  let lastProfileError: string | undefined;
  const lookup: ProfileLookup = async ({ field, value }) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, role")
      .eq(field, value)
      .maybeSingle();
    lastProfileError = error?.message;
    return data ?? null;
  };
  const ctx = await resolveIdentityContext(user, lookup);

  console.log("[TRACE-AUTH] getAuthedUser", {
    userId: user.id,
    userEmail: user.email,
    profileFound: !!ctx,
    profileId: ctx?.canonical.profileId,
    profileRole: ctx?.canonical.role,
    profileResolvedBy: ctx?.canonical.resolvedBy,
    linkedProviders: ctx?.identities.map((i) => i.provider) ?? [],
    profileError: lastProfileError,
  });

  if (!ctx) return null;

  // STEP 1: expose the session's verification state so authority loaders can
  // refuse organization scope for unverified / email-fallback identities.
  // The predicate itself lives in the Identity Layer (one definition), so the
  // email fallback above and this flag can never disagree.
  const emailConfirmed = isConfirmedEmail(user);

  // Role is resolved for the SELECTED organization context only. We never
  // choose the highest membership across all orgs and reuse it globally.
  // Account = auth user id; Organization = explicit workspace org cookie;
  // Resource/event rights remain enforced by owner/org-scoped queries and
  // tenant scope. Without a valid selected org membership, fall back to the
  // base profile role (no elevation).
  const cookieStore = await cookies();
  const selectedOrg = sanitizeOrgCookie(cookieStore.get("dna_org_context")?.value);
  let scopedRole: AppRole | null = null;
  if (selectedOrg) {
    const { data: membership } = await supabase
      .from("org_members")
      .select("role")
      .eq("user_id", user.id)
      .eq("organization_id", selectedOrg)
      .maybeSingle();
    scopedRole = ORG_ROLE_TO_APP[(membership as RoleRow | null)?.role ?? ""] ?? null;
  }
  const effectiveRole = scopedRole ?? (ctx.canonical.role as AppRole);

  return {
    id: user.id,
    email: user.email ?? "",
    avatarPath: typeof user.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url.startsWith(`avatars/${user.id}/`)
      ? user.user_metadata.avatar_url : null,
    role: effectiveRole,
    identities: ctx.identities,
    canonicalProfileId: ctx.canonical.profileId,
    resolvedBy: ctx.canonical.resolvedBy,
    emailConfirmed,
  };
}

// Access token for the rare call site (core/config/company-settings.ts) that
// needs to hand a user-scoped Supabase client to a function outside core/auth,
// so Postgres RLS checks auth.role()/auth.uid() as the real signed-in user.
export async function getAccessToken(): Promise<string | null> {
  const supabase = await getServerSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();
  return session?.access_token ?? null;
}