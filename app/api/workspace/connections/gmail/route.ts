// Read or reuse the existing Gmail connector owned by the signed-in account.
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { getConnector } from "@/core/connector-loader";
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
    last_error: null,
    authorize_ready: Boolean(connector),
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
  const result = await readConnection();
  if (result instanceof NextResponse) return result;
  if (result.identity_verified_at && result.credential_status === "connected") {
    return NextResponse.json({ ok: true, reused: true }, { headers: NO_STORE });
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
