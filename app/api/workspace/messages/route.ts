import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { after } from "next/server";
import {
  meteredAccountJson,
  recordAccountRequest,
} from "@/services/usage/accountMeter";
import { supabaseServiceRole } from "@/services/supabase/queries";
import { resolveActorProfileId } from "@/core/auth/session";
import { listOwnedPlatformAccounts } from "@/engines/connect/platformAccounts";
import {
  readCurrentLineAvatar,
  readLegacyLineArchive,
  hasLegacyArchiveInboundEvidence,
} from "./legacyLineArchive";
import { getChannelSendPermission } from "@/engines/connect/contactState";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = {
  "Cache-Control": "private, no-store",
};

type Database = NonNullable<ReturnType<typeof supabaseServiceRole>>;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HISTORY_PAGE_SIZE = 50;
const MESSAGE_COLUMNS = "id,direction,body_text,message_type,occurred_at";

function streamInboxEvents(db: Database, allowed: ReadonlySet<string>, signal: AbortSignal) {
  const accountIds = [...allowed].filter(id => /^U[0-9a-f]{32}$/i.test(id));
  if (!accountIds.length) return new Response(null, { status: 204, headers });

  const channel = db.channel(`workspace-inbox:${crypto.randomUUID()}`);
  const encoder = new TextEncoder();
  let dispose = (_cancelled = false) => {};
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const send = (event: "ready" | "changed") => {
        if (!closed) controller.enqueue(encoder.encode(`event: ${event}\ndata: {}\n\n`));
      };
      dispose = (cancelled = false) => {
        if (closed) return;
        closed = true;
        signal.removeEventListener("abort", onAbort);
        void db.removeChannel(channel);
        if (!cancelled) controller.close();
      };
      const onAbort = () => dispose();
      if (signal.aborted) {
        dispose();
        return;
      }

      signal.addEventListener("abort", onAbort, { once: true });
      controller.enqueue(encoder.encode("retry: 15000\n\n"));
      // Use the existing LINE-event publication server-side. The browser receives
      // an invalidation signal only; its normal reader rechecks ownership.
      for (const id of accountIds) {
        const filter = { schema: "public", table: "line_events", filter: `channel_destination=eq.${id}` };
        channel
          .on("postgres_changes", { ...filter, event: "INSERT" }, ({ new: row }) => {
            if (row.channel_destination === id) send("changed");
          })
          .on("postgres_changes", { ...filter, event: "UPDATE" }, ({ new: row, old }) => {
            if (row.channel_destination === id && row.media_path && row.media_path !== old.media_path) send("changed");
          });
      }
      channel.subscribe(status => {
        if (status === "SUBSCRIBED") send("ready");
        if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") dispose();
      });
    },
    cancel() {
      dispose(true);
    },
  });

  return new Response(stream, {
    headers: { ...headers, "Content-Type": "text/event-stream; charset=utf-8", "X-Accel-Buffering": "no" },
  });
}

async function readConversationDirectory(db: Database, ownerId: string, allowedLine: ReadonlySet<string>, onRead: () => void) {
  const pageSize = 100;
  const conversations = [];

  for (let offset = 0; ; offset += pageSize) {
    onRead();
    const { data, error } = await db.from("conversations")
      .select(`id,channel_type,external_account_id,opened_at,last_message_at,
        participants:conversation_participants(display_name,role_in_thread),
        latest:messages(${MESSAGE_COLUMNS})`)
      .eq("owner_user_id", ownerId)
      .order("id")
      .order("occurred_at", { referencedTable: "latest", ascending: false })
      .order("id", { referencedTable: "latest", ascending: false })
      .limit(1, { referencedTable: "latest" })
      .range(offset, offset + pageSize - 1);
    if (error) throw error;

    for (const row of data) {
      if (row.channel_type.toLowerCase() === "line" && !allowedLine.has(row.external_account_id)) continue;

      const names = row.participants
        .filter(person => person.role_in_thread?.toLowerCase() !== "owner")
        .map(person => person.display_name?.trim())
        .filter(Boolean);
      conversations.push({
        id: row.id,
        channel_type: row.channel_type,
        external_account_id: row.external_account_id,
        contact_name: [...new Set(names)].join(", "),
        last_at: row.latest[0]?.occurred_at ?? row.last_message_at ?? row.opened_at,
        latest: row.latest[0] ?? null,
      });
    }
    if (data.length < pageSize) return conversations;
  }
}

