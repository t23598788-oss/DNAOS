/**
 * UNIFIED INBOX — INTERFACE CONTRACT (UI-only)
 *
 * กล่องข้อความเดียวของ Workspace: รวมบทสนทนาจากทุกช่องทาง (LINE / Facebook /
 * X / Email / อื่น ๆ) เป็นรายการผู้ติดต่อชุดเดียว แต่ "แยก Session" ของแต่ละ
 * บทสนทนาอย่างชัดเจน — ไม่ปะปนกับการสนทนาภายในกับ AI (ซึ่งเป็น state ของ
 * WorkspaceFrame แยกต่างหาก)
 *
 * แหล่งข้อมูลจริง: /api/admin/event-inbox (business_events) ที่ WorkspaceFrame
 * โหลดอยู่แล้ว — ไฟล์นี้เป็น data-shape + ตัวแปลงล้วน ไม่เรียก API เอง ไม่มี
 * ข้อมูลตัวอย่าง และไม่บันทึกอะไรลงฐานข้อมูล
 *
 * สถานะ "อ่านแล้ว" เก็บใน localStorage ของเบราว์เซอร์นี้เท่านั้น (UI state)
 * — ไม่ใช่สถานะอ่านแล้วระดับบัญชี และไม่ส่งกลับเซิร์ฟเวอร์
 */

export type InboxChannelId = "line" | "facebook" | "x" | "email" | "system" | "other";

export interface InboxChannel {
  id: InboxChannelId;
  label: string;
  /** ป้ายกำกับว่าช่องทางนี้มีข้อมูลในระบบแล้วหรือยัง (แสดงตามจริง) */
  note?: string;
}

export const INBOX_CHANNELS: InboxChannel[] = [
  { id: "line", label: "LINE" },
  { id: "facebook", label: "Facebook" },
  { id: "x", label: "X" },
  { id: "email", label: "Email" },
  { id: "system", label: "DNA OS", note: "เหตุการณ์การทำงานของระบบ" },
  { id: "other", label: "อื่น ๆ", note: "เหตุการณ์ในระบบ" },
];

/** เหตุการณ์ขั้นต่ำที่ต้องมีจาก /api/admin/event-inbox (structural) */
export interface InboxSourceEvent {
  id: string;
  event_code: string;
  event_type: string | null;
  title: string | null;
  description: string | null;
  contact_name: string | null;
  partner_id: string | null;
  source_line_user_id: string | null;
  created_at: string;
  companies?: { name: string } | null;
}

/** ป้ายสถานะที่ owner กำหนด: เพิ่มเพื่อน / บล็อก / ปลดบล็อก / ยังไม่ทราบสถานะ */
export function contactStatusLabel(status: ContactLifecycleStatus | undefined): string {
  return status === "BLOCKED" ? "ถูกบล็อก" : "";
}

export interface InboxMessage {
  evidence?: {
    messageStatus: string | null;
    deliveryStatus: string | null;
    processingStatuses: string[];
  };
  media?: {
    type: string;
    available: boolean;
    summary?: string;
    filename?: string;
  };
  id: string;
  at: string;
  text: string;
  direction?: "in" | "out";
  /** DNA OS system-run detail (display only — comes from the stored event) */
  system?: {
    step: string;
    actor: string;
    to: string;
    status: "ok" | "blocked" | "failed" | "info";
    capability?: string | null;
    processor?: string | null;
  };
}

export type ContactLifecycleStatus = "ADDED" | "BLOCKED" | "UNBLOCKED" | "UNKNOWN";

export interface StoredInboxMessage {
  id: string;
  direction: string;
  body_text: string | null;
  message_type: string | null;
  occurred_at: string;
}

export interface StoredInboxConversation {
  id: string;
  channel_type: string;
  external_account_id: string | null;
  contact_name: string;
  last_at: string;
  latest: StoredInboxMessage | null;
}

export function storedInboxMessage(row: StoredInboxMessage): InboxMessage {
  return {
    id: row.id,
    at: row.occurred_at,
    text: row.body_text ?? `[${row.message_type ?? "message"}]`,
    direction: row.direction === "out" ? "out" : "in",
  };
}

