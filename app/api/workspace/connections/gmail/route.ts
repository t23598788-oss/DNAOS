// Read, create-on-first-use, or reuse the Gmail connector owned by the
// signed-in account (DNA-000238: first-row creation path). Existing OAuth
// authorize/callback + Connector lifecycle are reused unchanged; the
// platform OAuth app connector is referenced via config.app_connector_id
// and its client_secret is never copied to the account connector.
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { getConnector, listConnectorsByAuthType } from "@/core/connector-loader";
import { createConnector, deleteConnector, updateConnector } from "@/gateway/connectors";
import {
  getAccountOwningConnector,
  listOwnedPlatformAccounts,
  platformCredentialRef,
  verifiedGmailIdentity,
  type PlatformAccount,
} from "@/engines/connect/platformAccounts";
import { supabaseServiceRole } from "@/services/supabase/queries";
import {
  GMAIL_PROVIDER,
  GMAIL_REQUESTED_SCOPES,
  GMAIL_TRACKING_DEFAULTS,
  gmailFullyGranted,
  parseGmailTrackingInput,
  readGmailTrackingSettings,
  type GmailConnectionView,
} from "@/app/workspace/plugins/gmailSpecs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };
const RETURN_PATH = "/workspace/plugins?plugin=gmail";

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function view(
  account: PlatformAccount | null,
  connector: Awaited<ReturnType<typeof getConnector>>,
  blockedReason: string | null,
): GmailConnectionView {
  const cfg = (connector?.config ?? {}) as Record<string, unknown>;
  const identity = verifiedGmailIdentity(account);
  return {
    ok: true,
    provider: GMAIL_PROVIDER,
    registered: Boolean(account),
    connected: Boolean(identity && connector?.status === "connected" && connector.enabled),
    credential_status: connector?.status ?? null,
    email: identity?.email ?? null,
    connector_slug: connector?.slug ?? account?.connectorSlug ?? null,
    identity_verified_at: identity?.verifiedAt ?? null,
    scope: typeof cfg.scope === "string" ? cfg.scope : "",
    granted_scope: typeof cfg.granted_scope === "string" ? cfg.granted_scope : "",
    last_error: null,
    authorize_ready: Boolean(connector),
    blocked_reason: blockedReason,
    tracking: readGmailTrackingSettings(account?.config),
  };
}

type Db = NonNullable<ReturnType<typeof supabaseServiceRole>>;

/**
 * The single platform Gmail OAuth *app* connector (the existing one whose
 * client_id/client_secret the account connector references). Fail-closed:
 * exactly one candidate may exist — zero or ambiguity creates nothing.
 * Account-scoped connectors (app_connector_id / owner_user_id set) are
 * never candidates, and a candidate already owned via a Connect row is
 * excluded so the platform mailbox is never bound to a user.
 */
async function resolvePlatformGmailApp(db: Db) {
  const oauth = await listConnectorsByAuthType(db, "oauth");
  const candidates = oauth.filter((c) => {
    if (c.config?.app_connector_id || c.config?.owner_user_id) return false;
    if (c.slug.startsWith("gmail")) return true;
    const normalizedName = (c.name ?? "").trim().toLowerCase();
    if (normalizedName === "gmail") return true;
    const scope = typeof c.config?.scope === "string" ? c.config.scope : "";
    return scope.includes("https://www.googleapis.com/auth/gmail.readonly");
  });
  if (candidates.length !== 1) return null;
  const app = candidates[0];
  const { data, error } = await db
    .from("connect_external_accounts")
    .select("credential_ref")
    .in("credential_ref", [platformCredentialRef(app.slug)])
    .not("owner_user_id", "is", null);
  if (error || (data ?? []).length > 0) return null;
  const cfg = app.config;
  if (!cfg?.authorize_url || !cfg?.client_id || !cfg?.token_url) return null;
  return app;
}

/**
 * First connection for this signed-in user: create THIS user's account
 * connector through the existing gateway (status=disconnected, never
 * auto-enabled, no secret copied) plus its Connect ownership row, then
 * point it at the platform OAuth app via config.app_connector_id — the
 * same shape the OAuth callback + inbox adapter already consume.
 * On any failure the just-created connector is deleted (no orphan).
 */