async function readAccountHistory(
  db: Database,
  ownerId: string,
  allowedLine: ReadonlySet<string>,
  conversationId: string,
  cursor: string | null,
  startedAt: number,
) {
  const [at, id, extra] = cursor?.split("|") ?? [];
  if (!UUID.test(conversationId) || (cursor !== null && (
    !at || !id || extra !== undefined || !UUID.test(id) ||
    !/^\d{4}-\d{2}-\d{2}T[\d:.+-]+Z?$/.test(at) || !Number.isFinite(Date.parse(at))
  ))) {
    return NextResponse.json({ ok: false, error: "INVALID_HISTORY_REQUEST" }, { status: 400, headers });
  }

  // Keep the owner filter on the message query itself. Service role bypasses RLS.
  let query = db.from("messages")
    .select(`${MESSAGE_COLUMNS},conversations!inner(owner_user_id,channel_type,external_account_id)`)
    .eq("conversation_id", conversationId)
    .eq("conversations.owner_user_id", ownerId)
    .order("occurred_at", { ascending: false })
    .order("id", { ascending: false })
    .limit(HISTORY_PAGE_SIZE + 1);
  if (at && id) query = query.or(`occurred_at.lt.${at},and(occurred_at.eq.${at},id.lt.${id})`);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ ok: false, error: "HISTORY_UNAVAILABLE" }, { status: 503, headers });
  }

  const messages = data
    .filter(row => {
      const conversation = Array.isArray(row.conversations) ? row.conversations[0] : row.conversations;
      return conversation && (conversation.channel_type.toLowerCase() !== "line" ||
        allowedLine.has(conversation.external_account_id));
    })
    .map(({ conversations: _scope, ...message }) => message);
  const hasMore = messages.length > HISTORY_PAGE_SIZE;
  const page = messages.slice(0, HISTORY_PAGE_SIZE);
  const last = page.at(-1);
  return meteredAccountJson({
    ok: true,
    messages: page,
    next_before: hasMore && last ? `${last.occurred_at}|${last.id}` : null,
    has_more: hasMore,
  }, { headers }, {
    accountId: ownerId, sourceId: crypto.randomUUID(), operation: "workspace.history.read",
    startedAt, databaseReads: 2,
  });
}

async function attachEvidence(
  db: NonNullable<ReturnType<typeof supabaseServiceRole>>,
  allowed: ReadonlySet<string>,
  rows: Record<string, any>[],
  onRead?: () => void,
) {
  rows = rows.filter(row => typeof row.external_account_id === "string" && allowed.has(row.external_account_id));

  const ids = [...new Set(rows.map(r => r.message_id ?? r.id)
    .filter(id => typeof id === "string" &&
      /^[0-9a-f-]{36}$/i.test(id)))];

  const evidence = new Map<string, any>();
  const profiles = new Map<string, {
    contactId: string;
    accountId: string;
    observedAt: string;
    avatarUrl: string | null;
  }>();

  for (let i = 0; i < ids.length; i += 100) {
    onRead?.();
    const messages = await db.from("messages")
      .select("id,status,delivery_status,source_line_event_id")
      .eq("provider", "line")
      .in("id", ids.slice(i, i + 100));

    if (messages.error || !messages.data) continue;

    const eventIds = [...new Set(messages.data
      .map(m => m.source_line_event_id)
      .filter(Boolean))];

    if (!eventIds.length) continue;

    onRead?.();
    const events = await db.from("line_events")
      .select("id,channel_destination,extracted,admin_note,line_user_id,line_picture,event_timestamp")
      .in("id", eventIds);

    if (events.error) continue;

    const eventsById = new Map(events.data.map(event => [event.id, event]));
    for (const m of messages.data) {
      const event = eventsById.get(m.source_line_event_id);
      const accountId = event?.channel_destination ?? event?.extracted?.channel_destination;
      if (!event || typeof accountId !== "string" || !allowed.has(accountId)) continue;
      if (event.line_user_id && event.event_timestamp &&
          !event.admin_note?.startsWith("[profile fetch failed]")) {
        const picture = event.line_picture;
        if (!picture || picture.startsWith("https://")) {
          profiles.set(m.id, {
            contactId: event.line_user_id,
            accountId,
            observedAt: event.event_timestamp,
            avatarUrl: picture || null,
          });
        }
      }

      evidence.set(m.id, {
        messageStatus: m.status,
        deliveryStatus: m.delivery_status,
        processingStatuses: []
      });
    }
  }

  return rows.map(row => {
    const id = row.message_id ?? row.id;
    const profile = profiles.get(id);
    const verifiedProfile = row.direction === "in" && profile &&
      profile.contactId === row.line_user_id && profile.accountId === row.external_account_id;
    return {
      ...row,
      evidence: evidence.get(id),
      lineProfile: verifiedProfile
        ? { observedAt: profile.observedAt, avatarUrl: profile.avatarUrl }
        : undefined,
    };
  });
}

