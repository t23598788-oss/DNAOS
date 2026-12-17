"use client";

import { useRouter } from "next/navigation";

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
import { useMemo, useState, useRef, useEffect, type ElementType, type ReactNode } from "react";
import {
  AtSign, Inbox, Mail, MessageCircle, Users, Search, X, Filter, ChevronLeft, ChevronRight, PlusCircle, SlidersHorizontal, Bell, Archive,
} from "lucide-react";
import {
  contactStatusLabel,
  formatInboxTime,
  type InboxChannelId,
  type InboxSeenMap,
  type InboxThread,
  unreadCount,
} from "./inbox";

// Channel icons: loaded directly from each platform's public HTTPS
// source (no copied SVG files in source code, no bundler import).
// DNA OS mark is the published logo file from DNA OS's own public
// GitHub repository (byte-identical to public/brand/dna-os/v1/);
// LINE/Messenger are the Simple Icons CDN files (byte-identical to
// the originals in public/brand/connectors/); Gmail is the multi-color
// 2020 icon on Wikimedia Commons. All four return 200 image/svg+xml
// without login. Same rendered size/position — only the source changed.
const DNA_OS_ICON_URL =
  "https://raw.githubusercontent.com/t23598788-oss/DNAOS/main/public/landing-preview/assets/brand/dna-os/v1/dna-os-mark-color.svg";
const LINE_ICON_URL = "https://cdn.simpleicons.org/line/00B900";
const MESSENGER_ICON_URL = "https://cdn.simpleicons.org/messenger/00B2FF";
const GMAIL_ICON_URL =
  "https://upload.wikimedia.org/wikipedia/commons/7/7e/Gmail_icon_%282020%29.svg";

const CHANNEL_ICON: Record<InboxChannelId, ElementType> = {
  line: MessageCircle,
  facebook: Users,
  x: AtSign,
  email: Mail,
  system: Inbox,
  other: Inbox,
};

const CHANNEL_LABEL: Record<InboxChannelId, string> = {
  line: "LINE",
  facebook: "Facebook",
  x: "X",
  email: "Email",
  system: "DNA OS",
  other: "อื่น ๆ",
};

