"use client";

/**
 * InboxSidebar — Sidebar ด้านซ้ายของ Workspace (UI-only)
 *
 * แสดงรายชื่อผู้ติดต่อ/หัวข้อสนทนา/ข้อความล่าสุด/เวลา/จำนวนที่ยังไม่ได้อ่าน
 * จากทุกช่องทางในกล่องเดียว พร้อมไอคอนต้นทางขนาดเล็กกำกับแต่ละรายการ
 * เลือกรายชื่อ → WorkspaceFrame เปิดบทสนทนานั้นในพื้นที่ตรงกลาง (แยก session)
 *
 * ไม่มีข้อมูลตัวอย่าง: ทุกเธรดมาจาก /api/admin/event-inbox ที่โหลดอยู่แล้ว
 * ช่องทางที่ยังไม่มีข้อมูลจะแสดงว่างตามจริง
 */
import { useMemo, useState, type ElementType, type ReactNode } from "react";
import {
  AtSign, Inbox, LockKeyhole, Mail, MessageCircle, Users, Search, X,
} from "lucide-react";
import {
  INBOX_CHANNELS,
  formatInboxTime,
  type InboxChannelId,
  type InboxSeenMap,
  type InboxThread,
  unreadCount,
} from "./inbox";

const CHANNEL_ICON: Record<InboxChannelId, ElementType> = {
  line: MessageCircle,
  facebook: Users,
  x: AtSign,
  email: Mail,
  other: Inbox,
};

const CHANNEL_LABEL: Record<InboxChannelId, string> = {
  line: "LINE",
  facebook: "Facebook",
  x: "X",
  email: "Email",
  other: "อื่น ๆ",
};

export function InboxSidebar({
  status,
  threads,
  seen,
  activeId,
  onSelect,
  onClose,
  onSignIn,
  extra,
}: {
  status: "loading" | "unauthorized" | "error" | "ready";
  threads: InboxThread[];
  seen: InboxSeenMap;
  activeId: string | null;
  onSelect: (thread: InboxThread) => void;
  onClose: () => void;
  onSignIn: () => void;
  /** เนื้อหาเพิ่มเติมจากหน้าเดิม (เช่น รายชื่อลูกค้าของ /admin/relationships) */
  extra?: ReactNode;
}) {
  const [filter, setFilter] = useState<InboxChannelId | "all">("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: threads.length };
    for (const ch of INBOX_CHANNELS) map[ch.id] = 0;
    for (const t of threads) map[t.channel] = (map[t.channel] ?? 0) + 1;
    return map;
  }, [threads]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return threads.filter((t) => {
      if (filter !== "all" && t.channel !== filter) return false;
      if (!q) return true;
      return (
        t.contactName.toLowerCase().includes(q) ||
        t.preview.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q)
      );
    });
  }, [threads, filter, query]);

  return (
    <aside className="workspace-sidebar inbox-sidebar" aria-label="กล่องข้อความทุกช่องทาง">
      <div className="sb-head">
        <div>
          <div className="sb-title">กล่องข้อความ</div>
          <div className="sb-sub">ทุกช่องทางในที่เดียว</div>
        </div>
        <button type="button" className="sb-close" onClick={onClose} aria-label="พับกล่องข้อความ" data-tooltip="ปิดกล่องข้อความ" data-tooltip-pos="bottom">
          <X />
        </button>
      </div>

      <div className="sb-body">
        {status === "loading" && <p className="note">กำลังโหลดบทสนทนา...</p>}

        {status === "unauthorized" && (
          <div className="sb-signin">
            <span className="sb-signin-icon" aria-hidden="true"><LockKeyhole /></span>
            <p>เข้าสู่ระบบเพื่อดูบทสนทนาจาก LINE, Facebook, X และ Email</p>
            <button type="button" className="sb-primary" onClick={onSignIn}>เข้าสู่ระบบ</button>
          </div>
        )}

        {status === "error" && (
          <p className="note">โหลดบทสนทนาไม่สำเร็จ — ลองอีกครั้งภายหลัง</p>
        )}

        {status === "ready" && (
          <>
            <div className="inbox-search">
              <Search aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อหรือข้อความ"
                aria-label="ค้นหาบทสนทนา"
              />
            </div>

            <div className="channel-chips" role="group" aria-label="กรองตามช่องทาง">
              <button
                type="button"
                aria-pressed={filter === "all"}
                onClick={() => setFilter("all")}
              >
                ทั้งหมด <span className="chip-count">{counts.all}</span>
              </button>
              {INBOX_CHANNELS.map((ch) => {
                const Icon = CHANNEL_ICON[ch.id];
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-pressed={filter === ch.id}
                    title={ch.note ?? ch.label}
                    onClick={() => setFilter(ch.id)}
                  >
                    <Icon aria-hidden="true" /> {ch.label}
                    <span className="chip-count">{counts[ch.id] ?? 0}</span>
                  </button>
                );
              })}
            </div>

            {visible.length === 0 ? (
              <p className="note inbox-empty">
                {threads.length === 0
                  ? "ยังไม่มีบทสนทนาในระบบ — ข้อความจากช่องทางที่เชื่อมต่อจะมาแสดงที่นี่"
                  : "ไม่พบบทสนทนาที่ตรงกับตัวกรอง"}
              </p>
            ) : (
              <ul className="thread-list">
                {visible.map((t) => {
                  const Icon = CHANNEL_ICON[t.channel];
                  const unread = unreadCount(t, seen);
                  return (
                    <li key={t.id}>
                      <button
                        type="button"
                        className="thread"
                        aria-current={activeId === t.id}
                        onClick={() => onSelect(t)}
                      >
                        <span className="thread-avatar" aria-hidden="true">
                          {t.contactName.slice(0, 1)}
                          <span className="thread-src" title={CHANNEL_LABEL[t.channel]}>
                            <Icon />
                          </span>
                        </span>
                        <span className="thread-main">
                          <span className="thread-top">
                            <span className="thread-name">{t.contactName}</span>
                            <span className="thread-time">{formatInboxTime(t.lastAt)}</span>
                          </span>
                          <span className="thread-subject">{t.subject}</span>
                          <span className="thread-bottom">
                            <span className="thread-preview">{t.preview}</span>
                            {unread > 0 && (
                              <span className="thread-unread" aria-label={`ยังไม่ได้อ่าน ${unread} รายการ`}>
                                {unread}
                              </span>
                            )}
                          </span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}

            <p className="note inbox-foot">
              รวมข้อความจากทุกช่องทางไว้ในกล่องเดียว · เลือกบทสนทนาเพื่อเปิดแยกจากแชทกับ AI
              — ช่องทางที่ยังไม่เชื่อมต่อจะแสดงว่าง ไม่สร้างข้อความขึ้นเอง
            </p>
          </>
        )}
      </div>

      {extra && status === "ready" && <div className="sb-extra">{extra}</div>}
    </aside>
  );
}
