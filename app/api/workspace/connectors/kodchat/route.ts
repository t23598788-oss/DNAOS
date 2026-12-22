import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { getConnector } from "@/core/connector-loader";
import {
  createConnector,
  deleteConnector,
  getConnectorById,
  redactConnector,
  updateConnector,
} from "@/gateway/connectors";
import { logConnectorLifecycleEvent } from "@/core/connector-loader";
import { supabaseServiceRole } from "@/services/supabase/queries";
import {
  connectorLinkedToAnotherAccount,
  getOwnedKodchatAccount,
  kodchatCredentialRef,
  listOwnedKodchatAccounts,
  resolveKodchatCredential,
} from "@/engines/connect/kodchatAccounts";
import {
  sendMessage,
  type KodChatRecipient,
} from "@/engines/integration-gateway/adapters/kodchat";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };
const API_BASE = "https://kobchat.com/api/bot/v1";

function text(value: unknown, max = 500): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function appOrigin(): string | null {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "") || null;
}

/** Per-account callback: one URL per connected bot, so the signature check and
 *  the credential used for it are the account's own — never a shared connector. */
function callbackUrl(externalAccountId: string): string | null {
  const origin = appOrigin();
  if (!origin) return null;
  try {
    const url = new URL("/api/gateway/observe/kodchat", origin);
    url.searchParams.set("account", externalAccountId);
    return url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

interface ConnectorView {
  id: string;
  status: string;
  enabled: boolean;
  last_error: string | null;
  config: Record<string, unknown>;
}

function viewOf(connector: Awaited<ReturnType<typeof getConnectorById>>): ConnectorView | null {
  if (!connector) return null;
  const redacted = redactConnector(connector);
  return {
    id: redacted.id,
    status: redacted.status,
    enabled: redacted.enabled,
    last_error: redacted.last_error,
    config: redacted.config,
  };
}

/** Resolve the connector an owned account points at, verifying the link. */
async function ownedConnector(db: NonNullable<ReturnType<typeof supabaseServiceRole>>, ownerUserId: string) {
  const account = await getOwnedKodchatAccount(db, ownerUserId);
  if (!account) return { account: null, connector: null, error: null as string | null };
  if (!account.connectorSlug) {
    return { account, connector: null, error: "ACCOUNT_CREDENTIAL_LINK_MISSING" };
  }
  const connector = await getConnector(db, account.connectorSlug);
  if (
    !connector ||
    connector.config?.provider !== "kodchat" ||
    String(connector.config?.kodchat_account_id ?? "") !== account.externalAccountId
  ) {
    return { account, connector: null, error: "ACCOUNT_OWNERSHIP_MISMATCH" };
  }
  return { account, connector, error: null as string | null };
}

/**
 * GET /api/workspace/connectors/kodchat — the signed-in user's own Kob Chat
 * connection. No ADMIN_TIER: every account connects its own bot (same rule as
 * /api/account/line). Rows are read with owner_user_id = auth.id.
 */
export async function GET() {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const db = supabaseServiceRole();
  if (!db) {
    return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }
  const accounts = await listOwnedKodchatAccounts(db, auth.id);
  const primary = accounts[0] ?? null;
  const resolved = await ownedConnector(db, auth.id);

  return NextResponse.json(
    {
      ok: true,
      account: primary
        ? {
            external_account_id: primary.externalAccountId,
            label: primary.label,
            base_url: primary.config.base_url ?? API_BASE,
            send_message_path: primary.config.send_message_path ?? "/messages",
            test_path: primary.config.test_path ?? "/me",
          }
        : null,
      connectors: resolved.connector ? [viewOf(resolved.connector)] : [],
      // Backwards-compatible single view for the existing form.
      connector: resolved.connector ? viewOf(resolved.connector) : null,
      saved: Boolean(primary && resolved.connector),
      connected: Boolean(resolved.connector && resolved.connector.status === "connected" && resolved.connector.enabled),
      credential_present: resolved.connector
        ? Object.fromEntries(Object.keys(resolved.connector.secret ?? {}).map((key) => [key, true]))
        : {},
      error: resolved.connector ? undefined : resolved.error ?? undefined,
      webhook_url: primary ? callbackUrl(primary.externalAccountId) : null,
      fields: {
        base_url: API_BASE,
        send_message_path: "/messages",
        test_path: "/me",
      },
    },
    { headers: NO_STORE },
  );
}

export async function POST(request: NextRequest) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "INVALID_ORIGIN" }, { status: 403, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    body = parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400, headers: NO_STORE });
  }

  const action = text(body.action, 40) || "save";
  if (action === "verify_token") {
    const apiKey = typeof body.api_key === "string" ? body.api_key.trim() : "";
    if (!/^kobbot_[A-Za-z0-9_-]{1,500}$/.test(apiKey)) {
      return NextResponse.json({ ok: false, error: "KODCHAT_TOKEN_FORMAT" }, { status: 400, headers: NO_STORE });
    }
    try {
      const response = await fetch(`${API_BASE}/me`, {
        headers: { Authorization: `Bearer ${apiKey}` },
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      });
      if (response.status === 401 || response.status === 403) {
        return NextResponse.json({ ok: false, error: "KODCHAT_TOKEN_REJECTED" }, { status: 422, headers: NO_STORE });
      }
      if (response.ok) {
        const result = await response.json();
        if (typeof result?.bot?.id === "string" && typeof result?.bot?.name === "string") {
          return NextResponse.json({ ok: true, bot_name: result.bot.name }, { headers: NO_STORE });
        }
      }
    } catch {
      // Keep upstream errors and credential values out of the response.
    }
    return NextResponse.json({ ok: false, error: "KODCHAT_TOKEN_CHECK_FAILED" }, { status: 502, headers: NO_STORE });
  }

  const db = supabaseServiceRole();
  if (!db) {
    return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }

  // ── Real outbound test: reads the caller's OWN account credential through
  //    the canonical accessor. No connector id or secret is accepted from the
  //    browser, so one account can never send through another account's bot.
  if (action === "send_test") {
    const resolved = await ownedConnector(db, auth.id);
    if (!resolved.account || !resolved.connector) {
      return NextResponse.json(
        { ok: false, error: resolved.error ?? "KODCHAT_ACCOUNT_NOT_CONNECTED" },
        { status: 409, headers: NO_STORE },
      );
    }
    if (resolved.connector.status !== "connected" || !resolved.connector.enabled) {
      return NextResponse.json({ ok: false, error: "CONNECTOR_NOT_ENABLED" }, { status: 409, headers: NO_STORE });
    }
    const credential = await resolveKodchatCredential(db, resolved.account.externalAccountId);
    if (!credential) {
      return NextResponse.json({ ok: false, error: "CREDENTIAL_MISSING" }, { status: 409, headers: NO_STORE });
    }
    const recipientId = text(body.recipient_id, 512);
    const recipientType = body.recipient_type === "roomId" ? "roomId" : "userId";
    const message = text(body.text, 2000);
    if (!recipientId || !message) {
      return NextResponse.json({ ok: false, error: "INVALID_INPUT" }, { status: 400, headers: NO_STORE });
    }
    const recipient = { [recipientType]: recipientId } as KodChatRecipient;
    const result = await sendMessage(
      recipient,
      message,
      { apiKey: credential.apiKey },
      {
        apiBaseUrl: String(resolved.connector.config.base_url ?? API_BASE),
        sendMessagePath: String(resolved.connector.config.send_message_path ?? "/messages"),
      },
    );
    await logConnectorLifecycleEvent(db, resolved.connector.id, result.status === "success" ? "run" : "run_rejected", {
      note: `caller=workspace.kodchat.send_test account=${resolved.account.externalAccountId} type=${recipientType}`,
      newValue: result.status === "success" ? "sent" : (result.error_code ?? "failed"),
      actorUserId: auth.id,
    });
    if (result.status !== "success") {
      return NextResponse.json(
        { ok: false, error: result.error_code ?? "SEND_FAILED" },
        { status: 502, headers: NO_STORE },
      );
    }
    return NextResponse.json(
      { ok: true, request_id: result.data?.request_id ?? null },
      { headers: NO_STORE },
    );
  }

  const baseUrl = text(body.base_url, 300) || API_BASE;
  if (!/^https:\/\/kobchat\.com(\/|$)/.test(baseUrl)) {
    return NextResponse.json({ ok: false, error: "UNSUPPORTED_KODCHAT_API_BASE_URL" }, { status: 400, headers: NO_STORE });
  }
  const sendPath = text(body.send_message_path, 200) || "/messages";
  const testPath = text(body.test_path, 200) || "/me";

  const existingAccount = await getOwnedKodchatAccount(db, auth.id);
  let connectorId: string | null = null;
  let connectorSlug: string | null = existingAccount?.connectorSlug ?? null;

  if (existingAccount) {
    // Ownership: the row must still point at a connector this account owns.
    const resolved = await ownedConnector(db, auth.id);
    if (!resolved.connector) {
      return NextResponse.json(
        { ok: false, error: resolved.error ?? "ACCOUNT_OWNERSHIP_MISMATCH" },
        { status: 409, headers: NO_STORE },
      );
    }
    connectorId = resolved.connector.id;

    const ref = kodchatCredentialRef(resolved.connector.slug);
    if (await connectorLinkedToAnotherAccount(db, ref, existingAccount.externalAccountId)) {
      return NextResponse.json({ ok: false, error: "CONNECTOR_LINKED_TO_ANOTHER_ACCOUNT" }, { status: 409, headers: NO_STORE });
    }

    const storedKey = typeof resolved.connector.secret.api_key === "string" ? resolved.connector.secret.api_key : "";
    const storedSecret = typeof resolved.connector.secret.webhook_secret === "string" ? resolved.connector.secret.webhook_secret : "";
    const apiKey = text(body.api_key, 8192) || storedKey;
    const webhookSecret = text(body.webhook_secret, 512) || storedSecret;
    if (apiKey.length < 8) {
      return NextResponse.json({ ok: false, error: "API_KEY_REQUIRED" }, { status: 400, headers: NO_STORE });
    }
    if (!/^[\x21-\x7E]{16,200}$/.test(webhookSecret)) {
      return NextResponse.json(
        { ok: false, error: "WEBHOOK_SECRET_MUST_BE_16_TO_200_ASCII_CHARS" },
        { status: 400, headers: NO_STORE },
      );
    }

    await updateConnector(connectorId, {
      config: connectorConfig({ baseUrl, sendPath, testPath, externalAccountId: existingAccount.externalAccountId }),
      secret: { api_key: apiKey, webhook_secret: webhookSecret },
    });
  } else {
    const apiKey = text(body.api_key, 8192);
    const webhookSecret = text(body.webhook_secret, 512);
    if (apiKey.length < 8) {
      return NextResponse.json({ ok: false, error: "API_KEY_REQUIRED" }, { status: 400, headers: NO_STORE });
    }
    if (!/^[\x21-\x7E]{16,200}$/.test(webhookSecret)) {
      return NextResponse.json(
        { ok: false, error: "WEBHOOK_SECRET_MUST_BE_16_TO_200_ASCII_CHARS" },
        { status: 400, headers: NO_STORE },
      );
    }

    const created = await createConnector({
      name: "Kob Chat",
      auth_type: "api_key",
      provider: "kodchat",
      config: {},
      secret: { api_key: apiKey, webhook_secret: webhookSecret },
    });
    connectorId = created.id;
    connectorSlug = created.slug;

    // Ownership registry: owner_user_id is the ONLY authority for who may edit
    // this connection. The credential stays in connectors.secret (referenced,
    // never copied) through the canonical accessor.
    const { error } = await db.from("connect_external_accounts").insert({
      provider: "kodchat",
      external_account_id: created.slug,
      label: "Kob Chat",
      config: connectorConfig({ baseUrl, sendPath, testPath, externalAccountId: created.slug }),
      credential_ref: kodchatCredentialRef(created.slug),
      owner_user_id: auth.id,
    });
    if (error) {
      await deleteConnector(created.id);
      return NextResponse.json({ ok: false, error: "ACCOUNT_REGISTER_FAILED" }, { status: 500, headers: NO_STORE });
    }

    await updateConnector(created.id, {
      config: connectorConfig({ baseUrl, sendPath, testPath, externalAccountId: created.slug }),
    });
  }

  if (!connectorId || !connectorSlug) {
    return NextResponse.json({ ok: false, error: "CONNECTOR_NOT_REGISTERED" }, { status: 500, headers: NO_STORE });
  }

  // Save only — the connection Test is NOT required to keep settings, and is
  // no longer triggered here. `saved` and `connected` are separate states.
  const stored = await getConnectorById(connectorId);
  if (!stored) {
    return NextResponse.json({ ok: false, error: "CONNECTOR_NOT_REGISTERED" }, { status: 500, headers: NO_STORE });
  }
  const connected = stored.status === "connected" && stored.enabled;

  return NextResponse.json(
    {
      ok: true,
      account: {
        external_account_id: connectorSlug,
        label: "Kob Chat",
      },
      saved: true,
      connected,
      saved_at: new Date().toISOString(),
      connector: viewOf(stored),
      webhook_url: callbackUrl(connectorSlug),
      message: "บันทึกการตั้งค่าแล้ว — สถานะเชื่อมต่อแยกจากสถานะบันทึก",
    },
    { headers: NO_STORE },
  );
}

function connectorConfig(input: {
  baseUrl: string;
  sendPath: string;
  testPath: string;
  externalAccountId: string;
}): Record<string, unknown> {
  return {
    provider: "kodchat",
    kodchat_account_id: input.externalAccountId,
    base_url: input.baseUrl.replace(/\/+$/, ""),
    send_message_path: input.sendPath.startsWith("/") ? input.sendPath : `/${input.sendPath}`,
    test_path: input.testPath.startsWith("/") ? input.testPath : `/${input.testPath}`,
    signature_header: "X-Kob-Signature",
    signature_encoding: "base64",
    signature_prefix: "",
  };
}
