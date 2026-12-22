/**
 * WORKSPACE RECOVERY-01/02/03 — local runtime acceptance (2026-12-07)
 *
 * Runs against the LOCAL Supabase stack only (dnaos-clean-v2, 127.0.0.1:55421)
 * and never calls api.line.me: the send path is verified up to the shared
 * permission answer, not by transmitting a message.
 *
 * Evidence covered:
 *   1. line_events -> mirror -> conversations -> messages (the mirror used to
 *      fail silently because it required connect_external_accounts.owner_user_id
 *      while this OA stores its owner as config.connection_owner_user_id).
 *   2. messages -> conversations -> line_workspace_messages_for_owner (inbox).
 *   3. messages -> conversations -> workspace_message_history (restored RPC):
 *      owner scoping, keyset pagination, next_before/has_more.
 *   4. send API decision inputs: owner-scoped conversation, OA ownership using
 *      the same fallback as channel_send_permission, inbound OA evidence from
 *      either channel_destination or extracted, and the permission gate itself
 *      allowing a non-blocked contact (so the old 403 was ownership, not policy).
 */
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import {
  getLineSendPermission,
  getOwnedLineAccountsForContact,
  listOwnedLineAccounts,
} from "../engines/connect/contactState";

const LOCAL_URL = process.env.LOCAL_SUPABASE_URL ?? "http://127.0.0.1:55421";
const OWNER_ID = "32518167-17e9-47f5-a506-a11a8676c808";
const OTHER_OWNER_ID = "00000000-0000-0000-0000-000000000001";
const OA_ID = "U1a53f582650575fbf4b0918d7c2a5818";

function localServiceKey(): string {
  const env = execSync(
    "docker inspect supabase_storage_dnaos-clean-v2 --format '{{range .Config.Env}}{{println .}}{{end}}'",
    { encoding: "utf8" },
  );
  const line = env.split("\n").find((l) => l.startsWith("SERVICE_KEY="));
  if (!line) throw new Error("LOCAL_SERVICE_KEY_NOT_FOUND");
  return line.slice("SERVICE_KEY=".length).trim();
}

const db = createClient(LOCAL_URL, localServiceKey(), {
  auth: { persistSession: false, autoRefreshToken: false },
});

let passed = 0;
const failures: string[] = [];

function check(name: string, condition: boolean, detail?: unknown) {
  if (condition) {
    passed += 1;
    console.log(`PASS ${name}`);
  } else {
    failures.push(name);
    console.log(`FAIL ${name}`, detail === undefined ? "" : JSON.stringify(detail));
  }
}