export function storedInboxThread(row: StoredInboxConversation): InboxThread {
  const source = row.channel_type.trim().toLowerCase();
  const channel: InboxChannelId =
    source === "line" ? "line"
    : ["facebook", "messenger", "meta"].includes(source) ? "facebook"
    : ["email", "gmail", "mail"].includes(source) ? "email"
    : ["x", "twitter"].includes(source) ? "x"
    : "other";
  const latest = row.latest ? storedInboxMessage(row.latest) : null;

  return {
    id: channel === "line" ? `line:${row.external_account_id}:${row.id}` : `conversation:${row.id}`,
    conversationId: row.id,
    channel,
    contactName: row.contact_name || "ไม่ระบุชื่อผู้ติดต่อ",
    externalAccountId: row.external_account_id ?? undefined,
    subject: row.channel_type,
    preview: latest?.text ?? "",
    lastAt: latest?.at ?? row.last_at,
    messages: latest ? [latest] : [],
  };
}

export interface InboxThread {
  /** session key ของบทสนทนานี้ — ใช้แยก session ระหว่างคู่สนทนา/AI */
  id: string;
  channel: InboxChannelId;
  contactName: string;
  conversationId?: string;
  /** ประวัติข้อความมาจาก canonical store หรือ legacy archive — สถานะที่มาของข้อมูล ไม่ใช่สิทธิ์ส่ง */
  historySource?: "canonical" | "legacy_archive";
  /**
   * สิทธิ์ส่งข้อความที่ server ตรวจจากข้อมูลจริงแล้ว (เจ้าของ OA + ผู้ติดต่อ + สถานะบล็อก)
   * - undefined = ยังไม่ได้ระบุโดย server ให้ใช้พฤติกรรมเดิมของ thread นั้น (canonical LINE ส่งได้; ไม่ใช่ LINE ส่งไม่ได้)
   * - legacy archive: server ระบุชัดตามสิทธิ์จริง ห้ามเหมารวมจากอายุ/แหล่งประวัติ
   */
  canSend?: boolean;
  /** เหตุผลฝั่ง server เมื่อ canSend === false (แสดงในแถบสถานะ composer เดิม ไม่แก้หน้าตา) */
  sendBlockedReason?: string;
  readOnly?: boolean;
  /** สถานะผู้ติดต่อจากเหตุการณ์จริง (follow/unfollow) — LINE OA ต้นทาง */
  contactStatus?: ContactLifecycleStatus;
  contactStatusAt?: string;
  contactStatusEvent?: "follow" | "unfollow" | null;
  externalAccountId?: string;
  externalAccountLabel?: string;
  avatarUrl?: string;
  lineContactId?: string;
  profilePhotoAt?: string;
  subject: string;
  preview: string;
  lastAt: string;
  messages: InboxMessage[];
  /**
   * ข้อมูลอีเมลที่อ่านจาก Gmail (อ่านอย่างเดียว) — ใช้เป็นบริบทของกล่องคำสั่ง
   * เท่านั้น ไม่ได้ส่งกลับไปยัง Gmail
   */
  emailContext?: InboxEmailContext;
  /** ประเภทเหตุการณ์จากมาตรฐานกลาง (แจ้งเตือนอัตโนมัติ/ความปลอดภัย/… ) */
  messageClass?: InboxMessageClass;
  profileKnown?: boolean;
  /** system channel only: run outcome stated by the stored records */
  runStatus?: "completed" | "blocked" | "failed";
  runSummary?: string;
}

export interface InboxEmailContext {
  messageId: string;
  from: string;
  to: string;
  cc: string;
  replyTo: string;
  date: string;
  subject: string;
  body: string;
  headers: Record<string, string>;
  truncated: boolean;
}

export interface InboxMessageClass {
  kind: string;
  kindLabel: string;
  automated: boolean;
  requiresAction: boolean;
  requiresReply: boolean;
  sensitivity?: "normal" | "sensitive";
}

