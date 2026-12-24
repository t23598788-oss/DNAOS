import type { supabaseServiceRole } from "@/services/supabase/queries";
import type { PlatformAccount } from "@/engines/connect/platformAccounts";
import { getChannelSendPermission, listOwnedLineAccounts } from "@/engines/connect/contactState";
import type { InboxThread } from "@/app/workspace/inbox";

// The owner confirmed DNAOS was the only LINE OA receiving this historical dataset.
// Use the original provider account and the verified last archived creation timestamp.
const ARCHIVE_ACCOUNT = "U1a53f582650575fbf4b0918d7c2a5818";
const ARCHIVE_THROUGH = "2026-11-11T21:20:31.724355+00:00";
const PAGE_SIZE = 250;
type Database = NonNullable<ReturnType<typeof supabaseServiceRole>>;

function archiveEvents(db: Database) {
  return db.from("line_events")
    .select("id,line_user_id,line_name,line_picture,raw_type,raw_text,direction,event_timestamp,created_at,follow:raw_json->follow")
    .lte("created_at", ARCHIVE_THROUGH)
    .is("channel_destination", null)
    .is("extracted->>channel_destination", null)
    .is("raw_json->>destination", null)
    .not("line_user_id", "is", null);
}

export async function readCurrentLineAvatar(
  db: Database,
  ownerId: string,
  accounts: PlatformAccount[],
  reference: { kind: "archive" | "conversation"; id: string },
): Promise<string | null | undefined> {
  let accountId: string;
  let contactId: string | null;

  if (reference.kind === "archive") {
    if (!accounts.some(account => account.externalAccountId === ARCHIVE_ACCOUNT)) return;
    const { data: event } = await archiveEvents(db).eq("id", reference.id).maybeSingle();
    if (!event) return;
    accountId = ARCHIVE_ACCOUNT;
    contactId = event.line_user_id;
  } else {
    const { data: conversation } = await db.from("conversations")
      .select("external_account_id,external_conversation_key")
      .eq("id", reference.id)
      .eq("channel_type", "LINE")
      .eq("owner_user_id", ownerId)
      .maybeSingle();
    if (!conversation?.external_account_id ||
      !accounts.some(account => account.externalAccountId === conversation.external_account_id)) return;
    accountId = conversation.external_account_id;
    contactId = conversation.external_conversation_key;
  }

  if (!contactId || !/^U[0-9a-f]{32}$/i.test(contactId)) return;
  const { data: channel } = await db.from("line_channels")
    .select("channel_access_token")
    .eq("channel_id", accountId)
    .maybeSingle();
  if (!channel?.channel_access_token) return;

  const response = await fetch("https://api.line.me/v2/bot/profile/" + encodeURIComponent(contactId), {
    headers: { Authorization: `Bearer ${channel.channel_access_token}` },
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return;
  const profile = await response.json();
  if (profile.userId !== contactId) return;
  if (typeof profile.pictureUrl !== "string" || profile.pictureUrl.length === 0) return null;

  const url = new URL(profile.pictureUrl);
  return url.protocol === "https:" && url.hostname.endsWith(".line-scdn.net") ? url.href : undefined;
}

/**
 * Legacy-archive evidence for the send path.
 *
 * The archive rows intentionally carry no OA destination (that is what makes
 * them "legacy"), so the canonical destination evidence used by
 * getOwnedLineAccountsForContact cannot see them. This helper re-checks the
 * SAME facts the archive reader used, but at send time and fail-closed:
 * the OA is the owner-confirmed archive OA, it is owned by this requester
 * through the same owner fallback as channel_send_permission, the contact is
 * a valid LINE user id, and an archived inbound event for that exact contact
 * exists on that OA. It creates nothing and writes nothing.
 */
export async function hasLegacyArchiveInboundEvidence(
  db: Database,
  input: { ownerUserId: string; contactUserId: string; externalAccountId: string },
): Promise<boolean> {
  if (!/^U[0-9a-f]{32}$/i.test(input.contactUserId)) return false;
  if (input.externalAccountId !== ARCHIVE_ACCOUNT) return false;
  const owned = await listOwnedLineAccounts(db, input.ownerUserId).catch(() => []);
  if (!owned.some(row => row.externalAccountId === ARCHIVE_ACCOUNT)) return false;
  const { data, error } = await archiveEvents(db)
    .eq("line_user_id", input.contactUserId)
    .eq("direction", "in")
    .limit(1);
  return !error && Array.isArray(data) && data.length > 0;
}

/**
 * Resolve the verified recipient for a canonical LINE conversation using the
 * SAME evidence set the workspace read model uses
 * (line_workspace_messages_for_owner): a message in this conversation joined
 * to its source line_event, where the OA account row is owned by the caller
 * and the contact identity is that event's line_user_id.
 *
 * Why this exists: conversations.external_conversation_key is NOT a LINE
 * user id. The mirror stores it as a JSON array
 * [owner_user_id, external_account_id, coalesce(group_id, line_user_id,
 * event_id)] whenever owner context exists, and the inner key is a group id
 * for group conversations. The old send path required that whole value to
 * match /^U[0-9a-f]{32}$/, so every such recipient failed with
 * RECIPIENT_NOT_VERIFIED even though the read side had already verified the
 * same contact + OA + owner.
 *
 * Fail-closed rules (no blanket allow):
 * - conversation must be LINE and owned by ownerUserId (a null owner is NOT
 *   accepted here, unlike the read RPC which only lists it);
 * - the message/event evidence must resolve an OA that is owned by the same
 *   owner through owner_user_id or config.connection_owner_user_id;
 * - every evidenced inbound contact in the conversation must agree on ONE
 *   line_user_id, otherwise the recipient is ambiguous and rejected;
 * - external_account_id on the conversation, when present, must agree with
 *   the evidenced OA.
 * Read-only: creates no conversation and writes nothing.
 */
export async function resolveCanonicalLineRecipient(
  db: Database,
  input: { ownerUserId: string; conversationId: string },
): Promise<{ recipient: string; externalAccountId: string } | null> {
  const { data: conversation, error: conversationError } = await db
    .from("conversations")
    .select("external_account_id")
    .eq("id", input.conversationId)
    .eq("channel_type", "LINE")
    .eq("owner_user_id", input.ownerUserId)
    .maybeSingle();
  if (conversationError || !conversation) return null;

  const { data: messages, error: messagesError } = await db
    .from("messages")
    .select("id,source_line_event_id,direction")
    .eq("conversation_id", input.conversationId)
    .eq("provider", "line")
    .not("source_line_event_id", "is", null)
    .limit(200);
  if (messagesError || !messages?.length) return null;

  const eventIds = [...new Set(messages.map(row => row.source_line_event_id).filter(Boolean))] as string[];
  if (!eventIds.length) return null;

  const { data: events, error: eventsError } = await db
    .from("line_events")
    .select("id,line_user_id,channel_destination,extracted,direction")
    .in("id", eventIds);
  if (eventsError || !events?.length) return null;

  const owned = await listOwnedLineAccounts(db, input.ownerUserId).catch(() => []);
  const ownedIds = new Set(owned.map(row => row.externalAccountId));
  const conversationAccountId = typeof conversation.external_account_id === "string" && conversation.external_account_id
    ? conversation.external_account_id
    : null;

  const recipients = new Set<string>();
  const accounts = new Set<string>();
  for (const event of events) {
    const contactId = typeof event.line_user_id === "string" ? event.line_user_id : "";
    if (!/^U[0-9a-f]{32}$/i.test(contactId)) continue;
    const evidencedAccount = (
      (typeof event.channel_destination === "string" && event.channel_destination) ||
      (typeof event.extracted?.channel_destination === "string" ? event.extracted.channel_destination : null) ||
      conversationAccountId
    );
    if (!evidencedAccount || !ownedIds.has(evidencedAccount)) continue;
    if (conversationAccountId && evidencedAccount !== conversationAccountId) continue;
    recipients.add(contactId);
    accounts.add(evidencedAccount);
  }

  if (recipients.size !== 1 || accounts.size !== 1) return null;
  const [recipient] = [...recipients];
  const [externalAccountId] = [...accounts];
  return { recipient, externalAccountId };
}

export async function readLegacyLineArchive(
  db: NonNullable<ReturnType<typeof supabaseServiceRole>>,
  accounts: PlatformAccount[],
  canonicalMessages: { line_user_id?: unknown; external_account_id?: unknown }[],
  onRead?: () => void,
  ownerId?: string,
  deferSendPermission = false,
  onThreadReady?: (thread: InboxThread) => void,
): Promise<InboxThread[]> {
  const account = accounts.find(row => row.externalAccountId === ARCHIVE_ACCOUNT);
  if (!account) return [];

  // Separate history source from send capability. Passing readOnly=true for every
  // archive row previously disabled sending based only on where the history came
  // from (and, indirectly, its age). Capability is now derived per contact from
  // real identity + ownership + the existing permission authority:
  // - the OA must be owned by this request's owner through the same fallback the
  //   send path uses (owner_user_id OR config.connection_owner_user_id), and
  // - the contact must be a valid LINE user id with an archived inbound event
  //   on that OA, and
  // - channel_send_permission must allow it (contact not BLOCKED on that OA).
  // Credential readiness is intentionally NOT re-decided here: the existing
  // send gateway (sendLineMessage) resolves the OA credential through its own
  // accessor + connector fallback and fails closed with its own error. The
  // archive read model must not invent a stricter gate than the send path.
  // No contact match, no ownership, or blocked contact stays non-sendable
  // with a specific reason. Nothing is unlocked in bulk and no canonical
  // conversation is created here.
  const sendOwnerId = ownerId ?? account.ownerUserId ?? null;
  const ownedForSend = !deferSendPermission && sendOwnerId
    ? await listOwnedLineAccounts(db, sendOwnerId).catch(() => [])
    : [];
  const oaOwnedByRequester = Boolean(sendOwnerId) &&
    ownedForSend.some(row => row.externalAccountId === ARCHIVE_ACCOUNT);

  async function sendCapabilityFor(contactId: string): Promise<
    Pick<InboxThread, "canSend" | "sendBlockedReason" | "readOnly"> & { historySource: "legacy_archive" }
  > {
    const base = { historySource: "legacy_archive" as const };
    if (!/^U[0-9a-f]{32}$/i.test(contactId)) {
      return { ...base, canSend: false, readOnly: true, sendBlockedReason: "ไม่พบตัวตนผู้ติดต่อ LINE ที่ยืนยันได้ จึงส่งข้อความไม่ได้" };
    }
    if (!oaOwnedByRequester) {
      return { ...base, canSend: false, readOnly: true, sendBlockedReason: "บัญชี LINE OA นี้ไม่ได้อยู่ในความดูแลของบัญชีที่เข้าสู่ระบบ จึงส่งข้อความไม่ได้" };
    }
    const permission = await getChannelSendPermission(db, {
      provider: "line",
      externalAccountId: ARCHIVE_ACCOUNT,
      contactUserId: contactId,
    }).catch(() => null);
    if (!permission?.allowed) {
      return {
        ...base,
        canSend: false,
        readOnly: true,
        sendBlockedReason: permission?.reason === "CONTACT_BLOCKED"
          ? "ผู้ติดต่อบล็อก OA นี้อยู่ จึงส่งข้อความไม่ได้"
          : "ไม่มีสิทธิ์ส่งข้อความถึงผู้ติดต่อรายนี้จาก OA นี้",
      };
    }
    // History remains legacy_archive; only the send capability is independent.
    // The existing send gateway still makes the final permission + credential
    // decision at send time; this flag only stops the UI disabling a contact
    // that the real identity/ownership checks above have verified.
    return { ...base, canSend: true };
  }

  const canonicalContacts = new Set(canonicalMessages
    .filter(row => row.external_account_id === ARCHIVE_ACCOUNT)
    .map(row => row.line_user_id));
  const contacts = new Map<string, InboxThread>();

  for (let offset = 0; ; offset += PAGE_SIZE) {
    onRead?.();
    const { data, error } = await archiveEvents(db)
      .order("created_at")
      .order("id")
      .range(offset, offset + PAGE_SIZE - 1);
    if (error) throw error;

    for (const row of data) {
      if (!row.line_user_id || canonicalContacts.has(row.line_user_id)) continue;

      const at = row.event_timestamp ?? row.created_at;
      const name = row.line_name?.trim();
      const picture = row.line_picture?.startsWith("https://") ? row.line_picture : undefined;
      let thread = contacts.get(row.line_user_id);
      if (!thread) {
        thread = {
          id: `legacy-line:${row.id}`,
          channel: "line",
          contactName: "ไม่ระบุชื่อผู้ติดต่อ",
          externalAccountId: account.externalAccountId,
          lineContactId: row.line_user_id,
          externalAccountLabel: account.label ?? undefined,
          // History source only; per-contact canSend is filled after paging
          // from real ownership/permission checks (never from archive age).
          historySource: "legacy_archive",
          canSend: false,
          readOnly: true,
          sendBlockedReason: "กำลังตรวจสิทธิ์ส่งข้อความ",
          subject: "LINE",
          preview: "",
          lastAt: at,
          messages: [],
        };
        contacts.set(row.line_user_id, thread);
      }

      if (name) thread.contactName = name;
      if (picture && (!thread.profilePhotoAt || Date.parse(at) > Date.parse(thread.profilePhotoAt))) {
        thread.avatarUrl = picture;
        thread.profilePhotoAt = at;
      }
      if (row.raw_type === "follow" || row.raw_type === "unfollow") {
        if (!thread.contactStatusAt || Date.parse(at) >= Date.parse(thread.contactStatusAt)) {
          thread.contactStatusAt = at;
          thread.contactStatusEvent = row.raw_type;
          const follow = row.follow;
          const unblocked = follow && typeof follow === "object" && !Array.isArray(follow) &&
            follow.isUnblocked === true;
          thread.contactStatus = row.raw_type === "unfollow" ? "BLOCKED" : unblocked ? "UNBLOCKED" : "ADDED";
        }
      } else {
        thread.messages.push({
          id: row.id,
          at,
          text: row.raw_text?.trim() || `[${row.raw_type ?? "message"}]`,
          direction: row.direction === "out" ? "out" : "in",
        });
      }
    }
    if (data.length < PAGE_SIZE) break;
  }

  const threads = [...contacts.values()];

  const publishThread = (thread: InboxThread) => {
    thread.messages.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
    const latest = thread.messages.at(-1);
    thread.lastAt = latest?.at ?? thread.contactStatusAt ?? thread.lastAt;
    thread.preview = latest?.text ?? "";
    thread.profileKnown = Boolean(thread.avatarUrl);
    onThreadReady?.(thread);
  };

  for (const thread of threads) {
    const contactId = thread.lineContactId ?? "";
    const hasInboundEvidence = thread.messages.some(message => message.direction === "in");
    if (!hasInboundEvidence) {
      Object.assign(thread, {
        canSend: false,
        readOnly: true,
        sendBlockedReason: "ไม่พบข้อความขาเข้าจากผู้ติดต่อรายนี้บน OA นี้ จึงส่งข้อความไม่ได้",
      });
      publishThread(thread);
      continue;
    }
    if (deferSendPermission) {
      Object.assign(thread, {
        canSend: false,
        readOnly: true,
        sendBlockedReason: thread.contactStatus === "BLOCKED"
          ? "ผู้ติดต่อบล็อก OA นี้อยู่ จึงส่งข้อความไม่ได้"
          : "กำลังตรวจสิทธิ์ส่งข้อความ",
      });
      publishThread(thread);
      continue;
    }

    Object.assign(thread, await sendCapabilityFor(contactId));
    if (thread.contactStatus === "BLOCKED" && thread.canSend) {
      Object.assign(thread, {
        canSend: false,
        readOnly: true,
        sendBlockedReason: "ผู้ติดต่อบล็อก OA นี้อยู่ จึงส่งข้อความไม่ได้",
      });
    }
    onRead?.();
    publishThread(thread);
  }

  return threads;
}