export function InboxSidebar({
  status,
  threads,
  seen,
  activeId,
  onSelect,
  onAvatarError,
  onClose,
  extra,
  systemAction,
  onOpenGmail,
  gmailLoading,
}: {
  status: "loading" | "unauthorized" | "error" | "ready";
  threads: InboxThread[];
  seen: InboxSeenMap;
  activeId: string | null;
  onSelect: (thread: InboxThread) => void;
  onAvatarError?: (thread: InboxThread) => void;
  onClose: () => void;
  /** เนื้อหาเพิ่มเติมจากหน้าเดิม (เช่น รายชื่อลูกค้าของ /admin/relationships) */
  extra?: ReactNode;
  /** ตัวเริ่มกระบวนการจริง — แสดงเฉพาะเมื่อเปิดช่องทาง DNA OS */
  systemAction?: ReactNode;
  onOpenGmail?: () => void;
  gmailLoading?: boolean;
}) {
  const [filter, setFilter] = useState<InboxChannelId | "all">("all");
  const [query, setQuery] = useState("");
  const router = useRouter();
  const [filterOpen, setFilterOpen] = useState(false);

  const channelUnread = useMemo(() => {
    const acc = { line: 0, other: 0, email: 0, system: 0 };
    for (const t of threads) {
      const u = unreadCount(t, seen);
      if (t.channel === "line") acc.line += u;
      else if (t.channel === "email") acc.email += u;
      else if (t.channel === "system") acc.system += u;
      else acc.other += u;
    }
    return acc;
  }, [threads, seen]);
  const channelRail = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = channelRail.current;
    if (!rail) return;

    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) > Math.abs(e.deltaX)
          && rail.scrollWidth > rail.clientWidth) {
        e.preventDefault();
        rail.scrollLeft += e.deltaY;
      }
    };

    rail.addEventListener("wheel", onWheel, { passive: false });
    return () => rail.removeEventListener("wheel", onWheel);
  }, [status]);

  const scrollChannels = (direction: number) => {
    channelRail.current?.scrollBy({
      left: direction * 120,
      behavior: "smooth"
    });
  };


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
            <div className="inbox-search" style={{ flex: 1, minWidth: 0, margin: 0 }}>
              <Search aria-hidden="true" />
              <input
                type="search" disabled={status !== "ready"}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหาชื่อหรือข้อความ"
                aria-label="ค้นหาบทสนทนา"
              />
            </div>
        <button type="button" className="sb-close" onClick={onClose} aria-label="พับกล่องข้อความ" data-tooltip="ปิดกล่องข้อความ" data-tooltip-pos="bottom">
          <X />
        </button>
      </div>

      <div className="sb-body">
        {status === "loading" && <p className="note">กำลังโหลดบทสนทนา...</p>}

        {status === "unauthorized" && (
          <p className="note">ข้อความจากบัญชีที่เชื่อมต่อจะแสดงที่นี่</p>
        )}

        {status === "error" && (
          <p className="note">โหลดบทสนทนาไม่สำเร็จ — ลองอีกครั้งภายหลัง</p>
        )}

        {(status === "ready" || status === "error") && (
          <>



<div style={{ display: "flex", alignItems: "center", gap: 6 }}>

  <button
    type="button"
    aria-label="เลื่อนไปทางซ้าย"
    title="เลื่อนไปทางซ้าย"
    onClick={() => scrollChannels(-1)}
    style={{
      flexShrink: 0,
      width: 24,
      height: 40,
      display: "grid",
      placeItems: "center",
      border: 0,
      padding: 0,
      background: "transparent",
      cursor: "pointer"
    }}
  >
    <ChevronLeft size={16} />
  </button>
<div style={{ flex: 1, minWidth: 0, overflow: "hidden" }}>
    <div
              ref={channelRail} className="channel-chips"
              role="group"
              aria-label="ช่องทางข้อความ"
              style={{
                display: "flex",
                flexWrap: "nowrap",
                overflowX: "auto",
                gap: 4
              }}
            >
              <button
                type="button"
                aria-label="DNA OS"
                title="DNA OS"
                onClick={() => setFilter("system")}
                aria-pressed={filter === "system"}
                style={{
                  flexShrink: 0,
                  width: 40,
                  height: 40,
                  border: 0,
                  padding: 6,
                  background: "transparent",
                  position: "relative"
                }}
              >
                <img
                  src={DNA_OS_ICON_URL}
                  alt="DNA OS"
                  style={{
                    width: 26,
                    height: 26,
                    objectFit: "contain"
                  }}
                />
                {channelUnread.system > 0 && (
                  <span style={{ position: "absolute", top: -4, right: -4, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 8, background: "#c93232", color: "#fff", fontSize: 9, lineHeight: "16px", textAlign: "center" }}>
                    {channelUnread.system > 99 ? "99+" : channelUnread.system}
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-label="LINE"
                title="LINE"
                onClick={() => setFilter("line")}
                aria-pressed={filter === "line"}
                style={{
                  flexShrink: 0,
                  width: 40,
                  height: 40,
                  border: 0,
                  padding: 6,
                  background: "transparent",
                  position: "relative"
                }}
              >
                <img
                  src={LINE_ICON_URL}
                  alt="LINE"
                  style={{
                    width: 26,
                    height: 26,
                    objectFit: "contain"
                  }}
                />
                {channelUnread.line > 0 && (
                  <span style={{ position: "absolute", top: -4, right: -4, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 8, background: "#c93232", color: "#fff", fontSize: 9, lineHeight: "16px", textAlign: "center" }}>
                    {channelUnread.line > 99 ? "99+" : channelUnread.line}
                  </span>
                )}
              </button>
              <button
                type="button"
                aria-label="Messenger"
                title="Messenger"
                disabled

                style={{
                  flexShrink: 0,
                  width: 40,
                  height: 40,
                  border: 0,
                  padding: 6,
                  background: "transparent"
                }}
              >
                <img
                  src={MESSENGER_ICON_URL}
                  alt="Messenger"
                  style={{
                    width: 26,
                    height: 26,
                    objectFit: "contain"
                  }}
                />
              </button>

              <button
                type="button"
                aria-label="Gmail"
                title="Gmail"
                onClick={() => { setFilter("email"); onOpenGmail?.(); }}
                aria-pressed={filter === "email"}
                style={{
                  flexShrink: 0,
                  width: 40,
                  height: 40,
                  border: 0,
                  padding: 6,
                  background: "transparent",
                  position: "relative"
                }}
              >
                <img
                  src={GMAIL_ICON_URL}
                  alt="Gmail"
                  style={{
                    width: 26,
                    height: 26,
                    objectFit: "contain"
                  }}
                />
                {channelUnread.email > 0 && (
                  <span style={{ position: "absolute", top: -4, right: -4, minWidth: 16, height: 16, padding: "0 4px", borderRadius: 8, background: "#c93232", color: "#fff", fontSize: 9, lineHeight: "16px", textAlign: "center" }}>
                    {channelUnread.email > 99 ? "99+" : channelUnread.email}
                  </span>
                )}
              </button>







            </div>
  </div>
  <button
    type="button"
    aria-label="เลื่อนไปทางขวา"
    title="เลื่อนไปทางขวา"
    onClick={() => scrollChannels(1)}
    style={{
      flexShrink: 0,
      width: 24,
      height: 40,
      display: "grid",
      placeItems: "center",
      border: 0,
      padding: 0,
      background: "transparent",
      cursor: "pointer"
    }}
  >
    <ChevronRight size={16} />
  </button>

  <button
    type="button"
    aria-label="กรองข้อความ"
    title="กรองข้อความ"
    aria-expanded={filterOpen}
    onClick={() => setFilterOpen(v => !v)}
    style={{
      flexShrink: 0,
      width: 40,
      height: 40,
      display: "grid",
      placeItems: "center",
      border: 0,
      borderLeft: "1px solid #ddd",
      background: "transparent",
      cursor: "pointer"
    }}
  >
    <Filter size={20} />
  </button>
</div>

{filterOpen && (
  <div style={{
    display: "flex",
    flexDirection: "column",
    gap: 4,
    padding: "10px 0",
    borderBottom: "1px solid #e4e4e4"
  }}>
    <button
      type="button"
      onClick={() => {
        setFilterOpen(false);
        onClose();
        router.push("/workspace/plugins");
      }}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        width: "100%",
        padding: "12px 8px",
        border: 0,
        background: "transparent",
        color: "inherit",
        textAlign: "left",
        cursor: "pointer"
      }}
    >
      <PlusCircle size={21} />
      <span style={{ flex: 1 }}>
        เพิ่มการเชื่อมต่อ
      </span>
      <ChevronRight size={16} />
    </button>

    {[
      { Icon: SlidersHorizontal, label: "กำหนดแหล่งข้อความ" },
      { Icon: Bell, label: "การแจ้งเตือน" },
      { Icon: Archive, label: "ข้อความเก็บถาวร" }
    ].map(({ Icon, label }) => (
      <button
        key={label}
        type="button"
        disabled
        title="ยังไม่เชื่อมการตั้งค่าจริง"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          width: "100%",
          padding: "12px 8px",
          border: 0,
          background: "transparent",
          color: "inherit",
          textAlign: "left"
        }}
      >
        <Icon size={20} />
        <span style={{ flex: 1 }}>{label}</span>
        <ChevronRight size={16} />
      </button>
    ))}
  </div>
)}

            {filter === "system" && systemAction}

            {visible.length === 0 ? (
              <p className="note inbox-empty">
                {filter === "system"
                  ? "ยังไม่มีบทสนทนาจากการทำงานของระบบ — เริ่มกระบวนการด้านบน"
                  : threads.length === 0
                    ? "ยังไม่มีข้อความ"
                    : filter === "email" && gmailLoading
                      ? "กำลังอ่าน Gmail"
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
        style={unread > 0 ? {
          background: "#F0F1F3",
          fontWeight: 600
        } : undefined}
                        aria-current={activeId === t.id}
                        onClick={() => onSelect(t)}
                      >
                        <span className="thread-avatar" aria-hidden="true">
                          {t.avatarUrl ? (
                            <img
                              key={t.avatarUrl}
                              src={t.avatarUrl}
                              onError={() => onAvatarError?.(t)}
                              alt=""
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              style={{
                                width: "100%",
                                height: "100%",
                                borderRadius: "50%",
                                objectFit: "cover"
                              }}
                            />
                          ) : t.contactName.slice(0, 1)}
                          <span className="thread-src" title={CHANNEL_LABEL[t.channel]}>
                            <Icon />
                          </span>
                        </span>
                        <span className="thread-main">
                          <span className="thread-top">
                            <span className="thread-name"
        style={unread > 0 ? {
          color: "#111111",
          fontWeight: 700
        } : undefined}>{t.contactName}</span>
                            <span className="thread-time" hidden>{formatInboxTime(t.lastAt)}</span>
                          </span>
                          <span className="thread-subject" hidden>{t.subject}</span>
                          <span className="thread-bottom">
                            {t.channel === "line" && (
                              <span
                                className={`contact-state contact-state--${(t.contactStatus ?? "UNKNOWN").toLowerCase()}`}
                                title={t.externalAccountId
                                  ? `OA: ${t.externalAccountLabel || t.externalAccountId}`
                                  : undefined}
                              >
                                {contactStatusLabel(t.contactStatus)}
                              </span>
                            )}
                            <span className="thread-preview"
        style={unread > 0 ? {
          color: "#202020",
          fontWeight: 600
        } : undefined}>{t.preview}</span>
                            {unread > 0 && (
                              <span className="thread-unread" style={{ background: "#dc2626", color: "#fff" }} aria-label={`ยังไม่ได้อ่าน ${unread} รายการ`}>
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


          </>
        )}
      </div>

      {extra && status === "ready" && <div className="sb-extra">{extra}</div>}
    </aside>
  );
}