export interface HeldLinePhoto {
  url: string | null;
  checkedAt: string;
}

export function lineContactKey(thread: InboxThread): string | undefined {
  if (thread.channel !== "line" || !thread.externalAccountId || !thread.lineContactId) return;
  return `${thread.externalAccountId}:${thread.lineContactId}`;
}

export function currentLinePhoto(thread: InboxThread, held?: HeldLinePhoto): string | undefined {
  if (!held) return thread.avatarUrl;
  if (thread.profilePhotoAt &&
      Date.parse(thread.profilePhotoAt) >= Date.parse(held.checkedAt)) return thread.avatarUrl;
  return held.url ?? undefined;
}

function channelOf(ev: InboxSourceEvent): InboxChannelId {
  // ข้อมูลจริงที่มีในระบบตอนนี้ระบุต้นทางได้เฉพาะ LINE
  if (ev.source_line_user_id) return "line";
  return "other";
}

function threadKeyOf(ev: InboxSourceEvent): string {
  if (ev.source_line_user_id) return `line:${ev.source_line_user_id}`;
  if (ev.partner_id) return `partner:${ev.partner_id}`;
  const name = ev.contact_name?.trim();
  if (name) return `contact:${name}`;
  return `event:${ev.id}`;
}

function contactNameOf(ev: InboxSourceEvent): string {
  return ev.contact_name?.trim() || ev.companies?.name?.trim() || "ไม่ระบุชื่อผู้ติดต่อ";
}

/** แปลงเหตุการณ์จริง → เธรดบทสนทนา (เรียงตามข้อความล่าสุด) */
export function threadsFromEvents(events: InboxSourceEvent[]): InboxThread[] {
  const map = new Map<string, InboxThread>();
  for (const ev of events) {
    const key = threadKeyOf(ev);
    const at = ev.created_at;
    const text = ev.title?.trim() || ev.description?.trim() || ev.event_code;
    const existing = map.get(key);
    if (!existing) {
      map.set(key, {
        id: key,
        channel: channelOf(ev),
        contactName: contactNameOf(ev),
        subject: ev.event_type ?? "เหตุการณ์",
        preview: text,
        lastAt: at,
        messages: [{ id: ev.id, at, text }],
      });
      continue;
    }
    existing.messages.push({ id: ev.id, at, text });
    if (Date.parse(at) > Date.parse(existing.lastAt)) {
      existing.lastAt = at;
      existing.preview = text;
      existing.subject = ev.event_type ?? existing.subject;
    }
  }
  return [...map.values()]
    .map((t) => ({ ...t, messages: [...t.messages].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)) }))
    .sort((a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt));
}

// ── อ่านแล้ว/ยังไม่ได้อ่าน (localStorage ของเบราว์เซอร์นี้เท่านั้น) ──────────
const SEEN_KEY = "dna.inbox.seen.v1";

export type InboxSeenMap = Record<string, string>;

export function readInboxSeen(): InboxSeenMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SEEN_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as InboxSeenMap) : {};
  } catch {
    return {};
  }
}

export function writeInboxSeen(map: InboxSeenMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(map));
  } catch {
    // ที่เก็บเต็ม/ถูกปิด — UI ยังใช้งานได้ เพียงไม่จำสถานะอ่านแล้ว
  }
}

export function unreadCount(thread: InboxThread, seen: InboxSeenMap): number {
  const lastSeen = seen[thread.id];
  if (!lastSeen) return thread.messages.filter(m => m.direction === "in").length;
  const since = Date.parse(lastSeen);
  if (Number.isNaN(since)) return thread.messages.filter(m => m.direction === "in").length;
  return thread.messages.filter((m) => m.direction === "in" && Date.parse(m.at) > since).length;
}

export function totalUnread(threads: InboxThread[], seen: InboxSeenMap): number {
  return threads.reduce((sum, t) => sum + unreadCount(t, seen), 0);
}

