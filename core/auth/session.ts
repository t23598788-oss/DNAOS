import { getServerSupabaseClient } from "@/gateway/auth";
import permissions from "@/registry/permissions.json";
import { resolveIdentityContext, type ProfileLookup, type LinkedIdentity } from "@/core/identity/identity";

export type AppRole =
  | "super_admin"
  | "admin"
  | "employee"
  | "partner"
  | "customer"
  | "ai_service";

export interface AuthedUser {
  id: string;
  email: string;
  role: AppRole;
  /** linked provider identities (Identity Layer) — identifiers only, never credentials */
  identities?: LinkedIdentity[];
  /** THE profiles row for this human (=== id unless resolved via email fallback) */
  canonicalProfileId?: string;
  /**
   * How the canonical profile was resolved (STEP 1 authority separation):
   * "id" = this auth user owns the profile row; "email" = matched by email,
   * which is NOT proof of identity and therefore carries NO organization scope.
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
  // canonical profile (id first, EMAIL fallback → same row, never a new one)
  // → linked provider identities — the CHAIN lives in the layer; this file
  // only keeps the query (core cannot import services — gateway pattern) and
  // delegates. Connections/credentials stay behind core/connector-loader
  // (server capability code only); /login reveals none of it.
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
  const confirmedAt = (user as { email_confirmed_at?: string | null; confirmed_at?: string | null }).email_confirmed_at
    ?? (user as { confirmed_at?: string | null }).confirmed_at
    ?? null;

  return {
    id: user.id,
    email: user.email ?? "",
    role: ctx.canonical.role as AppRole,
    identities: ctx.identities,
    canonicalProfileId: ctx.canonical.profileId,
    resolvedBy: ctx.canonical.resolvedBy,
    emailConfirmed: Boolean(confirmedAt),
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