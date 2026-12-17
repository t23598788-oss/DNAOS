import { NextResponse, type NextRequest } from "next/server";
import { requireConnector } from "@/core/connector-loader";
import { kodChatCoreEvents, normalizeKodChatWebhook, verifyKodChatWebhookSignature } from "@/engines/integration-gateway/adapters/kodchat";
import { enqueueCoreEvents } from "@/engines/integration-gateway/coreQueue";
import { publish } from "@/engines/integration-gateway/event-bus/bus";
import { getKodchatAccountByExternalId, resolveKodchatCredential } from "@/engines/connect/kodchatAccounts";
import { supabaseAdmin } from "@/services/supabase/queries";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_WEBHOOK_BYTES = 256 * 1024;

/**
 * POST /api/gateway/observe/kodchat?account=<external_account_id>
 *
 * Kob Chat Bot API v1 webhook ingress. Each connected account registers its OWN
 * callback URL with `?account=`, so this route resolves THAT account's
 * credential through the canonical accessor instead of a single shared
 * connector. The owner comes from connect_external_accounts; no owner id is
 * accepted from the request.
 */
export async function POST(request: NextRequest) {
  const db = supabaseAdmin();

  const externalAccountId = request.nextUrl.searchParams.get("account") ?? "";
  if (!externalAccountId) {
    return NextResponse.json({ status: "error", error_code: "ACCOUNT_REQUIRED" }, { status: 400 });
  }

  const account = await getKodchatAccountByExternalId(db, externalAccountId);
  if (!account || !account.ownerUserId || !account.connectorSlug) {
    return NextResponse.json({ status: "error", error_code: "ACCOUNT_NOT_FOUND" }, { status: 404 });
  }

  // Run gate: the account's own connector must have passed Test and been
  // Enabled. No fallback to another account's connector is possible.
  let connector;
  try {
    connector = await requireConnector(db, account.connectorSlug, "integration-gateway.kodchat.observe");
  } catch {
    return NextResponse.json({ status: "error", error_code: "CONNECTOR_NOT_ENABLED" }, { status: 503 });
  }

  const credential = await resolveKodchatCredential(db, externalAccountId);
  if (!credential) return NextResponse.json({ status: "error", error_code: "CREDENTIAL_MISSING" }, { status: 503 });
  const webhookSecret = credential.webhookSecret;

  const rawBody = await request.text();
  if (Buffer.byteLength(rawBody, "utf8") > MAX_WEBHOOK_BYTES) {
    return NextResponse.json({ status: "error", error_code: "INVALID_PAYLOAD" }, { status: 413 });
  }
  const signatureHeader = String(connector.config.signature_header ?? "X-Kob-Signature");
  const signatureEncoding = connector.config.signature_encoding === "hex" ? "hex" : "base64";
  const signaturePrefix = typeof connector.config.signature_prefix === "string" ? connector.config.signature_prefix : "";
  if (!verifyKodChatWebhookSignature(rawBody, request.headers.get(signatureHeader), webhookSecret, {
    signatureHeader,
    signatureEncoding,
    signaturePrefix,
  })) {
    return NextResponse.json({ status: "error", error_code: "AUTH_FAILED" }, { status: 401 });
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ status: "error", error_code: "INVALID_PAYLOAD" }, { status: 400 });
  }

  const normalized = normalizeKodChatWebhook(payload);
  const transientCoreEvents = kodChatCoreEvents(payload);
  const coreEventsBySourceId = new Map(transientCoreEvents.map((event) => [event.source_event_id, event]));
  let duplicateCount = 0;
  const newGatewayEvents = [] as typeof normalized.events;
  const newSourceIds = new Set<string>();
  for (const event of normalized.events) {
    // Kod Chat sends each webhook once, but signed requests can still be
    // replayed. Avoid redispatching an event already durably recorded.
    const prior = await db.from("integration_gateway_events").select("event_id").eq("event_id", event.event_id).maybeSingle();
    if (prior.error) return NextResponse.json({ status: "error", error_code: "EVENT_DEDUP_CHECK_FAILED" }, { status: 500 });
    if (prior.data) { duplicateCount++; continue; }
    newGatewayEvents.push(event);
    const eventSourceId = typeof event.evidence.webhook_event_id === "string" ? event.evidence.webhook_event_id : null;
    if (eventSourceId) newSourceIds.add(eventSourceId);
  }

  const queueEvents = [...newSourceIds].map((id) => coreEventsBySourceId.get(id)).filter((event) => event !== undefined);
  if (!await enqueueCoreEvents(queueEvents)) {
    return NextResponse.json({ status: "error", error_code: "CORE_QUEUE_UNAVAILABLE" }, { status: 503 });
  }

  let observeFailed = 0;
  for (const event of newGatewayEvents) {
    const result = await publish(db, event);
    if (!result.ok) {
      observeFailed++;
    }
  }

  return NextResponse.json({ status: "success", data: { accepted: queueEvents.length, observed: newGatewayEvents.length - observeFailed, skipped: normalized.skipped + duplicateCount } });
}