// ── แคชรายการอีเมลของบัญชีนี้ (มาตรฐานเดียวกับสถานะอ่านแล้วของ LINE) ──────
// DNA OS ไม่มีสิทธิ์เปลี่ยนสถานะอ่านบน Gmail (scope = gmail.readonly) จึงเก็บ
// "อ่านแล้ว/ยังไม่อ่าน/จำนวนค้างอ่าน" ไว้ใน DNA OS เอง: seen map ข้างบนใช้กับ
// เธรดอีเมลได้ทันที (key = thread id) และแคชนี้ทำให้เปิดกล่องซ้ำแล้วเห็นรายการ
// เดิมพร้อมจำนวนค้างอ่านโดยไม่ต้องเรียก Gmail API โหลดทั้งหมดใหม่ทุกครั้ง
const EMAIL_CACHE_KEY = "dna.gmail.inbox.v1";

export function readCachedEmailThreads(owner: string): InboxThread[] {
  if (typeof window === "undefined" || !owner) return [];
  try {
    const raw = window.localStorage.getItem(EMAIL_CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    if (!parsed || typeof parsed !== "object") return [];
    const entry = (parsed as Record<string, unknown>)[owner];
    const threads = entry && typeof entry === "object"
      ? (entry as { threads?: unknown }).threads
      : null;
    if (!Array.isArray(threads)) return [];
    return threads.filter((thread): thread is InboxThread =>
      !!thread && typeof thread === "object" &&
      (thread as InboxThread).channel === "email" &&
      typeof (thread as InboxThread).id === "string" &&
      Array.isArray((thread as InboxThread).messages));
  } catch {
    return [];
  }
}

export function writeCachedEmailThreads(owner: string, threads: InboxThread[]): void {
  if (typeof window === "undefined" || !owner) return;
  try {
    const raw = window.localStorage.getItem(EMAIL_CACHE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : null;
    const all = parsed && typeof parsed === "object" ? { ...(parsed as Record<string, unknown>) } : {};
    all[owner] = { threads, cachedAt: new Date().toISOString() };
    window.localStorage.setItem(EMAIL_CACHE_KEY, JSON.stringify(all));
  } catch {
    // ที่เก็บเต็ม/ถูกปิด — รายการยังใช้งานได้ เพียงไม่แคชไว้ข้ามการเปิดใหม่
  }
}

// ── เวลา (แสดงแบบไทย อ่านง่าย) ────────────────────────────────────────────
export function formatInboxTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const now = new Date();
  if (d.toDateString() === now.toDateString()) {
    return d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" });
  }
  return d.toLocaleDateString("th-TH", { day: "numeric", month: "short" });
}

export function formatMessageTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.toLocaleDateString("th-TH", { day: "numeric", month: "short" })} · ${d.toLocaleTimeString("th-TH", { hour: "2-digit", minute: "2-digit" })}`;
}


// WORKSPACE-HISTORY-30D
// โหลดประวัติย้อนหลังตามช่วงเวลา ไม่ลบข้อมูลต้นฉบับ

export const WORKSPACE_HISTORY_DAYS = 30;

export function workspaceHistoryWindow(
  before: string = new Date().toISOString()
) {
  const end = new Date(before);
  const start = new Date(
    end.getTime() - WORKSPACE_HISTORY_DAYS * 86400000
  );

  return {
    from: start.toISOString(),
    before: end.toISOString(),
  };
}


// WORKSPACE-HISTORY-30D
export async function loadWorkspaceHistory(
  conversationId: string,
  before?: string,
  signal?: AbortSignal
) {
  const params = new URLSearchParams({
    conversation_id: conversationId,
    history: "account",
  });

  if (before) params.set("before", before);

  const response = await fetch(
    "/api/workspace/messages?" + params.toString(),
    {
      cache: "no-store",
      credentials: "same-origin",
      signal,
    }
  );

  if (!response.ok) {
    throw new Error("HISTORY_UNAVAILABLE");
  }

  const data = await response.json();

  if (data.ok !== true || !Array.isArray(data.messages)) {
    throw new Error("INVALID_HISTORY_RESPONSE");
  }

  return {
    messages: data.messages as StoredInboxMessage[],
    nextBefore: data.next_before,
    hasMore: data.has_more === true,
  };
}
