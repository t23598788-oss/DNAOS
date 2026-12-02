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

export type InboxChannelId = "line" | "facebook" | "x" | "email" | "other";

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

export interface InboxMessage {
  id: string;
  at: string;
  text: string;
}

export interface InboxThread {
  /** session key ของบทสนทนานี้ — ใช้แยก session ระหว่างคู่สนทนา/AI */
  id: string;
  channel: InboxChannelId;
  contactName: string;
  subject: string;
  preview: string;
  lastAt: string;
  messages: InboxMessage[];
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
  if (!lastSeen) return thread.messages.length;
  const since = Date.parse(lastSeen);
  if (Number.isNaN(since)) return thread.messages.length;
  return thread.messages.filter((m) => Date.parse(m.at) > since).length;
}

export function totalUnread(threads: InboxThread[], seen: InboxSeenMap): number {
  return threads.reduce((sum, t) => sum + unreadCount(t, seen), 0);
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
