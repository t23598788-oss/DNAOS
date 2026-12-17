/** Workspace connections dynamic route handler. */

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { getConnector, logConnectorLifecycleEvent } from "@/core/connector-loader";
import {
  createConnector,
  deleteConnector,
  getConnectorById,
  redactConnector,
  updateConnector,
} from "@/gateway/connectors";
import { supabaseServiceRole } from "@/services/supabase/queries";
import {
  connectorLinkedToAnotherAccount,
  getOwnedPlatformAccount,
  platformCredentialRef,
  type PlatformAccount,
} from "@/engines/connect/platformAccounts";
import {
  ACCOUNT_SETTINGS_PROVIDERS,
  CONNECTION_FIELDS,
  PLATFORM_LABEL,
  PLATFORM_NOTES,
  PLATFORM_WEBHOOK_PATH,
  type AccountSettingsProvider,
} from "@/app/workspace/plugins/platformSpecs";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };

type Params = { params: Promise<{ provider: string }> };

function isSettingsProvider(value: string): value is AccountSettingsProvider {
  return (ACCOUNT_SETTINGS_PROVIDERS as readonly string[]).includes(value);
}

function text(value: unknown, max = 512): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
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

function webhookUrl(provider: AccountSettingsProvider): string | null {
  const path = PLATFORM_WEBHOOK_PATH[provider];
  const origin = (process.env.NEXT_PUBLIC_APP_URL ?? "").replace(/\/+$/, "");
  if (!path || !origin) return null;
  return `${origin}${path}`;
}

/** The connector an owned account points at, with the link verified. */
async function ownedConnector(
  db: NonNullable<ReturnType<typeof supabaseServiceRole>>,
  ownerUserId: string,
  provider: AccountSettingsProvider,
): Promise<{ account: PlatformAccount | null; connector: Awaited<ReturnType<typeof getConnectorById>>; error: string | null }> {
  const account = await getOwnedPlatformAccount(db, ownerUserId, provider);
  if (!account) return { account: null, connector: null, error: null };
  if (!account.connectorSlug) return { account, connector: null, error: "ACCOUNT_CREDENTIAL_LINK_MISSING" };

  const connector = await getConnector(db, account.connectorSlug);
  if (
    !connector ||
    connector.config?.provider !== provider ||
    String(connector.config?.platform_account_id ?? "") !== account.externalAccountId
  ) {
    return { account, connector: null, error: "ACCOUNT_OWNERSHIP_MISMATCH" };
  }
  return { account, connector, error: null };
}

function nonSecretConfig(account: PlatformAccount | null, provider: AccountSettingsProvider): Record<string, string> {
  const out: Record<string, string> = {};
  if (!account) return out;
  for (const field of CONNECTION_FIELDS[provider]) {
    if (field.kind !== "text") continue;
    const value = account.config[field.key];
    if (typeof value === "string") out[field.key] = value;
  }
  return out;
}

function view(provider: AccountSettingsProvider, account: PlatformAccount, connector: Awaited<ReturnType<typeof getConnectorById>>) {
  const redacted = connector ? redactConnector(connector) : null;
  return {
    provider,
    label: account.label,
    saved: Boolean(connector),
    connected: Boolean(redacted && redacted.status === "connected" && redacted.enabled),
    config: nonSecretConfig(account, provider),
    credential_present: redacted
      ? Object.fromEntries(Object.keys(redacted.secret ?? {}).map((key) => [key, true]))
      : {},
    webhook_url: webhookUrl(provider),
    note: PLATFORM_NOTES[provider],
    fields: CONNECTION_FIELDS[provider],
  };
}

/** GET — read the signed-in user's own settings. Never returns secret values. */
export async function GET(_request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const { provider } = await params;
  if (!isSettingsProvider(provider)) {
    return NextResponse.json({ ok: false, error: "PROVIDER_NOT_SUPPORTED" }, { status: 404, headers: NO_STORE });
  }

  const db = supabaseServiceRole();
  if (!db) {
    return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }
  const { account, connector, error } = await ownedConnector(db, auth.id, provider);

  return NextResponse.json(
    {
      ok: true,
      provider,
      account: account
        ? {
            external_account_id: account.externalAccountId,
            label: account.label,
            saved: true,
            connected: Boolean(connector && connector.status === "connected" && connector.enabled),
            config: nonSecretConfig(account, provider),
            credential_present: connector
              ? Object.fromEntries(Object.keys(connector.secret ?? {}).map((key) => [key, true]))
              : {},
          }
        : null,
      label: account?.label ?? null,
      saved: Boolean(account && connector),
      connected: Boolean(connector && connector.status === "connected" && connector.enabled),
      config: nonSecretConfig(account, provider),
      webhook_url: webhookUrl(provider),
      note: PLATFORM_NOTES[provider],
      fields: CONNECTION_FIELDS[provider],
      error: account && !connector ? error ?? "ACCOUNT_OWNERSHIP_MISMATCH" : undefined,
    },
    { headers: NO_STORE },
  );
}

/** POST — save or edit settings. Deliberately does NOT test the connection:
 *  `saved` (a durable row exists) is reported separately from `connected`. */
