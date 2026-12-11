import type { User } from "@supabase/supabase-js";

/**
 * Identity Layer — the ONE central module (owner, 2026-09-24).
 *
 * DESIGN: "1 human = 1 canonical user/profile; many linked identities":
 *   canonical user   = exactly ONE public.profiles row per human, enforced
 *                      DB-side by migration 20260927000001 (unique
 *                      lower(email) + handle_new_user keeps the ORIGINAL row
 *                      when the same email arrives via another provider camp);
 *   linked identities = Supabase Auth's native auth.identities, surfaced on
 *                      the session User as user.identities — read ONLY here
 *                      (single-reader invariant, enforced by
 *                      scripts/identity-layer-test.ts);
 *   resolution chain  = session → canonical profile by the AUTH USER ID only →
 *                      linked identities — exactly what getAuthedUser delegates
 *                      below. There is NO email lookup (P0 SECURITY CLOSURE,
 *                      2026-11-30): an email is a claim, never proof of
 *                      ownership, so no session can inherit another account's
 *                      profile, role or data by presenting the same address.
 *                      Cross-provider continuity comes from GoTrue itself —
 *                      the provider identities it links onto ONE auth user —
 *                      which is the authorized, auditable link this layer
 *                      exposes. Two auth users are NEVER merged here; the DB
 *                      trigger keeps the original profile and the unmatched
 *                      session resolves to null (deny), not to a guess.
 *   connections       = Connect credentials/tokens (LINE/GitHub/…) live
 *                      BEHIND this layer: runtime reaches them only via
 *                      core/connector-loader (server capability code). /login
 *                      must never reveal any of this complexity.
 *
 * PASSWORD RULE: a password is NEVER spread across providers. The system's
 * only password belongs to the local email identity (login maintenance
 * fallback); Google/Apple/Microsoft keep their own OAuth sessions/tokens,
 * handled entirely inside Supabase Auth — nothing to copy, nothing shared.
 *
 * No secrets are read, stored, or logged here: provider + provider id are
 * identifiers, never credentials.
 */

export interface LinkedIdentity {
  /** login provider camp: "email" | "google" | "apple" | "azure" | … */
  provider: string;
  /** provider-scoped subject id (UserIdentity.id — NOT a credential) */
  providerId: string;
  /** email this identity presented at link time, when available */
  email: string | null;
  /** when GoTrue recorded this link (audit trail of the authorized link) */
  linkedAt: string | null;
  /** last time this linked identity was used to sign in */
  lastSignInAt: string | null;
}

export interface CanonicalProfile {
  /** THE profiles row for this human (same row across every provider) */
  profileId: string;
  email: string;
  role: string;
  resolvedBy: "id" | "email";
}

export interface IdentityContext {
  canonical: CanonicalProfile;
  identities: LinkedIdentity[];
  primaryProvider: string | null;
}

/** GoTrue fields that state whether THIS session's email was verified. */
export interface EmailVerification {
  email_confirmed_at?: string | null;
  confirmed_at?: string | null;
}

/**
 * The ONE confirmation predicate. A provider identity may present an email that
 * GoTrue has not verified (e.g. an OAuth account whose email is unverified);
 * that value must never be used to reach an existing profile — otherwise the
 * session inherits that profile's role purely from a typed/presented address.
 */
export function isConfirmedEmail(user: EmailVerification): boolean {
  return Boolean(user.email_confirmed_at ?? user.confirmed_at ?? null);
}

/** Injectable profile lookup (query stays with the caller — core→gateway rule). */
export type ProfileLookup = (
  key: { field: "id" | "email"; value: string },
) => Promise<{ id: string; role: string } | null>;

/** The ONLY reader of user.identities in the system. */
export function extractLinkedIdentities(user: Pick<User, "identities">): LinkedIdentity[] {
  return (user.identities ?? []).map((i) => ({
    provider: i.provider,
    providerId: i.id,
    email: typeof i.identity_data?.email === "string" ? (i.identity_data.email as string) : null,
    linkedAt: typeof i.created_at === "string" ? i.created_at : null,
    lastSignInAt: typeof i.last_sign_in_at === "string" ? i.last_sign_in_at : null,
  }));
}

/**
 * session → canonical profile → linked identities. The profile is looked up by
 * the session's OWN auth user id — the only key that proves ownership. Returns
 * null when no canonical profile exists for that id; creation stays in the DB
 * trigger and this layer never inserts and never looks up by email.
 *
 * P0 SECURITY CLOSURE (2026-11-30): "ห้ามรวมกรรมสิทธิ์และสิทธิ์ระหว่างบัญชี
 * ด้วยอีเมลเพียงอย่างเดียว" — the previous confirmed-email fallback still let a
 * second auth user resolve into an existing profile by address alone. It is
 * gone. Multi-provider continuity now depends entirely on GoTrue's own
 * identity link: when a provider is linked onto the SAME auth user, the id is
 * unchanged and everything (profile, role, data) follows that human; when
 * GoTrue did not link it, the session resolves to null and is denied. An
 * operator must link identities deliberately through Supabase Auth — the
 * platform never guesses, and every link is visible in `auth.identities`
 * (provider, subject, created_at, last_sign_in_at) for audit.
 */
export async function resolveIdentityContext(
  user: Pick<User, "id" | "email" | "identities">,
  lookup: ProfileLookup,
): Promise<IdentityContext | null> {
  const row = await lookup({ field: "id", value: user.id });
  if (!row) return null;

  const identities = extractLinkedIdentities(user);
  return {
    canonical: { profileId: row.id, email: user.email ?? "", role: row.role, resolvedBy: "id" },
    identities,
    primaryProvider: identities[0]?.provider ?? null,
  };
}
