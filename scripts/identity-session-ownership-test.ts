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
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { decideWorkspaceOrg } from "../core/auth/orgContext";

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
const autoLoginSrc = read("app/api/auth/auto-login/route.ts");
const oauthCallbackSrc = read("app/api/connectors/oauth/callback/[slug]/route.ts");
const connectorsMigration = read("supabase/migrations/20260706000004_connectors.sql");
const connectIdentityMigration = read("supabase/migrations/20260923000003_connect_external_identity.sql");
const screenVisionSrc = read("app/api/admin/screen-vision/route.ts");
const buildEventSrc = read("app/api/admin/line-customers/[lineUserId]/build-event/route.ts");
const chatConfirmSrc = read("app/api/chat/confirm/route.ts");

console.log("\n=== I — identity is the stable user id, not email/role/name ===");
check(
  "I1 one ownership resolver exists and prefers the canonical profile id",
  sessionSrc.includes("export function resolveActorProfileId") &&
    sessionSrc.includes("user.canonicalProfileId ?? user.id"),
);
check(
  "I2 canonical profile resolution is id-first with an explicit email fallback",
  identitySrc.includes('field: "id"') &&
    identitySrc.includes('field: "email"') &&
    identitySrc.includes("resolvedBy"),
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

console.log("\n=== O — platform role, membership and ownership are separate ===");
check(
  "O1 tool policy is platform-owned: GET readable, POST still ADMIN_TIER",
  pluginsRouteSrc.includes("export async function GET") &&
    pluginsRouteSrc.includes("await requireAuth();") &&
    pluginsRouteSrc.includes("await requireAuth(ADMIN_TIER)"),
);
check(
  "O2 a signed-in non-admin reaches the plugin screen (no role-elevation redirect)",
  pluginsPageSrc.includes("canManage = ADMIN_TIER.includes(user.role)") &&
    !pluginsPageSrc.includes("else if (!ADMIN_TIER.includes(user.role))"),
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
    !pluginsPageSrc.includes("connect_external_") &&
    !pluginsRouteSrc.includes("connect_external_"),
);
check(
  "V4 no ownership key is the email or the transient session id",
  chatConfirmSrc.includes("ownerId: actorProfileId") &&
    !chatConfirmSrc.includes("ownerId: auth.id") &&
    screenVisionSrc.includes("ownerId: resolveActorProfileId(auth)") &&
    buildEventSrc.includes("ownerId: resolveActorProfileId(auth)"),
);
check(
  "V5 an unconfirmed email resolves to no profile (no cross-account merge by email alone)",
  identitySrc.includes("export function isConfirmedEmail") &&
    identitySrc.includes("user.email && isConfirmedEmail(user)") &&
    sessionSrc.includes("emailConfirmed,"),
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
