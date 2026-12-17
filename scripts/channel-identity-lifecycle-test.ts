/**
 * CHANNEL IDENTITY & LIFECYCLE — local runtime acceptance (2026-12-07)
 *
 * Runs against the LOCAL Supabase stack (dnaos-clean-v2, 127.0.0.1:55421).
 * It never calls api.line.me: the blocked send is proven to stop BEFORE any
 * network/credential step, which is the behaviour under test.
 *
 * Sequence (the owner's requested simulation):
 *   follow (new friend) -> ADDED
 *   unfollow (blocked)  -> BLOCKED + send suspended
 *   follow.isUnblocked  -> UNBLOCKED + send permitted again
 *
 * Plus: stale/out-of-order event cannot rewind state, an unevidenced OA is
 * rejected (no retroactive OA assignment), the raw history keeps all
 * transitions, and the workspace read model returns status + source OA.
 */
import { execSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";
import {
  getContactLifecycleHistory,
  getLineSendPermission,
} from "../engines/connect/contactState";
import { sendLineMessage } from "../registry/communication";

const LOCAL_URL = process.env.LOCAL_SUPABASE_URL ?? "http://127.0.0.1:55421";
const OWNER_ID = "32518167-17e9-47f5-a506-a11a8676c808";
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

async function addEvent(
  contact: string,
  type: "follow" | "unfollow",
  isUnblocked: boolean,
  at: Date,
  destination: string | null = OA_ID,
): Promise<string> {
  const { data, error } = await db
    .from("line_events")
    .insert({
      line_user_id: contact,
      raw_type: type,
      raw_text: type,
      status: "processed",
      event_timestamp: at.toISOString(),
      channel_destination: destination,
      extracted: destination
        ? { channel_destination: destination, owner_user_id: OWNER_ID }
        : null,
      raw_json: { type, follow: type === "follow" ? { isUnblocked } : undefined },
    })
    .select("id")
    .single();
  if (error || !data) throw new Error(`EVENT_INSERT_FAILED: ${error?.message}`);
  return String(data.id);
}

async function apply(
  contact: string,
  type: "follow" | "unfollow",
  isUnblocked: boolean,
  at: Date,
  eventId: string,
  destination: string | null = OA_ID,
) {
  const { data, error } = await db.rpc("channel_contact_state_apply", {
    p_provider: "line",
    p_external_account_id: destination,
    p_contact_user_id: contact,
    p_event_type: type,
    p_is_unblocked: isUnblocked,
    p_event_at: at.toISOString(),
    p_event_id: eventId,
  });
  if (error) throw new Error(`APPLY_FAILED: ${error.message}`);
  return data as Record<string, unknown>;
}

async function run() {
  const contact = `Utest-lifecycle-${Date.now()}`;
  const unknownOa = `Utest-oa-${Date.now()}`;

  try {
    // ── 1. follow = new friend ──────────────────────────────────────────────
    const t0 = new Date();
    const followId = await addEvent(contact, "follow", false, t0);
    const follow = await apply(contact, "follow", false, t0, followId);
    check("1a follow(new) applies ADDED", follow.applied === true && follow.status === "ADDED", follow);

    const p1 = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check("1b permission allows ADDED", p1.permission.allowed === true && p1.permission.contactStatus === "ADDED", p1.permission);
    check("1c owner + OA resolved from connect_external_accounts", p1.account?.externalAccountId === OA_ID && p1.account?.ownerUserId === OWNER_ID, p1.account);

    // ── 2. unfollow = blocked + suspended ─────────────────────────────────
    const t1 = new Date(t0.getTime() + 60_000);
    const blockId = await addEvent(contact, "unfollow", false, t1);
    const block = await apply(contact, "unfollow", false, t1, blockId);
    check("2a unfollow applies BLOCKED", block.applied === true && block.status === "BLOCKED", block);

    const p2 = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check("2b permission denies BLOCKED", p2.permission.allowed === false && p2.permission.reason === "CONTACT_BLOCKED", p2.permission);

    const blockedSend = await sendLineMessage(db, contact, [{ type: "text", text: "must not leave" }], {
      externalAccountId: OA_ID,
    });
    check(
      "2c sendLineMessage suspends before any LINE call",
      blockedSend.success === false && blockedSend.blocked === true && blockedSend.deliveryStatus === "BLOCKED",
      blockedSend,
    );

    // ── 3. follow.isUnblocked = true ──────────────────────────────────────
    const t2 = new Date(t0.getTime() + 120_000);
    const unblockId = await addEvent(contact, "follow", true, t2);
    const unblock = await apply(contact, "follow", true, t2, unblockId);
    check("3a follow(isUnblocked) applies UNBLOCKED", unblock.applied === true && unblock.status === "UNBLOCKED", unblock);

    const p3 = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check("3b permission allows UNBLOCKED again", p3.permission.allowed === true && p3.permission.contactStatus === "UNBLOCKED", p3.permission);

    // ── 4. stale/duplicate event cannot rewind state ─────────────────────
    const stale = await apply(contact, "follow", false, t0, followId);
    check("4a stale event is not applied", stale.applied === false && stale.reason === "STALE_OR_DUPLICATE_EVENT", stale);
    const p4 = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check("4b state stayed UNBLOCKED after stale replay", p4.permission.contactStatus === "UNBLOCKED" && p4.permission.allowed === true, p4.permission);

    // ── 5. no OA evidence => no retroactive assignment ───────────────────
    const noOa = await apply(contact, "follow", false, new Date(t2.getTime() + 60_000), unblockId, unknownOa);
    check("5a unevidenced OA is rejected", noOa.applied === false && noOa.reason === "OA_NOT_CONNECTED", noOa);

    // ── 6. full history preserved ─────────────────────────────────────────
    const history = await getContactLifecycleHistory(db, {
      contactUserId: contact,
      externalAccountId: OA_ID,
    });
    check(
      "6a history keeps all 3 transitions in order",
      history.length === 3 &&
        history[0].eventType === "follow" && history[0].isUnblocked === false &&
        history[1].eventType === "unfollow" &&
        history[2].eventType === "follow" && history[2].isUnblocked === true,
      history,
    );

    // ── 6b. rebuild from the event log, evidence only ───────────────────
    // One historical row has no OA evidence (like the real KRITTAYA/Tim rows).
    await addEvent(contact, "follow", false, new Date(t2.getTime() + 30_000), null);
    await db.from("channel_contact_states").delete().eq("contact_user_id", contact);
    const rebuilt = await db.rpc("channel_contact_state_rebuild", { p_provider: "line" });
    check(
      "6b rebuild replays evidenced events and leaves the no-OA row unattributed",
      !rebuilt.error &&
        Number(rebuilt.data?.applied ?? 0) >= 3 &&
        Number(rebuilt.data?.unattributed_no_oa_evidence ?? 0) >= 1,
      rebuilt,
    );
    const rebuiltState = await getLineSendPermission(db, {
      externalAccountId: OA_ID,
      contactUserId: contact,
    });
    check(
      "6c rebuilt state is the latest evidenced transition (UNBLOCKED)",
      rebuiltState.permission.contactStatus === "UNBLOCKED" && rebuiltState.permission.allowed === true,
      rebuiltState.permission,
    );

    // ── 7. workspace read model: status + source OA ──────────────────────
    // The line_events mirror may have created conversations for this synthetic
    // contact; clear them so the probe owns one deterministic conversation.
    const { data: prior } = await db
      .from("conversations")
      .select("id")
      .like("external_conversation_key", `%${contact}%`);
    for (const row of prior ?? []) {
      await db.from("messages").delete().eq("conversation_id", row.id);
      await db.from("conversations").delete().eq("id", row.id);
    }

    const conversationId = crypto.randomUUID();
    const { error: convErr } = await db.from("conversations").insert({
      id: conversationId,
      channel_type: "LINE",
      external_conversation_key: contact,
      owner_user_id: OWNER_ID,
      external_account_id: OA_ID,
      status: "open",
      opened_at: t0.toISOString(),
      last_message_at: t0.toISOString(),
    });
    if (convErr) throw new Error(`CONVERSATION_INSERT_FAILED: ${convErr.message}`);

    const { error: msgErr } = await db.from("messages").insert({
      conversation_id: conversationId,
      provider: "line",
      direction: "in",
      message_type: "text",
      body_text: "local lifecycle probe",
      occurred_at: t0.toISOString(),
      status: "received",
      source_line_event_id: followId,
    });
    if (msgErr) throw new Error(`MESSAGE_INSERT_FAILED: ${msgErr.message}`);

    const { data: rows, error: wsErr } = await db.rpc("line_workspace_messages_for_owner", {
      p_owner_user_id: OWNER_ID,
      p_limit: 50,
    });
    const row = Array.isArray(rows)
      ? rows.find((r: any) => r.conversation_id === conversationId)
      : null;
    check(
      "7a workspace returns contact status + source OA + contact id",
      !wsErr && row &&
        row.contact_status === "UNBLOCKED" &&
        row.channel_destination === OA_ID &&
        row.line_user_id === contact &&
        row.external_account_label === "D N A O S",
      { error: wsErr?.message, row },
    );

    // ── cleanup (local test data only) ──────────────────────────────────
    await db.from("messages").delete().eq("conversation_id", conversationId);
    await db.from("conversations").delete().eq("id", conversationId);
    await db.from("channel_contact_states").delete().eq("contact_user_id", contact);
    await db.from("line_events").delete().eq("line_user_id", contact);
  } finally {
    // best-effort cleanup even if an assertion threw
    const { data: stray } = await db
      .from("conversations")
      .select("id")
      .like("external_conversation_key", `%${contact}%`);
    for (const row of stray ?? []) {
      await db.from("messages").delete().eq("conversation_id", row.id);
      await db.from("conversations").delete().eq("id", row.id);
    }
    await db.from("channel_contact_states").delete().eq("contact_user_id", contact);
    await db.from("line_events").delete().eq("line_user_id", contact);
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