export async function POST(request: NextRequest, { params }: Params) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  if (!sameOrigin(request)) {
    return NextResponse.json({ ok: false, error: "INVALID_ORIGIN" }, { status: 403, headers: NO_STORE });
  }

  const { provider } = await params;
  if (!isSettingsProvider(provider)) {
    return NextResponse.json({ ok: false, error: "PROVIDER_NOT_SUPPORTED" }, { status: 404, headers: NO_STORE });
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    body = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? (parsed as Record<string, unknown>) : {};
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400, headers: NO_STORE });
  }

  const db = supabaseServiceRole();
  if (!db) {
    return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers: NO_STORE });
  }
  const fields = CONNECTION_FIELDS[provider];
  const label = text(body.label, 120) || PLATFORM_LABEL[provider];
  const existing = await ownedConnector(db, auth.id, provider);

  if (existing.account && !existing.connector) {
    return NextResponse.json(
      { ok: false, error: existing.error ?? "ACCOUNT_OWNERSHIP_MISMATCH" },
      { status: 409, headers: NO_STORE },
    );
  }

  const storedSecretKeys = existing.connector ? Object.keys(existing.connector.secret ?? {}) : [];
  const config: Record<string, unknown> = { provider };
  const secret: Record<string, unknown> = {};
  const providedSecretKeys: string[] = [];

  for (const field of fields) {
    const raw = text(body[field.key], field.kind === "secret" ? 8192 : 512);
    if (field.kind === "text") {
      if (raw) config[field.key] = raw;
      continue;
    }
    if (raw) {
      secret[field.key] = raw;
      providedSecretKeys.push(field.key);
    } else if (!storedSecretKeys.includes(field.key)) {
      // A required secret must exist at least once (either just typed or stored).
      if (field.required) {
        return NextResponse.json(
          { ok: false, error: "CREDENTIAL_REQUIRED", field: field.key },
          { status: 400, headers: NO_STORE },
        );
      }
    }
  }

  // Required TEXT fields have no stored fallback when editing is allowed to
  // omit them; validate against the resulting row, not just the request.
  for (const field of fields) {
    if (field.kind !== "text" || !field.required) continue;
    const nextValue = typeof config[field.key] === "string"
      ? String(config[field.key])
      : typeof existing.account?.config[field.key] === "string"
        ? String(existing.account.config[field.key])
        : "";
    if (!nextValue) {
      return NextResponse.json(
        { ok: false, error: "FIELD_REQUIRED", field: field.key },
        { status: 400, headers: NO_STORE },
      );
    }
  }

  let connectorId: string;
  let connectorSlug: string;

  if (existing.account && existing.connector) {
    connectorId = existing.connector.id;
    connectorSlug = existing.connector.slug;

    if (await connectorLinkedToAnotherAccount(db, platformCredentialRef(connectorSlug), existing.account.externalAccountId)) {
      return NextResponse.json({ ok: false, error: "CONNECTOR_LINKED_TO_ANOTHER_ACCOUNT" }, { status: 409, headers: NO_STORE });
    }

    await updateConnector(connectorId, {
      config: { ...config, platform_account_id: existing.account.externalAccountId },
      ...(providedSecretKeys.length > 0 ? { secret } : {}),
    });

    if (existing.account.label !== label) {
      await db
        .from("connect_external_accounts")
        .update({ label, config: { ...config, platform_account_id: existing.account.externalAccountId }, updated_at: new Date().toISOString() })
        .eq("provider", provider)
        .eq("external_account_id", existing.account.externalAccountId)
        .eq("owner_user_id", auth.id);
    } else {
      await db
        .from("connect_external_accounts")
        .update({ config: { ...config, platform_account_id: existing.account.externalAccountId }, updated_at: new Date().toISOString() })
        .eq("provider", provider)
        .eq("external_account_id", existing.account.externalAccountId)
        .eq("owner_user_id", auth.id);
    }

    if (providedSecretKeys.length > 0) {
      await logConnectorLifecycleEvent(db, connectorId, "secret_saved", {
        note: `provider=${provider} keys=[${providedSecretKeys.join(",")}]`,
        actorUserId: auth.id,
      });
    }
  } else {
    const created = await createConnector({
      name: label,
      auth_type: "api_key",
      provider,
      config: {},
      secret,
    });
    connectorId = created.id;
    connectorSlug = created.slug;

    const { error } = await db.from("connect_external_accounts").insert({
      provider,
      external_account_id: created.slug,
      label,
      config: { ...config, platform_account_id: created.slug },
      credential_ref: platformCredentialRef(created.slug),
      owner_user_id: auth.id,
    });
    if (error) {
      await deleteConnector(created.id).catch(() => undefined);
      return NextResponse.json({ ok: false, error: "ACCOUNT_REGISTER_FAILED" }, { status: 500, headers: NO_STORE });
    }

    await updateConnector(created.id, { config: { ...config, platform_account_id: created.slug } });

    if (providedSecretKeys.length > 0) {
      await logConnectorLifecycleEvent(db, created.id, "secret_saved", {
        note: `provider=${provider} keys=[${providedSecretKeys.join(",")}]`,
        actorUserId: auth.id,
      });
    }
  }

  const connector = await getConnectorById(connectorId);
  const account = await getOwnedPlatformAccount(db, auth.id, provider);

  if (!connector || !account) {
    return NextResponse.json({ ok: false, error: "SAVE_VERIFY_FAILED" }, { status: 500, headers: NO_STORE });
  }

  return NextResponse.json(
    {
      ok: true,
      ...view(provider, account, connector),
      // explicit: saving is not connecting
      saved_at: new Date().toISOString(),
      message: "บันทึกการตั้งค่าแล้ว — สถานะเชื่อมต่อจะแยกจากสถานะบันทึก",
    },
    { headers: NO_STORE },
  );
}
