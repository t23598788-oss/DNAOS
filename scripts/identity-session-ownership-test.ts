/**
 * identity-session-ownership-test.ts — P0 identity/session/ownership invariants
 * (owner directive 2026-11-30).
 *
 * These are the four promises the runtime must keep, checked against the real
 * source (no fixtures, no mocks):
 *
 *   I  Identity      a human is identified by the stable canonical profiles.id
 *                    — never by email, display name, role or a transient session id
 *   S  Session       one Supabase session, persisted as cookies, refreshed by the
 *                    existing middleware path, revoked server-side on logout
 *   O  Ownership     platform role ≠ organization membership ≠ ownership; a
 *                    platform-only policy is never changed by an org member
 *   C  Continuity    account-scoped cookies are cleared on logout so the next
 *                    account in the same browser cannot inherit them
 *
 * Source truth only — PASS/FAIL; exit 1 on any FAIL.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { decideWorkspaceOrg } from "../core/auth/orgContext";
import {
  createOAuthState,
  verifyOAuthState,
  OAUTH_STATE_TTL_SECONDS,
  type OAuthStateVerdict,
} from "../core/auth/oauthState";

const reasonOf = (verdict: OAuthStateVerdict): string => (verdict.ok ? "OK" : verdict.reason);

const ROOT = process.cwd();
const read = (p: string) => readFileSync(join(ROOT, p), "utf8");

let pass = 0;
let fail = 0;
function check(name: string, ok: boolean, detail = ""): void {
  if (ok) {
    pass += 1;
    console.log(`  PASS  ${name}`);
  } else {
    fail += 1;
    console.log(`  FAIL  ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

const sessionSrc = read("core/auth/session.ts");
const identitySrc = read("core/identity/identity.ts");
const orgRouteSrc = read("app/api/workspace/org-context/route.ts");
const chatSrc = read("app/api/chat/route.ts");
const logoutSrc = read("app/api/auth/logout/route.ts");
const loginSrc = read("app/login/page.tsx");
const middlewareSrc = read("middleware.ts");
const browserSrc = read("services/supabase/browser.ts");
const pluginsRouteSrc = read("app/api/admin/plugins/permissions/route.ts");
const pluginsPageSrc = read("app/workspace/plugins/page.tsx");
const platformAccountsSrc = read("engines/connect/platformAccounts.ts");
const autoLoginSrc = read("app/api/auth/auto-login/route.ts");
const oauthCallbackSrc = read("app/api/connectors/oauth/callback/[slug]/route.ts");
const oauthAuthorizeSrc = read("app/api/connectors/oauth/authorize/[slug]/route.ts");
const oauthStateSrc = read("core/auth/oauthState.ts");
const explainSrc = read("app/api/explain/route.ts");
const connectorsMigration = read("supabase/migrations/20260706000004_connectors.sql");
const connectIdentityMigration = read("supabase/migrations/20260923000003_connect_external_identity.sql");
const screenVisionSrc = read("app/api/admin/screen-vision/route.ts");
const buildEventSrc = read("app/api/admin/line-customers/[lineUserId]/build-event/route.ts");
const chatConfirmSrc = read("app/api/chat/confirm/route.ts");

// Session-minting scan: no runtime module may create a user/session for someone
// else. Only the human-driven /login + /auth/confirm verification is allowed.
function walk(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "node_modules" || entry === ".next" || entry.startsWith(".")) continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (/\.(ts|tsx)$/.test(p)) out.push(p);
  }
  return out;
}
const sessionMinters = ["app", "core", "services", "engines", "gateway", "plugins"]
  .flatMap((dir) => walk(join(ROOT, dir)))
  .filter((file) =>
    // call sites only (a comment that names the API is not a call)
    /\.auth\.admin\.generateLink\s*\(|\.auth\.admin\.createUser\s*\(|\.auth\.signInWithPassword\s*\(/.test(
      readFileSync(file, "utf8"),
    ),
  );

console.log("\n=== I — identity is the stable user id, not email/role/name ===");
check(
  "I1 one ownership resolver exists and prefers the canonical profile id",
  sessionSrc.includes("export function resolveActorProfileId") &&
    sessionSrc.includes("user.canonicalProfileId ?? user.id"),
);
check(
  "I2 canonical profile resolution uses the auth user id ONLY (email is not a lookup key)",
  identitySrc.includes('field: "id"') &&
    !/field:\s*"email"/.test(identitySrc) &&
    identitySrc.includes("resolvedBy: \"id\"") &&
    identitySrc.includes("extractLinkedIdentities"),
);
check(
  "I3 org-context resolves memberships by profile id, not the session id",
  orgRouteSrc.includes("resolveActorProfileId(auth)") &&
    orgRouteSrc.includes("loadMemberships(profileId)") &&
    !orgRouteSrc.includes("loadMemberships(auth.id)"),
);
check(
  "I4 chat ownership (gateway ownerId + memory key) never uses the email",
  chatSrc.includes("ownerId: actorProfileId") &&
    chatSrc.includes("u:${actorProfileId}") &&
    !chatSrc.includes("ownerId: auth.email"),
);
check(
  "I5 tool-policy writes record the profile id, not the email",
  pluginsRouteSrc.includes("resolveActorProfileId(auth)") &&
    !pluginsRouteSrc.includes("auth.email ?? null"),
);

console.log("\n=== S — one persistent, refreshable, revocable session ===");
check(
  "S1 the session cookie is persistent (bounded Max-Age, not never-expiring)",
  browserSrc.includes("SESSION_COOKIE_MAX_AGE") && /SESSION_COOKIE_MAX_AGE\s*=\s*60 \* 60 \* 24 \* \d+/.test(browserSrc),
);
check(
  "S2 middleware refreshes the existing session, it never mints one",
  middlewareSrc.includes("createServerClient") &&
    middlewareSrc.includes("supabase.auth.getUser()") &&
    middlewareSrc.includes("response.cookies.set") &&
    !middlewareSrc.includes("signIn") &&
    !middlewareSrc.includes("verifyOtp"),
);
check(
  "S3 /login resumes an existing verified session instead of asking for a new OTP",
  loginSrc.includes("sb.auth.getUser()") && loginSrc.includes("window.location.replace"),
);
check(
  "S4 logout revokes server-side through the one signOut path",
  logoutSrc.includes("supabase.auth.signOut()"),
);
check(
  "S5 the retired password auto-login path still refuses every request",
  autoLoginSrc.includes("410") && autoLoginSrc.includes("AUTH_PATH_RETIRED"),
);
check(
  "S6 the runtime never mints a session on a user's behalf (only the human-driven OTP verify exists)",
  sessionMinters.length === 0,
  sessionMinters.join(", "),
);

console.log("\n=== O — platform role, membership and ownership are separate ===");
check(
  "O1 tool policy is platform-owned: GET readable, POST still ADMIN_TIER",
  pluginsRouteSrc.includes("export async function GET") &&
    pluginsRouteSrc.includes("await requireAuth();") &&
    pluginsRouteSrc.includes("await requireAuth(ADMIN_TIER)"),
);
check(
  "O2 a signed-in non-admin reaches the plugin screen (no role-elevation redirect)",
  pluginsPageSrc.includes("const canEdit = Boolean(user)") &&
    pluginsPageSrc.includes('db.from("profiles").select("role").eq("id", ownerId)') &&
    pluginsPageSrc.includes("ADMIN_TIER.includes(profile?.role as AppRole)") &&
    !/\b(?:redirect|requireAuthPage)\(/.test(pluginsPageSrc),
);
check(
  "O3 org decision denies a non-member even with a valid session",
  (() => {
    const sessions = [{ id: "u1" }];
    const memberships = [{ organizationId: "org-a", role: "owner" }];
    const foreign = decideWorkspaceOrg(sessions[0], memberships, "org-b");
    const own = decideWorkspaceOrg(sessions[0], memberships, "org-a");
    const missing = decideWorkspaceOrg(sessions[0], memberships, "");
    return !foreign.ok && foreign.code === "ORG_NOT_MEMBER" && own.ok && !missing.ok;
  })(),
);

console.log("\n=== V — connections and provider identities belong to a proven owner ===");
check(
  "V1 the connection-secret write path requires the same ADMIN_TIER human as Connect",
  oauthCallbackSrc.includes("getAuthedUser()") &&
    oauthCallbackSrc.includes("ADMIN_TIER.includes(user.role)") &&
    oauthCallbackSrc.indexOf("ADMIN_TIER.includes(user.role)") <
      oauthCallbackSrc.indexOf("await updateConnector("),
);
check(
  "V2 connectors is platform-owned: the table has no account/owner column to scope by",
  connectorsMigration.includes("CREATE TABLE IF NOT EXISTS public.connectors") &&
    !/[\s(](owner_id|profile_id|user_id)[\s,]/.test(
      connectorsMigration.split("CREATE TABLE IF NOT EXISTS public.connector_webhook_events")[0] ?? "",
    ) &&
    connectorsMigration.includes("USING (false)"),
);
check(
  "V3 per-account external identities are service-role only, never read by a user-facing route",
  connectIdentityMigration.includes("enable row level security") &&
    connectIdentityMigration.includes("service_role_only") &&
    !/\.from\(["']connect_external_/.test(pluginsPageSrc + pluginsRouteSrc) &&
    platformAccountsSrc.includes('.eq("owner_user_id", ownerUserId)') &&
    pluginsPageSrc.includes("account?.ownerUserId !== ownerId || account.provider !== provider") &&
    pluginsPageSrc.includes('.select("status,enabled,auth_type")') &&
    pluginsPageSrc.includes('.eq("slug", slug)'),
);
check(
  "V4 no ownership key is the email or the transient session id",
  chatConfirmSrc.includes("ownerId: actorProfileId") &&
    !chatConfirmSrc.includes("ownerId: auth.id") &&
    screenVisionSrc.includes("ownerId: resolveActorProfileId(auth)") &&
    buildEventSrc.includes("ownerId: resolveActorProfileId(auth)"),
);
check(
  "V5 identity is never merged by email; an unconfirmed email still blocks organization scope",
  !/field:\s*"email"/.test(identitySrc) &&
    identitySrc.includes("GoTrue") &&
    identitySrc.includes("auth.identities") &&
    sessionSrc.includes("emailConfirmed,"),
);
check(
  "V6 OAuth state is bound to the initiating session + connector, expires, and is single-use",
  oauthStateSrc.includes("randomBytes(32)") &&
    oauthStateSrc.includes("WRONG_INITIATOR") &&
    oauthStateSrc.includes("OAUTH_STATE_TTL_SECONDS * 1000") &&
    oauthAuthorizeSrc.includes("createOAuthState({ connectorId: connector.id, userId: user.id })") &&
    oauthAuthorizeSrc.includes("maxAge: OAUTH_STATE_TTL_SECONDS") &&
    oauthCallbackSrc.includes("verifyOAuthState({") &&
    oauthCallbackSrc.indexOf("verifyOAuthState({") < oauthCallbackSrc.indexOf("await updateConnector(") &&
    oauthCallbackSrc.includes("maxAge: 0"),
);
check(
  "V8 an account-owned pit cannot be read through the service-role explain route by another account",
  explainSrc.includes("PIT_NOT_OWNED") &&
    explainSrc.includes("resolveActorProfileId(authResult)") &&
    explainSrc.includes("ADMIN_TIER.includes(authResult.role)"),
);
check(
  "V7 real state round-trip passes; wrong initiator/connector/expiry/tampered nonce/missing cookie are all denied",
  (() => {
    const now = 1_700_000_000_000;
    const issued = createOAuthState({ connectorId: "conn-1", userId: "user-a", now });
    const base = {
      rawCookie: issued.cookieValue,
      state: issued.state,
      connectorId: "conn-1",
      userId: "user-a",
      now: now + 60_000,
    };
    const [connectorId, nonce] = issued.state.split(".");
    const tamperedNonce = (nonce.startsWith("a") ? "b" : "a") + nonce.slice(1);
    const wrongInitiator = verifyOAuthState({ ...base, userId: "user-b" });
    const wrongConnector = verifyOAuthState({ ...base, connectorId: "conn-2" });
    const expired = verifyOAuthState({ ...base, now: now + OAUTH_STATE_TTL_SECONDS * 1000 + 1 });
    const future = verifyOAuthState({ ...base, now: now - 1 });
    const tampered = verifyOAuthState({ ...base, state: `${connectorId}.${tamperedNonce}` });
    const missing = verifyOAuthState({ ...base, rawCookie: null });
    return (
      verifyOAuthState(base).ok &&
      reasonOf(wrongInitiator) === "WRONG_INITIATOR" &&
      reasonOf(wrongConnector) === "WRONG_CONNECTOR" &&
      reasonOf(expired) === "EXPIRED" &&
      reasonOf(future) === "EXPIRED" &&
      reasonOf(tampered) === "NONCE_MISMATCH" &&
      reasonOf(missing) === "NO_STATE"
    );
  })(),
);

console.log("\n=== C — continuity is account-scoped, not session-scoped ===");
check(
  "C1 logout clears the organization cookie (next account starts clean)",
  logoutSrc.includes("ORG_CONTEXT_COOKIE") && logoutSrc.includes("maxAge: 0"),
);
check(
  "C2 org context is stored as an httpOnly cookie with a bounded lifetime",
  orgRouteSrc.includes("httpOnly: true") && orgRouteSrc.includes("maxAge: COOKIE_MAX_AGE") && orgRouteSrc.includes("60 * 60 * 24 * 30"),
);

console.log(`\nidentity-session-ownership: ${pass} PASS / ${fail} FAIL`);
process.exit(fail === 0 ? 0 : 1);
