// Read or reuse the existing Gmail connector owned by the signed-in account.
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { getConnector } from "@/core/connector-loader";
import { setConnectorEnabled } from "@/gateway/connectors";
import { alignPendingGmailOAuthClient, hasOnlyGmailReadScope, registerGmailAccount, resolveGmailOAuthApp } from "@/engines/connect/gmailAccountOAuth";
import {
  getAccountOwningConnector,
  listOwnedPlatformAccounts,
  verifiedGmailIdentity,
  type PlatformAccount,
} from "@/engines/connect/platformAccounts";
import { supabaseServiceRole } from "@/services/supabase/queries";
import { GMAIL_PROVIDER, type GmailConnectionView } from "@/app/workspace/plugins/gmailSpecs";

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
  canRegister = false,
): GmailConnectionView {
  const cfg = (connector?.config ?? {}) as Record<string, unknown>;
  const identity = verifiedGmailIdentity(account);
  const readonlyGrant = hasOnlyGmailReadScope(cfg.scope) && hasOnlyGmailReadScope(cfg.granted_scope);
  return {
    ok: true,
    provider: GMAIL_PROVIDER,
    registered: Boolean(account),
    connected: Boolean(identity && readonlyGrant && connector?.status === "connected" && connector.enabled),
    readonly_grant: readonlyGrant,
    credential_status: connector?.status ?? null,
    email: identity?.email ?? null,
    connector_slug: connector?.slug ?? account?.connectorSlug ?? null,
    identity_verified_at: identity?.verifiedAt ?? null,
    scope: typeof cfg.scope === "string" ? cfg.scope : "",
    last_error: null,
    authorize_ready: Boolean(connector) || canRegister,
    blocked_reason: blockedReason,
  };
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
    if (!slug) {
      if (account) return view(account, null, "ACCOUNT_CREDENTIAL_LINK_MISSING");
      const app = await resolveGmailOAuthApp(db);
      return view(null, null, app ? null : "GMAIL_OAUTH_APP_UNAVAILABLE", Boolean(app));
    }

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
  let result = await readConnection();
  if (result instanceof NextResponse) return result;
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const db = supabaseServiceRole();
  if (!db) return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  const ownerId = resolveActorProfileId(auth);
  const intent = new URL(request.url).searchParams.get("action");
  if (intent === "enable") {
    if (result.blocked_reason || !result.identity_verified_at || !result.readonly_grant || result.credential_status !== "connected" || !result.connector_slug) {
      return NextResponse.json({ ok: false, error: "GMAIL_NOT_VERIFIED" }, { status: 409, headers: NO_STORE });
    }
    const account = await getAccountOwningConnector(db, result.connector_slug);
    const connector = account?.ownerUserId === ownerId && account.provider === GMAIL_PROVIDER
      ? await getConnector(db, result.connector_slug) : null;
    if (!connector || !hasOnlyGmailReadScope(connector.config?.scope) || !hasOnlyGmailReadScope(connector.config.granted_scope)) {
      return NextResponse.json({ ok: false, error: "GMAIL_NOT_VERIFIED" }, { status: 409, headers: NO_STORE });
    }
    await setConnectorEnabled(connector.id, true);
    return NextResponse.json({ ok: true }, { headers: NO_STORE });
  }
  if (!result.registered && result.authorize_ready && !result.blocked_reason) {
    await registerGmailAccount(db, ownerId).catch(() => false);
    result = await readConnection();
    if (result instanceof NextResponse) return result;
  }
  if (result.identity_verified_at && result.readonly_grant && result.credential_status === "connected") {
    return NextResponse.json({ ok: true, reused: true }, { headers: NO_STORE });
  }
  if (!result.registered || !result.authorize_ready || result.blocked_reason || !result.connector_slug) {
    return NextResponse.json(
      { ok: false, error: result.blocked_reason ?? "GMAIL_ACCOUNT_NOT_REGISTERED" },
      { status: 409, headers: NO_STORE },
    );
  }
  if (!await alignPendingGmailOAuthClient(db, ownerId, result.connector_slug).catch(() => false)) {
    return NextResponse.json({ ok: false, error: "GMAIL_WEB_OAUTH_APP_UNAVAILABLE" }, { status: 409, headers: NO_STORE });
  }
  return NextResponse.json({
    ok: true,
    reused: true,
    authorize_url: `/api/connectors/oauth/authorize/${encodeURIComponent(result.connector_slug)}?return=${encodeURIComponent(RETURN_PATH)}`,
  }, { headers: NO_STORE });
}