async function createAccountGmailConnection(db: Db, ownerId: string, emailHint: string | null) {
  const app = await resolvePlatformGmailApp(db);
  if (!app) return { error: "GMAIL_OAUTH_APP_UNAVAILABLE" as const };
  const appCfg = app.config as Record<string, unknown>;
  const created = await createConnector({
    name: `Gmail (${emailHint ?? ownerId.slice(0, 8)})`,
    auth_type: "oauth",
    provider: GMAIL_PROVIDER,
    config: {
      app_connector_id: app.id,
      owner_user_id: ownerId,
      authorize_url: appCfg.authorize_url,
      token_url: appCfg.token_url,
      client_id: appCfg.client_id,
      scope: GMAIL_REQUESTED_SCOPES,
      granted_scope: "",
      identity_url: "https://www.googleapis.com/gmail/v1/users/me/profile",
      tracking: GMAIL_TRACKING_DEFAULTS,
    },
    secret: {},
  });
  const accountConfig: Record<string, unknown> = {
    provider: GMAIL_PROVIDER,
    app_connector_id: app.id,
    identity_source: "users/me/profile",
    tracking: GMAIL_TRACKING_DEFAULTS,
  };
  const { error } = await db.from("connect_external_accounts").insert({
    provider: GMAIL_PROVIDER,
    // Placeholder until callback verifies the real mailbox via
    // users/me/profile and rewrites it (same pattern as [provider] route).
    external_account_id: created.slug,
    label: emailHint ?? "Gmail",
    config: accountConfig,
    credential_ref: platformCredentialRef(created.slug),
    owner_user_id: ownerId,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    await deleteConnector(created.id).catch(() => undefined);
    return { error: "GMAIL_ACCOUNT_REGISTER_FAILED" as const };
  }
  return { connectorSlug: created.slug };
}

async function readConnection() {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || !auth.emailConfirmed) {
    return NextResponse.json({ ok: false, error: "IDENTITY_NOT_VERIFIED" }, { status: 403, headers: NO_STORE });
  }
  const db = supabaseServiceRole();
  if (!db) return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });

  const ownerId = resolveActorProfileId(auth);
  try {
    const accounts = await listOwnedPlatformAccounts(db, ownerId, GMAIL_PROVIDER);
    if (accounts.length > 1) return view(null, null, "GMAIL_ACCOUNT_AMBIGUOUS");
    const account = accounts[0] ?? null;
    const slug = account?.connectorSlug;
    if (!slug) return view(account, null, account ? "ACCOUNT_CREDENTIAL_LINK_MISSING" : null);

    const owner = await getAccountOwningConnector(db, slug);
    if (owner?.ownerUserId !== ownerId || owner.provider !== GMAIL_PROVIDER) {
      return view(null, null, "ACCOUNT_OWNERSHIP_MISMATCH");
    }
    const connector = await getConnector(db, slug);
    return connector?.auth_type === "oauth"
      ? view(account, connector, null)
      : view(account, null, "ACCOUNT_CREDENTIAL_LINK_MISSING");
  } catch {
    return NextResponse.json({ ok: false, error: "GMAIL_STATUS_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
  }
}

export async function GET() {
  const result = await readConnection();
  return result instanceof NextResponse ? result : NextResponse.json(result, { headers: NO_STORE });
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "INVALID_ORIGIN" }, { status: 403, headers: NO_STORE });
  }
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || !auth.emailConfirmed) {
    return NextResponse.json({ ok: false, error: "IDENTITY_NOT_VERIFIED" }, { status: 403, headers: NO_STORE });
  }
  const db = supabaseServiceRole();
  if (!db) return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  const ownerId = resolveActorProfileId(auth);

  // Tracking-only save: { tracking: {...} } with no authorize intent.
  // Saves to THIS user's own Connect row config only; never creates a
  // connector, never touches the platform mailbox, and unsupported
  // categories are stored as recorded preference with no processing.
  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    let body: unknown = null;
    try { body = await request.json(); } catch { body = null; }
    const rawTracking = body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>).tracking
      : undefined;
    if (rawTracking !== undefined) {
      const parsed = parseGmailTrackingInput(rawTracking);
      if (!parsed) return NextResponse.json({ ok: false, error: "INVALID_TRACKING" }, { status: 400, headers: NO_STORE });
      try {
        const accounts = await listOwnedPlatformAccounts(db, ownerId, GMAIL_PROVIDER);
        if (accounts.length !== 1) {
          return NextResponse.json({ ok: false, error: "GMAIL_ACCOUNT_NOT_REGISTERED" }, { status: 409, headers: NO_STORE });
        }
        const account = accounts[0];
        const { error } = await db
          .from("connect_external_accounts")
          .update({ config: { ...account.config, tracking: parsed }, updated_at: new Date().toISOString() })
          .eq("provider", GMAIL_PROVIDER)
          .eq("external_account_id", account.externalAccountId)
          .eq("owner_user_id", ownerId);
        if (error) return NextResponse.json({ ok: false, error: "GMAIL_TRACKING_SAVE_FAILED" }, { status: 500, headers: NO_STORE });
        const fresh = await readConnection();
        return fresh instanceof NextResponse ? fresh : NextResponse.json(fresh, { headers: NO_STORE });
      } catch {
        return NextResponse.json({ ok: false, error: "GMAIL_STATUS_UNAVAILABLE" }, { status: 503, headers: NO_STORE });
      }
    }
  }

  let result = await readConnection();
  if (result instanceof NextResponse) return result;
  // DNA-000239 scope upgrade (connect branch only, own connector only):
  // a legacy readonly grant does not cover write actions, so re-consent is
  // required — upgrade requested scope + clear granted_scope (fail-closed)
  // and fall through to authorize. Never touches secret/enabled/status or
  // any other account/platform connector. Tracking branch returned earlier.
  if (result.connector_slug && result.registered && !result.blocked_reason) {
    try {
      const accounts0 = await listOwnedPlatformAccounts(db, ownerId, GMAIL_PROVIDER);
      const conn0 = accounts0.length === 1 ? await getConnector(db, result.connector_slug) : null;
      if (conn0 && conn0.auth_type === "oauth" && !gmailFullyGranted(conn0.config)) {
        await updateConnector(conn0.id, { config: { scope: GMAIL_REQUESTED_SCOPES, granted_scope: "" } });
        result = await readConnection();
        if (result instanceof NextResponse) return result;
      }
    } catch { /* fail-closed: view keeps granted_scope empty until callback records a real grant */ }
  }
  if (result instanceof NextResponse) return result;
  if (result.identity_verified_at && result.credential_status === "connected" && gmailFullyGranted({ granted_scope: result.granted_scope, scope: result.scope })) {
    return NextResponse.json({ ok: true, reused: true }, { headers: NO_STORE });
  }
  if (!result.registered && !result.blocked_reason) {
    // First connection for this user — create their own account connector.
    const created = await createAccountGmailConnection(db, ownerId, auth.email ?? null).catch(() => null);
    if (!created || !("connectorSlug" in created && created.connectorSlug)) {
      return NextResponse.json(
        { ok: false, error: (created && "error" in created && created.error) || "GMAIL_ACCOUNT_NOT_REGISTERED" },
        { status: 409, headers: NO_STORE },
      );
    }
    result = await readConnection();
    if (result instanceof NextResponse) return result;
  }
  if (!result.authorize_ready || result.blocked_reason || !result.connector_slug) {
    return NextResponse.json(
      { ok: false, error: result.blocked_reason ?? "GMAIL_ACCOUNT_NOT_REGISTERED" },
      { status: 409, headers: NO_STORE },
    );
  }
  return NextResponse.json({
    ok: true,
    reused: true,
    authorize_url: `/api/connectors/oauth/authorize/${encodeURIComponent(result.connector_slug)}?return=${encodeURIComponent(RETURN_PATH)}`,
  }, { headers: NO_STORE });
}
