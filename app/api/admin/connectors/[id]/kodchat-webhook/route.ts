/** Register DNA OS's Kod Chat callback URL on a connected/enabled bot. */
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER } from "@/core/auth/session";
import { resolveAdminReadScope, denyUnscoped, isOwnerVisible } from "@/app/api/admin/_lib/read-scope";
import { getConnectorById } from "@/gateway/connectors";
import { registerKobChatWebhook } from "@/engines/integration-gateway/adapters/kodchat";
import { getKodchatAccountForConnector } from "@/engines/connect/kodchatAccounts";
import { supabaseAdmin } from "@/services/supabase/queries";

type Params = { params: Promise<{ id: string }> };
const API_BASE = "https://kobchat.com/api/bot/v1";

export async function POST(_request: Request, { params }: Params) {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) return auth;

  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied

  // Platform-safe: visible if companyIds is null (super_admin)
  // org admins must have overlap with visible companies. For routes without a target company column, this passes.
  if (!isOwnerVisible(ctx, null)) return NextResponse.json({ error: "ไม่มีสิทธิ์เห็นข้อมูลนี้" }, { status: 403 })

  const { id } = await params;
  const connector = await getConnectorById(id);
  if (!connector) return NextResponse.json({ ok: false, error: "connector_not_found" }, { status: 404 });
  if (connector.config?.provider !== "kodchat" || connector.auth_type !== "api_key") {
    return NextResponse.json({ ok: false, error: "not_a_kodchat_connector" }, { status: 400 });
  }
  if (!connector.enabled || connector.status !== "connected") {
    return NextResponse.json({ ok: false, error: "connector_must_pass_test_and_be_enabled" }, { status: 409 });
  }

  const token = typeof connector.secret?.api_key === "string" ? connector.secret.api_key : "";
  const webhookSecret = typeof connector.secret?.webhook_secret === "string" ? connector.secret.webhook_secret : "";
  if (!token || !webhookSecret) {
    return NextResponse.json({ ok: false, error: "missing_api_key_or_webhook_secret" }, { status: 409 });
  }
  if (!/^[\x21-\x7E]{16,200}$/.test(webhookSecret)) {
    return NextResponse.json({ ok: false, error: "webhook_secret_must_be_16_to_200_ascii_chars_without_spaces" }, { status: 400 });
  }

  const configuredBase = String(connector.config?.base_url ?? API_BASE).replace(/\/+$/, "");
  if (configuredBase !== API_BASE) {
    return NextResponse.json({ ok: false, error: "unsupported_kodchat_api_base_url" }, { status: 400 });
  }
  const appOrigin = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, "");
  if (!appOrigin) return NextResponse.json({ ok: false, error: "app_public_url_not_configured" }, { status: 503 });

  // Account-scoped callback: an admin action must never make one account's
  // bot point at a shared ingress without identifying that account.
  const account = await getKodchatAccountForConnector(supabaseAdmin(), connector.slug);
  if (!account || account.externalAccountId !== String(connector.config?.kodchat_account_id ?? "")) {
    return NextResponse.json({ ok: false, error: "connector_not_linked_to_account" }, { status: 409 });
  }

  let callbackUrl: URL;
  try {
    callbackUrl = new URL("/api/gateway/observe/kodchat", appOrigin);
    callbackUrl.searchParams.set("account", account.externalAccountId);
  } catch {
    return NextResponse.json({ ok: false, error: "app_public_url_invalid" }, { status: 503 });
  }
  if (callbackUrl.protocol !== "https:") {
    return NextResponse.json({ ok: false, error: "kodchat_webhook_requires_https_callback" }, { status: 503 });
  }

  const result = await registerKobChatWebhook(callbackUrl.toString(), { apiKey: token, webhookSecret }, { apiBaseUrl: configuredBase });
  if (result.status !== "success") {
    const httpStatus = result.error_code === "AUTH_FAILED" ? 502 : result.error_code === "INVALID_PAYLOAD" ? 400 : 502;
    return NextResponse.json({ ok: false, error: result.error_code, provider_status: undefined }, { status: httpStatus });
  }
  return NextResponse.json({ ok: true, callback_url: callbackUrl.toString(), provider_status: result.data?.provider_status });
}
