/** Workspace send route (Next.js route handler for the LINE send action). */

import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { supabaseAdmin } from "@/services/supabase/queries";
import { sendLineMessage } from "@/registry/communication";
import {
  getOwnedLineAccountsForContact,
  listOwnedLineAccounts,
} from "@/engines/connect/contactState";
import { hasLegacyArchiveInboundEvidence, resolveCanonicalLineRecipient } from "../messages/legacyLineArchive";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

export async function POST(req: NextRequest) {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", "private, no-store");
    return auth;
  }

  if (
    auth.resolvedBy !== "id" ||
    auth.canonicalProfileId !== auth.id ||
    auth.emailConfirmed !== true
  ) {
    return NextResponse.json(
      { ok: false, error: "IDENTITY_NOT_VERIFIED" },
      { status: 403, headers },
    );
  }

  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400, headers });
  }

  const conversationId = typeof body?.conversationId === "string" ? body.conversationId.trim() : "";
  let externalAccountId = typeof body?.externalAccountId === "string" ? body.externalAccountId.trim() : "";
  // Legacy-archive threads have no canonical conversationId. The client sends
  // the verified LINE user id instead; it is used ONLY as the recipient input
  // to the same ownership/evidence/permission checks below, never trusted as
  // authorization by itself.
  const legacyContactUserId = typeof body?.legacyContactUserId === "string"
    ? body.legacyContactUserId.trim()
    : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";

  if ((!conversationId && !legacyContactUserId) || !externalAccountId || !text) {
    return NextResponse.json({ ok: false, error: "INVALID_INPUT" }, { status: 400, headers });
  }
  if (text.length > 5000) {
    return NextResponse.json({ ok: false, error: "TEXT_TOO_LONG" }, { status: 400, headers });
  }

  const db = supabaseAdmin();

  let recipient: string;
  let legacyEvidence = false;

  if (conversationId) {
    // Use the same evidence set as the workspace read model
    // (line_workspace_messages_for_owner): recipient = source line_event's
    // line_user_id, OA = coalesce(conversation OA, event destination), owner
    // checked through the same account fallback. The stored
    // external_conversation_key is a JSON-array/group key and must never be
    // required to look like a LINE user id — that was the
    // RECIPIENT_NOT_VERIFIED false rejection.
    const resolved = await resolveCanonicalLineRecipient(db, {
      ownerUserId: auth.id,
      conversationId,
    }).catch(() => null);
    if (!resolved) {
      return NextResponse.json(
        { ok: false, error: "RECIPIENT_NOT_VERIFIED" },
        { status: 403, headers }
      );
    }
    recipient = resolved.recipient;
    if (!externalAccountId) externalAccountId = resolved.externalAccountId;
  } else {
    if (!/^U[0-9a-f]{32}$/i.test(legacyContactUserId)) {
      return NextResponse.json(
        { ok: false, error: "RECIPIENT_NOT_VERIFIED" },
        { status: 403, headers }
      );
    }
    recipient = legacyContactUserId;
  }

  // Ownership uses the same authority as channel_send_permission: the account
  // row's owner_user_id or its config.connection_owner_user_id fallback.
  // Querying only owner_user_id was the cause of the Workspace send 403 on
  // every legacy Connect row (local OA owner column is null).
  const ownedAccounts = await listOwnedLineAccounts(db, auth.id);

  if (!ownedAccounts.length) {
    return NextResponse.json(
      { ok: false, error: "OA_NOT_OWNED" },
      { status: 403, headers }
    );
  }

  const verifiedAccounts = await getOwnedLineAccountsForContact(db, {
    ownerUserId: auth.id,
    contactUserId: recipient,
  });

  if (externalAccountId === recipient &&
      verifiedAccounts.length === 1) {
    externalAccountId = verifiedAccounts[0];
  }

  if (!verifiedAccounts.includes(externalAccountId)) {
    // Legacy-archive history has no OA destination on its rows, so the
    // canonical evidence lookup above cannot verify it. Fall back to the
    // archive evidence helper, which re-checks the owner-confirmed archive
    // OA + requester ownership + an archived inbound event for this exact
    // contact. This creates no conversation and grants nothing by itself:
    // sendLineMessage below still applies channel_send_permission.
    legacyEvidence = !conversationId && await hasLegacyArchiveInboundEvidence(db, {
      ownerUserId: auth.id,
      contactUserId: recipient,
      externalAccountId,
    }).catch(() => false);
    if (!legacyEvidence) {
      return NextResponse.json(
        { ok: false, error: "OA_NOT_VERIFIED" },
        { status: 403, headers }
      );
    }
  }

  const res = await sendLineMessage(db, recipient, [{ type: "text", text }], {
    externalAccountId,
  });

  if (!res.success) {
    return NextResponse.json(
      {
        ok: false,
        error: res.error ?? "SEND_FAILED",
        blocked: res.blocked === true,
        contactStatus: res.contactStatus ?? "UNKNOWN",
      },
      { status: res.blocked ? 403 : 502, headers },
    );
  }

  // บันทึกขาออกผ่านระบบเดิม (line_events) พร้อมความสัมพันธ์ OA + Conversation
  const { error: insertError } = await db.from("line_events").insert({
    line_user_id: recipient,
    raw_type: "text",
    raw_text: text,
    status: "processed",
    direction: "out",
    line_message_id: res.messageId ?? null,
    channel_destination: externalAccountId,
    delivery_status: res.deliveryStatus ?? "API_ACCEPTED",
    extracted: {
      owner_user_id: auth.id,
      channel_destination: externalAccountId,
      delivery_status: res.deliveryStatus ?? "API_ACCEPTED",
    },
  });

  if (insertError) {
    return NextResponse.json({ ok: false, error: "LOG_FAILED" }, { status: 500, headers });
  }

  return NextResponse.json({ ok: true, messageId: res.messageId ?? null }, { headers });
}