async function addInbound(contact: string, text: string, at: Date): Promise<string> {
  const { data, error } = await db
    .from("line_events")
    .insert({
      line_user_id: contact,
      raw_type: "message",
      raw_text: text,
      status: "processed",
      direction: "in",
      event_timestamp: at.toISOString(),
      channel_destination: OA_ID,
      extracted: { channel_destination: OA_ID, owner_user_id: OWNER_ID },
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`EVENT_INSERT_FAILED: ${error?.message}`);
  return String(data.id);
}

async function cleanup(contact: string) {
  const { data: conversations } = await db
    .from("conversations")
    .select("id")
    .like("external_conversation_key", `%${contact}%`);

  for (const row of conversations ?? []) {
    const { data: messages } = await db
      .from("messages")
      .select("id")
      .eq("conversation_id", row.id);
    for (const m of messages ?? []) {
      await db.from("message_attachments").delete().eq("message_id", m.id);
    }
    await db.from("conversation_read_states").delete().eq("conversation_id", row.id);
    await db.from("conversation_delivery_routes").delete().eq("conversation_id", row.id);
    await db.from("messages").delete().eq("conversation_id", row.id);
    await db.from("conversation_participants").delete().eq("conversation_id", row.id);
    await db.from("conversation_business_links").delete().eq("conversation_id", row.id);
    await db.from("conversations").delete().eq("id", row.id);
  }

  await db.from("channel_contact_states").delete().eq("contact_user_id", contact);
  await db.from("line_events").delete().eq("line_user_id", contact);
}

async function run() {
  const contact = `Urecovery-${Date.now()}`;
  const base = Date.now() - 5 * 60_000;

  try {
    // ── 1. Mirror: inbound event becomes conversation + message ───────────
    const ids = [
      await addInbound(contact, "recovery one", new Date(base)),
      await addInbound(contact, "recovery two", new Date(base + 60_000)),
      await addInbound(contact, "recovery three", new Date(base + 120_000)),
    ];

    const { data: conversations, error: convError } = await db
      .from("conversations")
      .select("id, owner_user_id, external_account_id")
      .like("external_conversation_key", `%${contact}%`);

    const conversation = conversations?.[0];

    check(
      "1a line_events mirror creates one owner-scoped conversation",
      !convError &&
        conversations?.length === 1 &&
        conversation?.owner_user_id === OWNER_ID &&
        conversation?.external_account_id === OA_ID,
      { error: convError?.message, conversations },
    );

    const { data: messages, error: msgError } = await db
      .from("messages")
      .select("id, source_line_event_id, body_text, direction, provider")
      .eq("conversation_id", conversation?.id ?? "")
      .order("occurred_at", { ascending: true });

    check(
      "1b all three inbound events are mirrored as messages",
      !msgError &&
        messages?.length === 3 &&
        messages.every((m) => m.provider === "line" && m.direction === "in") &&
        ids.every((id) => messages.some((m) => m.source_line_event_id === id)),
      { error: msgError?.message, messages },
    );

    // ── 2. Inbox read model ───────────────────────────────────────────────
    const { data: inbox, error: inboxError } = await db.rpc(
      "line_workspace_messages_for_owner",
      { p_owner_user_id: OWNER_ID, p_limit: 50 },
    );

    const inboxRow = Array.isArray(inbox)
      ? inbox.find((r: any) => r.conversation_id === conversation?.id)
      : null;

    check(
      "2a inbox RPC returns the conversation with source OA + contact id",
      !inboxError &&
        inboxRow?.external_account_id === OA_ID &&
        inboxRow?.channel_destination === OA_ID &&
        inboxRow?.line_user_id === contact &&
        inboxRow?.external_account_label === "D N A O S",
      { error: inboxError?.message, row: inboxRow },
    );

    // ── 3. Restored history RPC: pagination + owner scope ─────────────────
    const future = new Date(base + 10 * 60_000).toISOString();

    const page1 = await db.rpc("workspace_message_history", {
      p_owner_user_id: OWNER_ID,
      p_conversation_id: conversation?.id,
      p_before: future,
      p_limit: 2,
    });

    const page1Rows = page1.data?.messages ?? [];

    check(
      "3a history page 1 returns 2 newest messages with has_more + next_before",
      !page1.error &&
        page1.data?.ok === true &&
        page1Rows.length === 2 &&
        page1Rows[0].body_text === "recovery three" &&
        page1Rows[1].body_text === "recovery two" &&
        page1.data?.has_more === true &&
        typeof page1.data?.next_before === "string",
      { error: page1.error?.message, data: page1.data },
    );

    const page2 = await db.rpc("workspace_message_history", {
      p_owner_user_id: OWNER_ID,
      p_conversation_id: conversation?.id,
      p_before: page1.data?.next_before,
      p_limit: 2,
    });

    const page2Rows = page2.data?.messages ?? [];

    check(
      "3b history page 2 returns the remaining message, no overlap",
      !page2.error &&
        page2.data?.ok === true &&
        page2Rows.length === 1 &&
        page2Rows[0].body_text === "recovery one" &&
        page2.data?.has_more === false &&
        page2.data?.next_before === null &&
        !page2Rows.some((r: any) => page1Rows.some((p: any) => p.id === r.id)),
      { error: page2.error?.message, data: page2.data },
    );

    check(
      "3c history row carries the fields the Workspace renders",
      page1Rows.every(
        (r: any) =>
          typeof r.id === "string" &&
          r.conversation_id === conversation?.id &&
          r.external_account_id === OA_ID &&
          typeof r.occurred_at === "string",
      ),
      page1Rows,
    );

    const foreign = await db.rpc("workspace_message_history", {
      p_owner_user_id: OTHER_OWNER_ID,
      p_conversation_id: conversation?.id,
      p_before: future,
      p_limit: 30,
    });

    check(
      "3d history refuses another owner's conversation without leaking rows",
      !foreign.error &&
        foreign.data?.ok === false &&
        foreign.data?.error === "HISTORY_NOT_AUTHORIZED" &&
        foreign.data?.messages === undefined,
      foreign.data,
    );

    const missing = await db.rpc("workspace_message_history", {
      p_owner_user_id: OWNER_ID,
      p_conversation_id: "00000000-0000-0000-0000-000000000099",
      p_before: future,
      p_limit: 30,
    });

    check(
      "3e history treats a missing conversation like an unauthorized one",
      !missing.error && missing.data?.ok === false,
      missing.data,
    );

    // ── 3f. Outbound evidence lands in the same conversation ─────────────
    const outboundAt = new Date(base + 180_000);
    const { error: outError } = await db.from("line_events").insert({
      line_user_id: contact,
      raw_type: "text",
      raw_text: "recovery outbound",
      status: "processed",
      direction: "out",
      event_timestamp: outboundAt.toISOString(),
      channel_destination: OA_ID,
      delivery_status: "API_ACCEPTED",
      extracted: {
        owner_user_id: OWNER_ID,
        channel_destination: OA_ID,
        delivery_status: "API_ACCEPTED",
      },
    });

    const { data: afterOut } = await db
      .from("messages")
      .select("direction, delivery_status, external_message_id")
      .eq("conversation_id", conversation?.id ?? "")
      .order("occurred_at", { ascending: false })
      .limit(1);

    const { data: convAfterOut } = await db
      .from("conversations")
      .select("id")
      .like("external_conversation_key", `%${contact}%`);

    check(
      "3f outbound event mirrors into the same conversation as an out message",
      !outError &&
        afterOut?.[0]?.direction === "out" &&
        afterOut?.[0]?.delivery_status === "accepted" &&
        convAfterOut?.length === 1,
      { error: outError?.message, afterOut, conversations: convAfterOut?.length },
    );

    // ── 3g. Legacy row shape: OA only in extracted (column is null) ──────
    const { error: legacyError } = await db.from("line_events").insert({
      line_user_id: contact,
      raw_type: "message",
      raw_text: "legacy jsonb-only row",
      status: "processed",
      direction: "in",
      event_timestamp: new Date(base + 240_000).toISOString(),
      channel_destination: null,
      extracted: { channel_destination: OA_ID, owner_user_id: OWNER_ID },
    });

    const { data: legacyMessages } = await db
      .from("messages")
      .select("id")
      .eq("conversation_id", conversation?.id ?? "");

    check(
      "3g legacy events with the OA only in extracted still mirror into the conversation",
      !legacyError && legacyMessages?.length === 5,
      { error: legacyError?.message, messages: legacyMessages?.length },
    );

    // ── 4. Send path: owner authority + evidence, no real send ────────────
    const owned = await listOwnedLineAccounts(db, OWNER_ID);
    check(
      "4a OA ownership resolves through config.connection_owner_user_id",
      owned.some((a) => a.externalAccountId === OA_ID && a.ownerUserId === OWNER_ID),
      owned,
    );

    check(
      "4b another owner owns no OA (no cross-account fallback)",
      (await listOwnedLineAccounts(db, OTHER_OWNER_ID)).length === 0,
    );

    const verified = await getOwnedLineAccountsForContact(db, {
      ownerUserId: OWNER_ID,
      contactUserId: contact,
    });
    check(
      "4c contact is verified against the OA that carries its inbound evidence",
      verified.length === 1 && verified[0] === OA_ID,
      verified,
    );

    const otherVerified = await getOwnedLineAccountsForContact(db, {
      ownerUserId: OTHER_OWNER_ID,
      contactUserId: contact,
    });
    check(
      "4d another owner cannot claim the contact's evidence",
      otherVerified.length === 0,
      otherVerified,
    );

    const { data: scopedConversation } = await db
      .from("conversations")
      .select("id")
      .eq("id", conversation?.id ?? "")
      .eq("channel_type", "LINE")
      .eq("owner_user_id", OWNER_ID)
      .maybeSingle();
    const { data: foreignConversation } = await db
      .from("conversations")
      .select("id")
      .eq("id", conversation?.id ?? "")
      .eq("channel_type", "LINE")
      .eq("owner_user_id", OTHER_OWNER_ID)
      .maybeSingle();

    check(
      "4e send API conversation lookup is owner-scoped",
      scopedConversation?.id === conversation?.id && foreignConversation === null,
      { scopedConversation, foreignConversation },
    );

    const permission = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check(
      "4f shared gate allows a non-blocked contact (old 403 was ownership, not policy)",
      permission.account?.externalAccountId === OA_ID &&
        permission.account?.ownerUserId === OWNER_ID &&
        permission.permission.allowed === true &&
        permission.permission.reason === "CONTACT_STATUS_UNKNOWN",
      permission,
    );
  } finally {
    await cleanup(contact);
  }

  console.log(`\n${passed} passed, ${failures.length} failed`);
  if (failures.length) {
    console.log("FAILURES:", failures.join(" | "));
    process.exit(1);
  }
}

run().catch((err) => {
  console.error("TEST_RUN_FAILED", err?.message ?? err);
  process.exit(1);
});