export async function GET(req: Request) {
  const startedAt = Date.now();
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


  const ownerId = resolveActorProfileId(auth);
  const db = supabaseServiceRole();
  if (!db) return NextResponse.json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, { status: 503, headers });
  const accounts = await listOwnedPlatformAccounts(db, ownerId, "line").catch(() => null);
  if (!accounts) return NextResponse.json({ ok: false, error: "MESSAGE_SCOPE_UNAVAILABLE" }, { status: 503, headers });
  const allowed = new Set(accounts.map(account => account.externalAccountId));

  const pilotEvent = process.env.LINE_WORKSPACE_PILOT_EVENT_ID;
  const pilotOwner = process.env.LINE_WORKSPACE_PILOT_OWNER_ID;

  if (pilotEvent || pilotOwner) {
    if (!pilotEvent || !pilotOwner || ownerId !== pilotOwner) {
      return NextResponse.json(
        { ok: false, error: "PILOT_ACCESS_DENIED" },
        { status: 403, headers },
      );
    }

    const event = await db.from("line_events")
      .select("id, extracted")
      .eq("id", pilotEvent)
      .maybeSingle();

    const destination = (
      event.data?.extracted as
      { channel_destination?: unknown } | null
    )?.channel_destination;

    if (event.error || typeof destination !== "string") {
      return NextResponse.json(
        { ok: false, error: "EVENT_NOT_VERIFIED" },
        { status: 503, headers },
      );
    }

    const account = await db.from("connect_external_accounts")
      .select("owner_user_id")
      .eq("provider", "line")
      .eq("external_account_id", destination)
      .eq("owner_user_id", ownerId)
      .maybeSingle();

    if (account.error || !account.data) {
      return NextResponse.json(
        { ok: false, error: "OWNER_NOT_VERIFIED" },
        { status: 403, headers },
      );
    }

    const message = await db.from("messages")
      .select("id, conversation_id, direction, message_type, body_text, occurred_at, status")
      .eq("provider", "line")
      .eq("source_line_event_id", pilotEvent)
      .maybeSingle();

    if (message.error || !message.data) {
      return NextResponse.json(
        { ok: false, error: "MESSAGE_UNAVAILABLE" },
        { status: 503, headers },
      );
    }

    return NextResponse.json({
      ok: true,
      source: "canonical_messages",
      pilot: true,
      messages: [{
        ...message.data,
        message_id: message.data.id,
        external_account_id: destination,
      }],
      count: 1,
    }, { headers });
  }


  // WORKSPACE-HISTORY-30D
  const params = new URL(req.url).searchParams;
  const avatarEventId = params.get("archive_avatar");
  const avatarConversationId = params.get("conversation_avatar");
  const avatarReference = avatarEventId !== null ? { kind: "archive" as const, id: avatarEventId }
    : avatarConversationId !== null ? { kind: "conversation" as const, id: avatarConversationId } : null;
  if (avatarReference) {
    if (!UUID.test(avatarReference.id)) {
      return NextResponse.json({ avatarUrl: null }, { status: 400, headers });
    }
    const avatarUrl = await readCurrentLineAvatar(db, ownerId, accounts, avatarReference).catch(() => undefined);
    return NextResponse.json(
      { avatarUrl: avatarUrl ?? null, checkedAt: new Date().toISOString() },
      { status: avatarUrl === undefined ? 404 : 200, headers },
    );
  }
  if (params.get("view") === "legacy-send-permission") {
    const externalAccountId = params.get("externalAccountId") ?? "";
    const contactUserId = params.get("contactUserId") ?? "";

    if (!allowed.has(externalAccountId) ||
        !/^U[0-9a-f]{32}$/i.test(contactUserId)) {
      return NextResponse.json(
        { ok: false, canSend: false, readOnly: true },
        { status: 403, headers },
      );
    }

    const verified = await hasLegacyArchiveInboundEvidence(db, {
      ownerUserId: ownerId,
      externalAccountId,
      contactUserId,
    }).catch(() => false);

    if (!verified) {
      return NextResponse.json(
        { ok: false, canSend: false, readOnly: true },
        { status: 403, headers },
      );
    }

    const permission = await getChannelSendPermission(db, {
      provider: "line",
      externalAccountId,
      contactUserId,
    }).catch(() => null);

    const canSend = permission?.allowed === true;

    return NextResponse.json({
      ok: true,
      canSend,
      readOnly: !canSend,
      sendBlockedReason: canSend
        ? null
        : permission?.reason === "CONTACT_BLOCKED"
          ? "ผู้ติดต่อบล็อก OA นี้อยู่ จึงส่งข้อความไม่ได้"
          : "ไม่มีสิทธิ์ส่งข้อความถึงผู้ติดต่อรายนี้จาก OA นี้",
    }, { headers });
  }

  if (params.get("stream") === "1") return streamInboxEvents(db, allowed, req.signal);
  const conversationId = params.get("conversation_id");
  const before = params.get("before") ?? new Date().toISOString();

  if (params.get("history") === "account") {
    return readAccountHistory(db, ownerId, allowed, conversationId ?? "", params.get("before"), startedAt);
  }

  if (conversationId) {
    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(conversationId) ||
      !Number.isFinite(Date.parse(before))
    ) {
      return NextResponse.json(
        { ok: false, error: "INVALID_HISTORY_REQUEST" },
        { status: 400, headers }
      );
    }

    const { data, error } = await db.rpc(
      "workspace_message_history",
      {
        p_owner_user_id: ownerId,
        p_conversation_id: conversationId,
        p_before: before
      }
    );

    if (error) {
      return NextResponse.json(
        { ok: false, error: "HISTORY_UNAVAILABLE" },
        { status: 503, headers }
      );
    }

    // The RPC refuses conversations owned by another account with the same
    // response as a conversation that does not exist — no cross-account read.
    if (data?.ok === false) {
      return NextResponse.json(
        { ok: false, error: "HISTORY_NOT_AUTHORIZED" },
        { status: 403, headers }
      );
    }

    return NextResponse.json(
      Array.isArray(data?.messages)
        ? { ...data, messages: await attachEvidence(db, allowed, data.messages) }
        : data,
      { headers }
    );
  }

  let databaseReads = 1; // Account-to-OA registry read scoped to this request.
  const onRead = () => { databaseReads += 1; };
  if (params.get("view") === "directory") {
    const conversations = await readConversationDirectory(
      db, ownerId, allowed, onRead
    ).catch(() => null);

    if (conversations === null) {
      return NextResponse.json(
        { ok: false, error: "MESSAGE_SOURCE_UNAVAILABLE" },
        { status: 503, headers },
      );
    }

    return meteredAccountJson(
      {
        ok: true,
        source: "conversation_directory",
        conversations,
        messages: [],
        legacyThreads: [],
        partial: true,
      },
      { headers },
      {
        accountId: ownerId,
        sourceId: crypto.randomUUID(),
        operation: "workspace.messages.read",
        startedAt,
        databaseReads,
      },
    );
  }

  if (params.get("view") === "progressive") {
    const encoder = new TextEncoder();
    const sourceId = crypto.randomUUID();

    let eventSequence = 0;

    if (process.env.NODE_ENV === "development") {
      console.info("[INBOX-SERVER]", {
        stage: "authorized",
        elapsedMs: Date.now() - startedAt,
      });
    }

    let bytesOut = 0;
    let status = 500;
    let cancelled = false;

    let finish!: () => void;
    const completed = new Promise<void>(resolve => {
      finish = resolve;
    });

    after(async () => {
      await completed;
      await recordAccountRequest({
        accountId: ownerId,
        sourceId,
        operation: "workspace.messages.read",
        startedAt,
        completedAt: Date.now(),
        bytesOut,
        databaseReads,
        status,
      });
    });

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const stopped = () => cancelled || req.signal.aborted;

        const publish = (event: string, payload: unknown) => {
          if (stopped()) return;

          const chunk = encoder.encode(
            `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`
          );

          controller.enqueue(chunk);
          bytesOut += chunk.byteLength;

          if (process.env.NODE_ENV === "development") {
            console.info("[INBOX-SERVER]", {
              sequence: ++eventSequence,
              stage: event,
              elapsedMs: Date.now() - startedAt,
              chunkBytes: chunk.byteLength,
              totalBytes: bytesOut,
              databaseReads,
            });
          }
        };

        try {
          const directoryPromise = readConversationDirectory(
            db, ownerId, allowed, onRead
          ).catch(() => null).then(conversations => {
            if (conversations !== null) {
              publish("directory", { conversations });
            }
            return conversations;
          });

          if (allowed.size > 0) onRead();

          const { data, error } = allowed.size > 0
            ? await db.rpc("line_workspace_messages_for_owner", {
                p_owner_user_id: ownerId,
                p_limit: 1000,
              })
            : { data: [], error: null };

          if (stopped()) return;

          const conversations = await directoryPromise;

          if (stopped()) return;

          if (conversations === null &&
              (error || !Array.isArray(data))) {
            status = 503;
            publish("error", {
              error: "MESSAGE_SOURCE_UNAVAILABLE",
            });
            return;
          }

          const messages = error || !Array.isArray(data)
            ? []
            : await attachEvidence(db, allowed, data, onRead);

          if (stopped()) return;

          publish("messages", { messages });

          const legacyThreads = await readLegacyLineArchive(
            db,
            accounts,
            Array.isArray(data) ? data : [],
            onRead,
            ownerId,
            false,
            thread => publish("thread", thread),
          ).catch(() => null);

          if (stopped()) return;

          publish("complete", {
            ok: true,
            legacyArchiveAvailable: legacyThreads !== null,
            count: messages.length,
          });

          status = legacyThreads === null ? 503 : 200;

        } catch {
          status = 503;
          publish("error", {
            error: "MESSAGE_SOURCE_UNAVAILABLE",
          });
        } finally {
          if (stopped()) status = 499;

          try {
            if (!cancelled) controller.close();
          } finally {
            finish();
          }
        }
      },

      cancel() {
        cancelled = true;
      },
    });

    return new Response(stream, {
      headers: {
        ...headers,
        "Content-Type": "text/event-stream; charset=utf-8",
        "X-Accel-Buffering": "no",
      },
    });
  }

  const conversationsPromise = readConversationDirectory(db, ownerId, allowed, onRead).catch(() => null);
  if (allowed.size > 0) onRead();
  const { data, error } = allowed.size > 0 ? await db.rpc(
    "line_workspace_messages_for_owner",
    {
      p_owner_user_id: ownerId,
      p_limit: 1000,
    },
  ) : { data: [], error: null };
  const conversations = await conversationsPromise;

  if (conversations === null && (error || !Array.isArray(data))) {
    return NextResponse.json(
      { ok: false, error: "MESSAGE_SOURCE_UNAVAILABLE" },
      { status: 503, headers },
    );
  }

  const messages = error || !Array.isArray(data) ? [] : await attachEvidence(db, allowed, data, onRead);
  const legacyThreads = await readLegacyLineArchive(db, accounts, Array.isArray(data) ? data : [], onRead, ownerId).catch(() => null);
  return meteredAccountJson(
    {
      ok: true,
      source: "canonical_messages",
      messages,
      conversations: conversations ?? [],
      legacyThreads: legacyThreads ?? [],
      legacyArchiveAvailable: legacyThreads !== null,
      count: messages.length,
    },
    { headers },
    { accountId: ownerId, sourceId: crypto.randomUUID(), operation: "workspace.messages.read", startedAt, databaseReads },
  );
}
