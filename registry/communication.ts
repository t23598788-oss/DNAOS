/**
 * DNA OS Communication Gateway
 *
 * Rule: Single outbound gateway for all LINE Messaging API calls.
 * This is the ONE place that calls the LINE API. All other modules/services
 * must route through this gateway.
 *
 * Prevents duplicate implementations and ensures consistent error handling
 * and logging for all outbound messages.
 *
 * Credential resolution (canonical path, registry/connector-lifecycle.json —
 * no exceptions): the "line" connector is resolved through the Connector
 * Lifecycle Run gate — core/connector-loader.ts requireConnector(db, "line",
 * caller) — and the token is read ONLY from the connector record's secret
 * (channel_access_token / token / api_key). Callers pass their real Supabase
 * client as the first parameter (Phase 2.3A convention: core functions take
 * the client; callers already allowed to import services/ supply
 * supabaseAdmin() themselves; allowed_imports.registry = ["core"] keeps this
 * file's import inside the dependency graph).
 *
 * There is NO env fallback by design: if the connector is missing, untested
 * or not enabled, the send fails closed with the loader's own owner-facing
 * message (Register/Test/Enable at /admin/connectors) — a send is never
 * silently routed around the lifecycle.
 */
import { requireConnector } from "@/core/connector-loader";
import { resolveExternalAccountCredential } from "@/engines/connect/accounts";
import { getLineSendPermission } from "@/engines/connect/contactState";
import type { SupabaseClient } from "@supabase/supabase-js";

const LINE_MESSAGING_API = 'https://api.line.me/v2/bot/message/push';

export interface SendMessageResponse {
  success: boolean;
  messageId?: string;
  error?: string;
  /** true only when the contact lifecycle/OA gate refused the send. */
  blocked?: boolean;
  /** A 200 from LINE = API_ACCEPTED, never DELIVERED. */
  deliveryStatus?: "API_ACCEPTED" | "BLOCKED" | "FAILED";
  /** The OA this send actually used (also the outbound evidence source). */
  externalAccountId?: string | null;
  contactStatus?: "ADDED" | "BLOCKED" | "UNBLOCKED" | "UNKNOWN";
}

export interface SendLineMessageOptions {
  /** OA external account id (LINE bot user id) ของบัญชีที่ Login — ถ้าระบุ
   *  จะ resolve credential ผ่าน resolveExternalAccountCredential() แทน connector */
  externalAccountId?: string;
}

export async function sendLineMessage(
  db: SupabaseClient,
  to: string,
  messages: any[],
  options?: SendLineMessageOptions,
): Promise<SendMessageResponse> {
  // ONE gate before any credential or network call. The same SQL authority
  // (`channel_send_permission`) is used by every Edge sender, so a BLOCKED
  // contact is suspended here too — not only at the webhook.
  const { account, permission } = await getLineSendPermission(db, {
    externalAccountId: options?.externalAccountId ?? null,
    contactUserId: to,
  });

  if (!account) {
    return {
      success: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: "UNKNOWN",
      error: "ไม่พบบัญชี LINE OA ต้นทางของข้อความนี้ (OA_NOT_CONNECTED)",
    };
  }

  if (!permission.allowed) {
    console.log(`[communication] BLOCKED (${permission.reason}) to=${to} oa=${account.externalAccountId}`);
    return {
      success: false,
      blocked: true,
      deliveryStatus: "BLOCKED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      error:
        permission.reason === "CONTACT_BLOCKED"
          ? "ผู้ติดต่อบล็อก OA นี้อยู่ — ระบบระงับการส่งผ่าน OA นี้"
          : `ส่งไม่ได้: ${permission.reason}`,
    };
  }

  let accessToken = "";

  // OA-scoped credential first (multi-OA correct); the existing connector
  // lifecycle remains the fallback for the main OA's own config.
  try {
    const resolved = await resolveExternalAccountCredential(db, {
      provider: "line",
      externalAccountId: account.externalAccountId,
    });
    if (resolved?.credentialResolved && resolved.credential) {
      accessToken =
        resolved.credential.channel_access_token ??
        resolved.credential.token ??
        resolved.credential.api_key ??
        "";
    }
  } catch {
    accessToken = "";
  }

  if (!accessToken) {
    try {
      const connector = await requireConnector(db, "line", "registry/communication.sendLineMessage");
      accessToken =
        (connector.secret.channel_access_token as string) ??
        (connector.secret.token as string) ??
        (connector.secret.api_key as string) ??
        "";
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error('[communication] LINE connector Run gate rejected the send:', msg);
      return {
        success: false,
        deliveryStatus: "FAILED",
        contactStatus: permission.contactStatus,
        externalAccountId: account.externalAccountId,
        error: `LINE connector ยังไม่พร้อม (Run gate ปฏิเสธ): ${msg}`,
      };
    }

    if (!accessToken) {
      return {
        success: false,
        deliveryStatus: "FAILED",
        contactStatus: permission.contactStatus,
        externalAccountId: account.externalAccountId,
        error: 'connector "line" ไม่มี channel_access_token ใน secret — แก้ที่ /admin/connectors',
      };
    }
  }

  try {
    const response = await fetch(LINE_MESSAGING_API, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ to, messages }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      console.error(`Failed to send LINE message: ${response.status} ${response.statusText}`, errorBody);
      // Owner, 2026-09-19: the status code is part of the real failure
      // contract — downstream deterministic classification (businessFailureBridge)
      // needs it to distinguish auth (401/403) from availability (5xx) without AI.
      return {
        success: false,
        deliveryStatus: "FAILED",
        contactStatus: permission.contactStatus,
        externalAccountId: account.externalAccountId,
        error: `LINE API Error ${response.status}: ${errorBody}`,
      };
    }

    // Delivery evidence (BATCH 38 — corrected 2026-10-10): the Messaging API
    // push endpoint answers {"sentMessages":[{"id":"..."}]}. The top-level
    // {messageId} shape never occurs on /v2/bot/message/push — reading only
    // that was the reason every admin-path out row carried line_message_id
    // = null (ack 2026-10-09, reminders 2026-10-09, …). Keep the messageId
    // read as a compatibility fallback for gateways that return it.
    const body = (await response.json().catch(() => ({}))) as {
      messageId?: unknown;
      sentMessages?: Array<{ id?: unknown }>;
    };
    const sentId = Array.isArray(body.sentMessages) ? body.sentMessages[0]?.id : undefined;
    const messageId =
      typeof body.messageId === "string" && body.messageId
        ? body.messageId
        : typeof sentId === "string"
          ? sentId
          : undefined;
    return {
      success: true,
      messageId,
      deliveryStatus: "API_ACCEPTED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
    };
  } catch (error) {
    console.error('Error sending LINE message:', error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    return {
      success: false,
      deliveryStatus: "FAILED",
      contactStatus: permission.contactStatus,
      externalAccountId: account.externalAccountId,
      error: errorMessage,
    };
  }
}
