"use client";
import LineOAForm from "./LineOAForm";
import AiConnectionForm from "./AiConnectionForm";
import { KodchatForm } from "./KodchatForm";
import { PlatformConnectionForm } from "./PlatformConnectionForm";
import { GmailConnectionForm } from "./GmailConnectionForm";
import { Search, Settings } from "lucide-react";
import { CheckMapCoordinates, ErpReadCheck } from "./ConnectionActions";
import { PLATFORM_CONNECTION_USE, WORK_GUIDES, type ConnectionGuide } from "./connectionGuides";

/**
 * PluginsScreen — หน้าจอ "ปลั๊กอิน" ของ workspace (ไดเรกทอรี + สิทธิ์เครื่องมือ)
 *
 * เรนเดอร์เฉพาะข้อมูลที่ page.tsx ส่งมา: แค็ตตาล็อกจาก plugins/capabilities.ts
 * และสถานะการเชื่อมต่อจริงจาก public.connectors (ผ่าน core/connector-loader) —
 * component นี้ไม่เรียก API เอง ไม่มีที่เก็บสถานะคู่ขนาน และไม่ได้รับ credential ใด ๆ
 *
 * canEdit = มี session จริง (จึงอ่านสถานะการเชื่อมต่อได้) · canManage = ADMIN_TIER
 * เท่านั้นที่เปลี่ยนนโยบายเครื่องมือส่วนกลางได้ (ปุ่มถูกปิด ไม่ใช่ซ่อนผู้ใช้)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ToolPermission } from "@/core/plugins/toolPermissionPolicy";
import { ToolCloseButton } from "../ToolPanel";
import { TooltipLayer } from "../Tooltip";

export interface AccountAiStatus {
  state: "sign_in_required" | "unavailable" | "no_evidence" | "requested" | "completed" | "failed" | "denied";
  checkedAt?: string;
}

const AI_STATUS_LABEL: Record<AccountAiStatus["state"], string> = {
  sign_in_required: "เข้าสู่ระบบเพื่อดูสถานะของบัญชี",
  unavailable: "อ่านบันทึกการประมวลผลไม่ได้",
  no_evidence: "ไม่พบบันทึกล่าสุดของบัญชีนี้",
  requested: "รับคำขอประมวลผลแล้ว",
  completed: "ได้รับคำตอบจาก AI ครั้งล่าสุด",
  failed: "ประมวลผลไม่สำเร็จ",
  denied: "ระบบปฏิเสธคำขอ",
};

const AI_STATUS_DOT: Record<AccountAiStatus["state"], string> = {
  sign_in_required: "#c9c3b8",
  unavailable: "#c9c3b8",
  no_evidence: "#c9c3b8",
  requested: "#f59e0b",
  completed: "#22c55e",
  failed: "#ef4444",
  denied: "#ef4444",
};

export interface PluginCard {
  id: string;
  name: string;
  family: string;
  familyLabel: string;
  handler: "url_scheme" | "mcp" | "api" | "supabase" | "driver";
  endpoint: string | null;
  registryStatus: "connected" | "auth_required" | "offline" | "disabled";
  connectionStatusUnavailable?: boolean;
  registered?: boolean;
  identityVerified?: boolean;
  lineWebhookReceived?: boolean;
  connector: {
    status: "disconnected" | "connecting" | "connected" | "error";
    enabled: boolean;
    authType: string;
    lastError: string | null;
  } | null;
}

interface ToolPermissionRow {
  tool: string;
  family: string;
  read_only: boolean;
  primary_server: string;
  fallback_server: string | null;
  default_permission: ToolPermission;
  permission: ToolPermission;
  source: "stored" | "default";
  updated_by: string | null;
  updated_at: string | null;
}

const HANDLER_LABEL: Record<PluginCard["handler"], string> = {
  mcp: "ตัวเชื่อมต่อ (MCP)",
  driver: "driver",
  api: "API",
  supabase: "ฐานข้อมูล",
  url_scheme: "URL Scheme",
};

const FAMILY_LABEL: Record<string, string> = {
  communication: "คอมมูนิตี้",
  documents: "เอกสาร",
  storage: "พื้นที่จัดเก็บ",
  database: "ฐานข้อมูล",
  maps: "แผนที่และพิกัด",
  ai: "AI",
  development: "การพัฒนา",
  automation: "ระบบอัตโนมัติ",
  business: "ธุรกิจ",
  social: "โซเชียล",
};

const PERMISSION_OPTIONS: { value: ToolPermission; label: string; hint: string }[] = [
  { value: "always_allow", label: "อนุญาตเสมอ", hint: "เรียกใช้ได้ทันทีโดยไม่ถาม" },
  { value: "requires_approval", label: "ต้องได้รับการอนุมัติ", hint: "ต้องยืนยันก่อนทุกครั้ง" },
  { value: "blocked", label: "ถูกบล็อก", hint: "ห้ามเรียกใช้" },
];

type ConnectionState = "connected" | "partial" | "error" | "registered" | "not_connected" | "unknown";

/** สถานะที่แสดง = ของจริงจาก public.connectors ถ้ามีแถว; ไม่มีแถว = ยังไม่เชื่อมต่อ
 *  canEdit=false (โหมดตรวจ UI ที่ยังไม่ล็อกอิน) = "ไม่ทราบสถานะ" เพราะหน้านั้น
 *  ไม่ได้อ่าน connectors เลย (ห้าม anonymous อ่านข้อมูลธุรกิจผ่าน service role) */
function connectionState(plugin: PluginCard, canEdit: boolean): ConnectionState {
  if (!canEdit) return "unknown";
  if (plugin.registered && (!plugin.connector || plugin.connectionStatusUnavailable)) return "registered";
  if (plugin.connectionStatusUnavailable) return "unknown";
  if (!plugin.connector) return "not_connected";
  if (plugin.connector.status === "error") return "error";
  if (plugin.connector.status === "connected") return plugin.connector.enabled ? "connected" : "partial";
  return plugin.registered ? "registered" : "not_connected";
}

const CONNECTION_LABEL: Record<ConnectionState, string> = {
  connected: "เชื่อมต่อแล้ว",
  partial: "เชื่อมต่อแล้ว · ยังไม่เปิดใช้งาน",
  error: "การเชื่อมต่อล้มเหลว",
  registered: "บันทึกแล้ว · ยังไม่ได้ยืนยันการเชื่อมต่อ",
  not_connected: "ยังไม่ลงทะเบียน",
  unknown: "ยังยืนยันสถานะไม่ได้",
};

const CONNECTION_DOT: Record<ConnectionState, string> = {
  connected: "#22c55e",
  partial: "#f59e0b",
  error: "#ef4444",
  registered: "#f59e0b",
  not_connected: "#c9c3b8",
  unknown: "#c9c3b8",
};

export function PluginsScreen({
  plugins,
  aiStatus,
  canEdit = true,
  canManage = false,
  canManageAi = false,
  initialPluginId = null,
  preview = false,
}: {
  plugins: PluginCard[];
  aiStatus: AccountAiStatus;
  /** session exists ⇒ real connector state may be read */
  canEdit?: boolean;
  /** platform admin ⇒ tool policy may be changed (read stays open to members) */
  canManage?: boolean;
  canManageAi?: boolean;
  /** ?plugin=<id> — เปิดรายละเอียดของบริการนั้นทันที (ทางเข้าจาก Workspace) */
  initialPluginId?: string | null;
  /** presentation-only preview: keep navigation inside preview routes */
  preview?: boolean;
}) {


  return (
    <main className="connection-directory" style={{ ...SHELL, width: "100%", margin: "0 auto", padding: "24px clamp(16px, 3vw, 40px)", boxSizing: "border-box" }}>
      <TooltipLayer />
      <style>{`

        .connection-directory {
          max-width: 1080px;
        }
        .connection-directory:has(.connection-panel) {
          max-width: 1440px;
        }
        .connection-body {
          display: grid;
          gap: 24px;
          align-items: start;
        }
        .connection-body:has(.connection-panel) {
          grid-template-columns: minmax(0, 1fr) minmax(365px, 44%);
        }
        @media (max-width: 850px) {
          .connection-body:has(.connection-panel) {
            display: flex;
            flex-direction: column-reverse;
          }
          .connection-body > * {
            width: 100%;
          }
        }
        .connection-back {
          transition: background 150ms ease,
                      transform 150ms ease;
        }

        .connection-back:hover {
          background: #ededed !important;
        }

        .connection-back:active {
          transform: scale(0.94);
        }

        .connection-back:focus-visible {
          outline: 2px solid #999;
          outline-offset: 2px;
        }


        html:has(.connection-tile),
        body:has(.connection-tile) {
          background: #ffffff !important;
        }

        .connection-tile:not(:disabled):hover {
          background: #f3f3f3 !important;
        }
        .connection-panel :is(.opacity-50, .opacity-60, .opacity-70) {
          opacity: 1;
          color: var(--ink-secondary, #4a4d52);
        }
        .connection-panel .text-xs { font-size: .8125rem; }
        .ai-settings-panel {
          margin-top: 16px;
        }
        @media (min-width: 851px) {
          .ai-settings-panel {
            margin-top: 48px;
          }
        }
        .connection-tile:focus-visible {
          outline: 2px solid #999;
          outline-offset: 2px;
        }
      `}</style>
      <div style={HEADER}>
        <div style={{ minWidth: 0 }}>

          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12
          }}>
            <Link
              href={preview ? "/preview/workspace" : "/workspace"}
              className="connection-back" aria-label="กลับหน้าจอหลัก"
              title="กลับหน้าจอหลัก"
              style={{
                display: "grid",
                placeItems: "center",
                width: 36,
                height: 36,
                color: "#202020",
                borderRadius: 8
              }}
            >
              <svg width="22" height="22" viewBox="0 0 24 24"
                fill="none" stroke="currentColor"
                strokeWidth="1.7" strokeLinecap="round"
                strokeLinejoin="round">
                <path d="M19 12H5M12 5L5 12L12 19" />
              </svg>
            </Link>
            <h1 style={TITLE}>การเชื่อมต่อ</h1>
          </div>

        </div>
      </div>




      <Directory plugins={plugins} aiStatus={aiStatus} canEdit={canEdit} canManageAi={canManageAi} initialPluginId={initialPluginId} preview={preview} />
    </main>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      style={{ ...TAB, borderBottom: active ? "2px solid #202020" : "2px solid transparent", color: active ? "#202020" : "#626262" }}
    >
      {children}
    </button>
  );
}

const DIRECTORY_ORDER: Record<string, number> = { business: 0, communication: 1, maps: 2, ai: 3, storage: 5 };

function directoryFamily(plugin: PluginCard): string {
  return plugin.family === "social" ? "communication" : plugin.family;
}

const CONNECTION_GUIDE_URL = "https://dnaos.dev/developers/integrations";
const AI_SETTINGS_ID = "ai-settings";
const AI_SETTINGS_TITLE = "สถานะการประมวลผล AI";
const LEGACY_AI_CARDS = new Set(["claude", "gemini"]);

const HIDDEN_DIRECTORY_PLUGINS = new Set(["gcal", "pdf", "gdrive", "onedrive", "dropbox", "messenger"]);

function Directory({ plugins, aiStatus, canEdit, canManageAi, initialPluginId, preview = false }: {
  plugins: PluginCard[];
  aiStatus: AccountAiStatus;
  canEdit: boolean;
  canManageAi: boolean;
  initialPluginId?: string | null;
  preview?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [connectorsOnly, setConnectorsOnly] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialPluginId && LEGACY_AI_CARDS.has(initialPluginId) ? AI_SETTINGS_ID : initialPluginId ?? null,
  );
  const directory = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedId) return;
    const panel = directory.current?.querySelector(".connection-panel");
    if (!panel) return;
    const top = panel.getBoundingClientRect().top;
    if (top < 0 || top >= window.innerHeight) panel.scrollIntoView({ block: "start" });
  }, [selectedId]);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plugins.filter((p) => {
      if (["database", "cloud", "development", "automation"].includes(p.family)) return false;
      if (HIDDEN_DIRECTORY_PLUGINS.has(p.id) || LEGACY_AI_CARDS.has(p.id)) return false;
      if (connectorsOnly && p.handler === "url_scheme") return false;
      if (!q) return true;
      return displayName(p).toLowerCase().includes(q) || p.id.includes(q) || [p.familyLabel, FAMILY_LABEL[p.family], FAMILY_LABEL[directoryFamily(p)]]
        .some((label) => label?.toLowerCase().includes(q));
    });
  }, [plugins, query, connectorsOnly]);

  // โหมดตรวจ UI ไม่มีข้อมูลการเชื่อมต่อ => ไม่แบ่ง "ของคุณ"/"อื่น ๆ" (ไม่เดา)
  const mine = visible.filter((p) => CONFIGURABLE_PLATFORMS.has(p.id) && canEdit && p.registered);
  const connectedIds = new Set(mine.map((p) => p.id));
  const categories = new Map<string, PluginCard[]>();
  for (const plugin of visible) {
    if (connectedIds.has(plugin.id)) continue;
    const family = directoryFamily(plugin);
    const items = categories.get(family) ?? [];
    items.push(plugin);
    categories.set(family, items);
  }
  const orderedFamilies = [...categories.keys()].sort(
    (left, right) => (DIRECTORY_ORDER[left] ?? 4) - (DIRECTORY_ORDER[right] ?? 4),
  );
  const selected = plugins.find((p) =>
    p.id === selectedId && !HIDDEN_DIRECTORY_PLUGINS.has(p.id) && !LEGACY_AI_CARDS.has(p.id),
  ) ?? null;
  const guide = selectedId ? WORK_GUIDES[selectedId] : undefined;
  const keyword = query.trim().toLowerCase();
  const showAiSettings = [AI_SETTINGS_TITLE, "AI", "LLM", "โทเค็น"]
    .some((label) => label.toLowerCase().includes(keyword));
  const openClawGuide = WORK_GUIDES.openclaw;
  const showOpenClaw = `${openClawGuide.title} ${openClawGuide.status} ${openClawGuide.summary}`.toLowerCase().includes(keyword);

  return (
    <div className="connection-body" ref={directory}>
      <div style={{ minWidth: 0 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
          <div style={{ position: "relative", flex: "1 1 200px", minWidth: 160 }}>
            <Search size={17} aria-hidden="true" style={{
              position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
              color: "#4a4d52", pointerEvents: "none",
            }} />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหาบริการ"
              aria-label="ค้นหาบริการ"
              style={SEARCH}
            />
          </div>
          {canEdit && (
            <button
              type="button"
              aria-pressed={connectorsOnly}
              onClick={() => setConnectorsOnly((current) => !current)}
              style={{ ...PILL, background: connectorsOnly ? "#202020" : "#fff", color: connectorsOnly ? "#fff" : "#4d4d4d" }}
            >
              ตัวเชื่อมต่อ
            </button>
          )}
        </div>

        {mine.length > 0 && (
          <Section title="การเชื่อมต่อของคุณ" count={mine.length}>
            {mine.map((p) => (
              <PluginTile key={p.id} plugin={p} canEdit={canEdit} selected={p.id === selectedId} onSelect={() => setSelectedId(p.id === selectedId ? null : p.id)} />
            ))}
          </Section>
        )}


        <Section title="การประมวลผลและช่องทางส่งคำสั่ง API" count={Number(showAiSettings) + Number(showOpenClaw) + 3}>
          {showAiSettings && (
            <ProcessingCard
              iconId={AI_SETTINGS_ID}
              logoSrc="/connections-assets/landing-preview/assets/brand/dna-os/v1/dna-os-horizontal-color-dark-text.png"
              label="การประมวลผล API LLM"
              href="https://dnaos.dev/developers/integrations"
              onClick={() => setSelectedId(selectedId === AI_SETTINGS_ID ? null : AI_SETTINGS_ID)}
              selected={selectedId === AI_SETTINGS_ID}
            />
          )}
          {showOpenClaw && (
            <ProcessingCard
              iconId="openclaw"
              name={openClawGuide.title}
              label="ช่องทางส่งคำสั่ง"
              href="https://dnaos.dev/developers/integrations/openclaw"
              onClick={() => setSelectedId(selectedId === "openclaw" ? null : "openclaw")}
              selected={selectedId === "openclaw"}
            />
          )}
          <ProcessingCard
            iconId="open-meteo"
            name="Open-Meteo"
            label="การประมวลผล API"
            href="https://open-meteo.com"
          />
          <ProcessingCard
            iconId="bangchak"
            label="การประมวลผล API"
            href="https://www.bangchak.co.th"
          />
          <ProcessingCard
            iconId="open-dbd"
            label="การประมวลผล API"
            href="https://openapi.dbd.go.th"
            dark
          />
        </Section>

        {visible.length === 0 && !showOpenClaw && !showAiSettings && (
          <p style={{ color: "#626262", fontSize: 13 }}>
            ไม่พบบริการที่ตรงกับเงื่อนไข
          </p>
        )}

        {orderedFamilies.map((family) => {
            const items = categories.get(family) ?? [];
            return (
              <Section
                key={family}
                title={FAMILY_LABEL[family] ?? items[0]?.familyLabel ?? family}
                count={items.length}
              >
                {items.map(p => (
                  <PluginTile
                    key={p.id}
                    plugin={p}
                    canEdit={canEdit}
                    selected={p.id === selectedId}
                    onSelect={() =>
                      setSelectedId(p.id === selectedId ? null : p.id)
                    }
                  />
                ))}
              </Section>
            );
          })}

      </div>

      {selectedId === AI_SETTINGS_ID ? (
        <AiSettingsPanel aiStatus={aiStatus} canManageAi={canManageAi} onClose={() => setSelectedId(null)} />
      ) : selectedId && guide ? (
        <GuidePanel iconId={selectedId} canEdit={canEdit} guide={guide} onClose={() => setSelectedId(null)} />
      ) : selected && (
        <PluginFacts key={selected.id} plugin={selected} canEdit={canEdit} preview={preview} onNavigate={setSelectedId} onClose={() => setSelectedId(null)} />
      )}
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>{title}</h2>
        <span style={{ fontSize: 13, color: "#4a4d52" }}>{count}</span>
      </div>
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 176px), 1fr))",
        gap: 10,
      }}>
        {children}
      </div>
    </section>
  );
}

const CONFIGURABLE_PLATFORMS = new Set(["line", "kodchat", "facebook", "tiktok", "gmail"]);

function displayName(plugin: PluginCard): string {
  if (plugin.id === "line") return "LINE Official Account";
  if (plugin.id === "facebook") return "Facebook Page";
  return WORK_GUIDES[plugin.id]?.title ?? plugin.name;
}

function connectionPresentation(plugin: PluginCard, canEdit: boolean) {
  const state = connectionState(plugin, canEdit);
  if (!canEdit || plugin.id !== "line" || !plugin.registered) {
    return { status: CONNECTION_LABEL[state], dot: CONNECTION_DOT[state] };
  }
  if (plugin.connectionStatusUnavailable) {
    return { status: "บันทึกการตั้งค่าแล้ว · อ่านสถานะ webhook ไม่ได้", dot: CONNECTION_DOT.unknown };
  }
  if (!plugin.lineWebhookReceived) {
    return { status: "บันทึกการตั้งค่าแล้ว · ไม่พบบันทึก webhook", dot: CONNECTION_DOT.registered };
  }
  return { status: CONNECTION_LABEL.connected, dot: CONNECTION_DOT.connected };
}

function PluginTile({ plugin, canEdit, selected, onSelect }: { plugin: PluginCard; canEdit: boolean; selected: boolean; onSelect: () => void }) {
  const { status, dot } = connectionPresentation(plugin, canEdit);
  const configurable = CONFIGURABLE_PLATFORMS.has(plugin.id);
  const guide = WORK_GUIDES[plugin.id];
  return (
    <ConnectionTile
      iconId={plugin.id}
      name={displayName(plugin)}
      status={guide?.status ?? (configurable ? status : "ยังไม่เปิดใช้งาน")}
      action={guide ? "ดูวิธีเชื่อมต่อ" : configurable ? "ตั้งค่า" : undefined}
      dot={configurable ? dot : undefined}
      selected={selected}
      onSelect={onSelect}
    />
  );
}

function ConnectionTile({ iconId, name, status, action, dot, selected, onSelect, docHref, hideSettings, minimal }: {
  iconId: string; name: string; status?: string; action?: string; dot?: string; selected: boolean; onSelect: () => void;
  docHref?: string; hideSettings?: boolean; minimal?: boolean;
}) {
  const tileBody = (
    <>
      <span style={{ display: "grid", gap: 3, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 6, minWidth: 0 }}>
          <BrandIcon id={iconId} />
          <span style={{ fontSize: 15, fontWeight: 700, lineHeight: 1.35, overflowWrap: "anywhere" }}>{name}</span>
        </span>
        {!minimal && status && (
          <span style={{ display: "flex", gap: 5, alignItems: "baseline", fontSize: 13, lineHeight: 1.4, color: "#40444b" }}>
            {dot && <span aria-hidden="true" style={{ width: 6, height: 6, flexShrink: 0, borderRadius: 999, background: dot }} />}
            {status}
          </span>
        )}
      </span>
      {hideSettings || minimal ? null : <Settings size={17} strokeWidth={1.7} aria-hidden="true" />}
    </>
  );
  const style = {
    display: "grid" as const,
    gridTemplateColumns: "minmax(0, 1fr) auto",
    alignItems: "center" as const,
    gap: 8,
    minHeight: 74,
    padding: "8px 12px",
    borderRadius: 10,
    border: `1px solid ${selected ? "#aaa59c" : "#e5e3de"}`,
    background: selected ? "#f2f1ee" : "#fff",
    color: action ? "#1c1d1f" : "#4a4d52",
    textAlign: "left" as const,
    font: "inherit",
    cursor: docHref || action ? "pointer" : "default",
    textDecoration: "none",
  };
  if (docHref) {
    return (
      <a
        className="connection-tile"
        href={docHref}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={status ? `${name} · ${status}` : name}
        style={style}
      >
        {tileBody}
      </a>
    );
  }
  return (
    <button
      type="button"
      className="connection-tile"
      onClick={onSelect}
      disabled={!action}
      aria-pressed={action ? selected : undefined}
      aria-label={status ? `${action ? action + " " : ""}${name} · ${status}` : `${action ? action + " " : ""}${name}`}
      style={style}
    >
      {tileBody}
    </button>
  );
}

function ProcessingCard({ iconId, logoSrc, name, label, href, onClick, selected, dark }: {
  iconId: string; logoSrc?: string; name?: string; label?: string; href?: string; onClick?: () => void; selected?: boolean; dark?: boolean;
}) {
  const body = (
    <>
      <span
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          width: "100%",
          height: 64,
        }}
      >
        <span
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: 44,
          }}
        >
          <span
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: dark ? "3px 6px" : 0,
              borderRadius: dark ? 6 : 0,
              background: dark ? "#263238" : "transparent",
              maxWidth: "100%",
            }}
          >
            <img
              src={logoSrc ?? CONNECTOR_ICON[iconId] ?? ICON_FALLBACK}
              alt=""
              aria-hidden="true"
              style={{
                maxHeight: 36,
                maxWidth: "100%",
                width: "auto",
                height: "auto",
                objectFit: "contain",
                display: "block",
              }}
            />
          </span>
        </span>
        {name && (
          <span style={{ fontSize: 11.5, fontWeight: 600, lineHeight: 1.2, color: "#1c1d1f", textAlign: "center", maxWidth: "100%" }}>
            {name}
          </span>
        )}
      </span>
      {label && (
        <span style={{ fontSize: 12, fontWeight: 400, lineHeight: 1.35, color: "#40444b", textAlign: "center", minHeight: "1.35em" }}>
          {label}
        </span>
      )}
    </>
  );
  const style: React.CSSProperties = {
    display: "inline-flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 4,
    width: "100%",
    boxSizing: "border-box",
    padding: 4,
    border: "none",
    background: "transparent",
    color: "#1c1d1f",
    textAlign: "center",
    font: "inherit",
    cursor: href || onClick ? "pointer" : "default",
    textDecoration: "none",
  };
  const ariaLabel = [name, label].filter(Boolean).join(" · ");
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel}
        style={style}
      >
        {body}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={ariaLabel}
      style={style}
    >
      {body}
    </button>
  );
}

function AiSettingsPanel({ aiStatus, canManageAi, onClose }: {
  aiStatus: AccountAiStatus; canManageAi: boolean; onClose: () => void;
}) {
  const checkedAt = aiStatus.checkedAt && new Date(aiStatus.checkedAt);
  return (
    <aside className="connection-panel ai-settings-panel" style={FACTS} aria-label={AI_SETTINGS_TITLE}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <BrandIcon id={AI_SETTINGS_ID} />
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>{AI_SETTINGS_TITLE}</h2>
        <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
      </div>
      <p>DNA OS เลือกโมเดลและใช้ปลายทางที่กำหนดไว้ในระบบโดยอัตโนมัติ</p>
      <a href={`${CONNECTION_GUIDE_URL}#category-external-services`} className="text-sm text-blue-800 underline">
        ดูคู่มือ API ของผู้ให้บริการ
      </a>
      <p>ผลการเรียก AI ล่าสุด · {AI_STATUS_LABEL[aiStatus.state]}</p>
      {checkedAt && (
        <p>
          บันทึกเมื่อ{" "}
          <time dateTime={aiStatus.checkedAt}>
            {new Intl.DateTimeFormat("th-TH", { dateStyle: "medium", timeStyle: "medium", timeZone: "Asia/Bangkok" }).format(checkedAt)}
          </time>
        </p>
      )}
      {canManageAi && <AiConnectionForm />}
    </aside>
  );
}

function GuidePanel({ iconId, guide, canEdit, onClose }: { iconId: string; guide: ConnectionGuide; canEdit: boolean; onClose: () => void }) {
  return (
    <aside className="connection-panel" style={FACTS} aria-label={`วิธีเชื่อมต่อ ${guide.title}`}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <BrandIcon id={iconId} />
        <h2 style={{ fontSize: 18, fontWeight: 700 }}>{guide.title}</h2>
        <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
      </div>

      <div style={{ display: "grid", gap: 8, margin: "12px 0" }}>
      {guide.links.map(({ label, href }) => (
        <a key={href} href={href} style={{ textDecoration: "underline", color: "#17446a" }}>{label}</a>
      ))}
      </div>
      <p>{guide.summary}</p>
      <dl style={{ display: "grid", gap: 10, margin: "8px 0" }}>
        {guide.steps.map(({ title, text, links }) => (
          <div key={title}>
            <dt style={{ fontWeight: 700 }}>{title}</dt>
            <dd style={{ margin: 0, color: "#40444b" }}>{text}</dd>
            {links && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, margin: "8px 0 16px" }}>
                {links.map(({ label, href }) => (
                  <a key={href} href={href}
                    style={{ color: "#17446a", textDecoration: "underline" }}>
                    {label}
                  </a>
                ))}
              </div>
            )}
          </div>
        ))}
      </dl>
      {guide.action === "erp" && (canEdit
        ? <ErpReadCheck />
        : <Link href="/login?next=%2Fworkspace%2Fplugins%3Fplugin%3Ddna-os" style={PRIMARY_LINK}>
            เข้าสู่ระบบเพื่อทดสอบ ERP
          </Link>)}
      {guide.action === "map" && <CheckMapCoordinates />}

    </aside>
  );
}

function PlatformConnectionUse({ id, onNavigate }: { id: string; onNavigate: (id: string) => void }) {
  const installation = PLATFORM_CONNECTION_USE[id];
  return (
    <div style={{ marginBottom: 16, padding: 12, background: "#eeece7", borderRadius: 8 }}>
      <h2 style={{ fontWeight: 700 }}>ติดตั้งและทดสอบการเชื่อมต่อ</h2>
      <ol style={{ listStyle: "decimal", paddingLeft: "1.25em", margin: "8px 0", display: "grid", gap: 8 }}>
        {installation.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <h3 style={{ fontWeight: 700, marginTop: 12 }}>การทำงานร่วมกับระบบ DNA OS</h3>
      <p style={{ margin: "8px 0 0", whiteSpace: "pre-line", lineHeight: 1.8, fontSize: 13 }}>{installation.erp}</p>
      <button
        type="button"
        onClick={() => onNavigate("dna-os")}
        style={{
          color: "#17446a",
          textDecoration: "underline",
          background: "transparent",
          border: 0,
          padding: 0,
          marginTop: 8,
          font: "inherit",
          cursor: "pointer"
        }}
      >
        ดูวิธีที่ระบบภายนอกส่งคำสั่งเข้า DNA OS
      </button>
    </div>
  );
}

function isLineConfigLoaded(plugin: PluginCard, canEdit: boolean): boolean {
  if (!canEdit) return false;
  // รายละเอียดจอแสดงของ LINE จะใช้ค่าจาก API อ่านการตั้งค้าของบัญชีปัจจุบัน
  // (ดูใน LineOAForm) แทนการแสดงค่าว่างๆ — เมื่อสามารถแก้ไขได้
  return plugin.id === "line";
}

function PluginFacts({ plugin, canEdit, onClose, onNavigate, preview = false }: { plugin: PluginCard; canEdit: boolean; onClose: () => void; onNavigate: (id: string) => void; preview?: boolean }) {
  const router = useRouter();
  const state = connectionState(plugin, canEdit);
  return (
    <aside className="connection-panel" style={FACTS} aria-label={`รายละเอียด ${displayName(plugin)}`}>
      {canEdit && plugin.id !== "gmail" && CONFIGURABLE_PLATFORMS.has(plugin.id) && (
        <></>
      )}
      {!canEdit ? (
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <BrandIcon id={plugin.id} />
            <h2>{displayName(plugin)}</h2>
            <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
          </div>
          {Object.hasOwn(PLATFORM_CONNECTION_USE, plugin.id) && (
            <PlatformConnectionUse id={plugin.id} onNavigate={onNavigate} />
          )}
          {CONFIGURABLE_PLATFORMS.has(plugin.id) ? (
            <Link href={`/login?next=${encodeURIComponent(`/workspace/plugins?plugin=${plugin.id}`)}`} style={PRIMARY_LINK}>
              เข้าสู่ระบบเพื่อเชื่อมต่อ
            </Link>
          ) : null}
        </div>
      ) : plugin.id === "kodchat" ? (
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <BrandIcon id={plugin.id} />
            <strong>Kob Chat</strong>
            <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
          </div>
          <PlatformConnectionUse id={plugin.id} onNavigate={onNavigate} />
          <KodchatForm />
        </div>
      ) : plugin.id === "gmail" ? (
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <BrandIcon id={plugin.id} />
            <strong>{displayName(plugin)}</strong>
            <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
          </div>
          <GmailConnectionForm />
        </div>
      ) : plugin.id === "facebook" || plugin.id === "tiktok" ? (
        <div style={{ padding: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
            <BrandIcon id={plugin.id} />
            <strong>{displayName(plugin)}</strong>
            <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
          </div>
          <PlatformConnectionUse id={plugin.id} onNavigate={onNavigate} />
          <PlatformConnectionForm provider={plugin.id === "tiktok" ? "tiktok" : "facebook"} />
        </div>
      ) : plugin.id === "line" ? (
        <div style={{ padding: 16 }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: 20
          }}>
            <BrandIcon id={plugin.id} />
            <strong>LINE Official Account</strong>
            <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
          </div>
          <p className="mb-4 text-sm">{connectionPresentation(plugin, canEdit).status}</p>
          <PlatformConnectionUse id={plugin.id} onNavigate={onNavigate} />
          <LineOAForm
            webhookUrl="https://xeytcavxejhyzxwevgto.supabase.co/functions/v1/line-webhook-v2"
            onSave={async (values) => {
              const response = await fetch("/api/account/line", {
                method: "POST",
                headers: {
                  "Content-Type": "application/json"
                },
                body: JSON.stringify(values)
              });

              const result = await response.json();

              if (!response.ok || result.ok !== true) {
                throw new Error(result.error || "SAVE_FAILED");
              }
              router.refresh();
            }}
          />
        </div>
      ) : (
        <>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <BrandIcon id={plugin.id} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, color: "#626262" }}>รายละเอียดการเชื่อมต่อ</div>
            <h2 style={{ margin: "2px 0 0", fontSize: 15 }}>{plugin.name}</h2>
          </div>
        </div>
        <ToolCloseButton label="ปิดรายละเอียด" onClose={onClose} />
      </div>

      <dl style={DL}>
        <Fact term="ประเภท" value={HANDLER_LABEL[plugin.handler]} />
        <Fact term="หมวด" value={plugin.familyLabel} />
        <Fact term="ปลายทาง" value={plugin.endpoint ?? "—"} mono />
        <Fact term="ช่องทางยืนยันตัวตน" value={plugin.connector?.authType ?? "—"} mono />
        <Fact term="สถานะ" value={CONNECTION_LABEL[state]} dot={CONNECTION_DOT[state]} />
        <Fact term="Registry" value={plugin.registryStatus} mono />
      </dl>

      {plugin.connector?.lastError && (
        <p style={{ ...NOTE, borderColor: "#f3d6d6", background: "#fff6f6", color: "#a13a3a" }}>{plugin.connector.lastError}</p>
      )}

      <p style={NOTE}>
        ความปลอดภัย: ปลั๊กอินไม่ได้รับ credential ในหน้านี้ — ค่าลับอยู่ใน public.connectors
        (อ่านได้เฉพาะ service role) และเงื่อนไขการให้สิทธิ์คือต้องเชื่อมต่อผ่าน lifecycle
        Connect → Register → Test → Enable ให้ผ่านก่อน
      </p>

      {preview ? (
        <span style={{ ...PRIMARY_LINK, opacity: 0.5, cursor: "not-allowed" }}>เปิดหน้าจัดการการเชื่อมต่อ</span>
      ) : (
        <Link href="/admin/connectors" style={PRIMARY_LINK}>เปิดหน้าจัดการการเชื่อมต่อ</Link>
      )}
    
        </>
      )}
    </aside>
  );
}

function Fact({ term, value, mono, dot }: { term: string; value: string; mono?: boolean; dot?: string }) {
  return (
    <div style={{ display: "grid", gap: 2, padding: "7px 0", borderTop: "1px solid #d4d4d4" }}>
      <dt style={{ fontSize: 10.5, color: "#626262" }}>{term}</dt>
      <dd style={{ margin: 0, fontSize: 12, fontFamily: mono ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit", display: "flex", alignItems: "center", gap: 6, wordBreak: "break-all" }}>
        {dot && <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: dot, flex: "0 0 6px" }} />}
        {value}
      </dd>
    </div>
  );
}

function Permissions({ canEdit, canManage }: { canEdit: boolean; canManage: boolean }) {
  const [rows, setRows] = useState<ToolPermissionRow[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/plugins/permissions", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok) {
        setLoadError(data.error ?? "โหลดสิทธิ์ไม่สำเร็จ");
        return;
      }
      setRows(data.tools as ToolPermissionRow[]);
    } catch (e) {
      setLoadError(e instanceof Error ? e.message : "โหลดสิทธิ์ไม่สำเร็จ");
    }
  }, []);

  useEffect(() => { if (canEdit) void load(); }, [canEdit, load]);

  async function decide(tool: string, permission: ToolPermission) {
    if (!canManage) return;
    setSaving(tool);
    setSaveError(null);
    const previous = rows;
    setRows((current) => current?.map((r) => (r.tool === tool ? { ...r, permission, source: "stored" } : r)) ?? current);
    try {
      const res = await fetch("/api/admin/plugins/permissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tool, permission }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRows(previous);
        setSaveError(data.error ? `${data.error}${data.detail ? `: ${data.detail}` : ""}` : "บันทึกสิทธิ์ไม่สำเร็จ");
      }
    } catch (e) {
      setRows(previous);
      setSaveError(e instanceof Error ? e.message : "บันทึกสิทธิ์ไม่สำเร็จ");
    } finally {
      setSaving(null);
    }
  }

  const grouped = useMemo(() => {
    const map = new Map<string, ToolPermissionRow[]>();
    for (const row of rows ?? []) {
      const list = map.get(row.family) ?? [];
      list.push(row);
      map.set(row.family, list);
    }
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [rows]);

  if (!canEdit) {
    return (
      <p style={{ ...NOTE, maxWidth: 820 }}>
        รายการสิทธิ์รายเครื่องมืออ่านจาก /api/admin/plugins/permissions ซึ่งต้องมี session ผู้ดูแล
        — ในโหมดตรวจ UI นี้จะไม่แสดง เพื่อไม่ให้อ่านข้อมูลสิทธิ์โดยไม่มีผู้ใช้จริง
        (เมื่อล็อกอินปกติแท็บนี้ทำงานเต็มรูปแบบ)
      </p>
    );
  }
  if (loadError) return <p style={{ ...NOTE, borderColor: "#f3d6d6", background: "#fff6f6", color: "#a13a3a" }}>{loadError}</p>;
  if (!rows) return <p style={{ color: "#626262", fontSize: 13 }}>กำลังโหลดสิทธิ์…</p>;

  return (
    <div style={{ maxWidth: 820 }}>
      {!canManage && (
        <p style={{ ...NOTE, marginBottom: 12 }}>
          อ่านได้อย่างเดียว — สิทธิ์รายเครื่องมือเป็นนโยบายระดับแพลตฟอร์ม (มีผลกับทุกบัญชี)
          การเปลี่ยนค่าจึงเป็นของผู้ดูแลแพลตฟอร์ม ไม่ใช่สิทธิ์ของเจ้าขององค์กร
        </p>
      )}
      <p style={NOTE}>
        สิทธิ์นี้บังคับใช้จริงที่ plugins/capability-manager.ts ก่อนทุกการเรียกเครื่องมือ — ไม่ใช่ป้ายแสดงผล
        ค่าเริ่มต้นมาจาก registry เดิม (เครื่องมืออ่าน = อนุญาตเสมอ, เครื่องมือเขียน = ต้องอนุมัติ)
        และจะเปลี่ยนเมื่อมีคนตัดสินใจเท่านั้น
      </p>
      {saveError && <p style={{ ...NOTE, borderColor: "#f3d6d6", background: "#fff6f6", color: "#a13a3a" }}>{saveError}</p>}

      {grouped.map(([family, list]) => (
        <section key={family} style={{ marginBottom: 24 }}>
          <h2 style={{ margin: "0 0 8px", fontSize: 13, fontWeight: 600 }}>
            {FAMILY_LABEL[family] ?? family} <span style={{ color: "#626262", fontWeight: 400 }}>{list.length}</span>
          </h2>
          <div style={{ border: "1px solid #d4d4d4", borderRadius: 12, overflow: "hidden", background: "#f7f7f5" }}>
            {list.map((row, index) => (
              <div
                key={row.tool}
                style={{ padding: "10px 12px", borderTop: index === 0 ? "none" : "1px solid #ececea", display: "grid", gap: 8 }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontSize: 12.5, fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace" }}>{row.tool}</span>
                  <span style={BADGE}>{row.read_only ? "อ่านอย่างเดียว" : "เขียน/ลบ"}</span>
                  <span style={{ fontSize: 10.5, color: "#626262" }}>{row.primary_server}</span>
                  {row.source === "stored" && <span style={{ ...BADGE, background: "#eef6ef", color: "#3e6b45" }}>ตั้งไว้แล้ว</span>}
                  {saving === row.tool && <span style={{ fontSize: 10.5, color: "#626262" }}>กำลังบันทึก…</span>}
                </div>
                <div role="radiogroup" aria-label={`สิทธิ์ของ ${row.tool}`} style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {PERMISSION_OPTIONS.map((option) => {
                    const checked = row.permission === option.value;
                    return (
                      <label
                        key={option.value}
                        title={option.hint}
                        style={{
                          ...RADIO,
                          borderColor: checked ? "#202020" : "#d4d4d4",
                          background: checked ? "#f7f7f5" : "#fff",
                          fontWeight: checked ? 600 : 400,
                        }}
                      >
                        <input
                          type="radio"
                          name={`permission-${row.tool}`}
                          value={option.value}
                          checked={checked}
                          disabled={!canManage || saving !== null}
                          onChange={() => void decide(row.tool, option.value)}
                          style={{ margin: 0 }}
                        />
                        {option.label}
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

const SHELL: React.CSSProperties = {
  minHeight: "100dvh",
  background: "#ffffff",
  color: "#202020",
  fontFamily: "var(--font-ui, inherit)",
  fontSize: 15,
  lineHeight: 1.55,
  padding: "24px clamp(16px, 4vw, 40px) 48px",
};
const HEADER: React.CSSProperties = { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", maxWidth: 1100 };
// หัวเรื่องหน้า: 22px / น้ำหนัก ~520 สี rgba(0,0,0,.9) — ค่าที่อ่านจาก directory จริง
const TITLE: React.CSSProperties = { margin: "4px 0 4px", fontSize: 26, fontWeight: 700, color: "#1c1d1f" };
const PRIMARY_LINK: React.CSSProperties = {
  alignSelf: "flex-start",
  padding: "8px 12px",
  borderRadius: 9,
  border: "1px solid #202020",
  background: "#202020",
  color: "#fff",
  fontSize: 12,
  textDecoration: "none",
  whiteSpace: "nowrap",
};
const SECONDARY_LINK: React.CSSProperties = {
  alignSelf: "flex-start",
  padding: "8px 12px",
  borderRadius: 9,
  border: "1px solid #d9d2c6",
  background: "#fff",
  color: "#202020",
  fontSize: 12,
  textDecoration: "none",
  whiteSpace: "nowrap",
};
const TABS: React.CSSProperties = { display: "flex", gap: 4, margin: "20px 0 18px", borderBottom: "1px solid #d4d4d4", maxWidth: 1100 };
const TAB: React.CSSProperties = { background: "transparent", border: 0, padding: "8px 10px", fontSize: 12.5, cursor: "pointer", font: "inherit" };
const SEARCH: React.CSSProperties = {
  width: "100%",
  boxSizing: "border-box",
  padding: "8px 10px 8px 38px",
  borderRadius: 9,
  border: "1px solid #d4d4d4",
  background: "#fff",
  font: "inherit",
  fontSize: 12.5,
  color: "inherit",
};
const PILL: React.CSSProperties = { padding: "6px 10px", borderRadius: 999, border: "1px solid #d4d4d4", fontSize: 11.5, cursor: "pointer", font: "inherit" };
// โลโก้แบรนด์จริงของแต่ละปลั๊กอิน — ไฟล์ SVG ที่ดาวน์โหลดมาเก็บใน public/brand/connectors
// (ไม่ใช่ตัวอักษรย่อ และไม่วาดโลโก้ขึ้นเอง). id ตรงกับ TOOLS ใน plugins/capabilities.ts
const CONNECTOR_ICON: Record<string, string> = {
  [AI_SETTINGS_ID]: "/brand/dna-os-mark-color.png",
  "dna-os": "/brand/dna-os-mark-d.png",
  openclaw: "/connections-assets/brand/connectors/openclaw.svg",
  line: "/brand/connectors/line.svg",
  whatsapp: "/brand/connectors/whatsapp.svg",
  messenger: "/brand/connectors/messenger.svg",
  telegram: "/brand/connectors/telegram.svg",
  discord: "/brand/connectors/discord.svg",
  slack: "/brand/connectors/slack.svg",
  gmaps: "/brand/connectors/gmaps.svg",
  gearth: "/brand/connectors/gearth.svg",
  gdrive: "/brand/connectors/gdrive.svg",
  onedrive: "/brand/connectors/onedrive.svg",
  dropbox: "/brand/connectors/dropbox.svg",
  supabase: "/brand/connectors/supabase.svg",
  claude: "/brand/connectors/claude.svg",
  gemini: "/brand/connectors/gemini.svg",
  mcp: "/brand/connectors/mcp.svg",
  github: "/brand/connectors/github.svg",
  vscode: "/brand/connectors/vscode.svg",
  gmail: "/brand/connectors/gmail.svg",
  gcal: "/brand/connectors/gcal.svg",
  pdf: "/brand/connectors/pdf.svg",
  facebook: "/brand/connectors/facebook.svg",
  instagram: "/brand/connectors/instagram.svg",
  tiktok: "/brand/connectors/tiktok.svg",
  kodchat: "/brand/connectors/kobchat.png",
  "open-dbd": "/connections-assets/brand/open-dbd.png",
  "open-meteo": "/connections-assets/brand/data-providers/open-meteo.png",
  bangchak: "/connections-assets/brand/data-providers/bangchak.svg",
  x: "/brand/connectors/x.svg",
  vercel: "/brand/connectors/vercel.svg",
};
const ICON_FALLBACK = "/brand/dna-os-integration-generic.svg";

/** โลโก้จริงของปลั๊กอิน (อ่านจากไฟล์ในเครื่อง — ไม่มี request ออกนอก) */
function BrandIcon({ id }: { id: string }) {
  const size = 14;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CONNECTOR_ICON[id] ?? ICON_FALLBACK}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{
        width: size,
        height: size,
        objectFit: "contain",
        display: "block",
        flexShrink: 0,
      }}
    />
  );
}

const FACTS: React.CSSProperties = {
  minWidth: 0,
  boxSizing: "border-box",
  padding: "clamp(16px, 2vw, 28px)",
  borderRadius: 14,
  border: "1px solid #d4d4d4",
  background: "#f7f7f5",
  display: "grid",
  gap: 10,
  alignContent: "start",
};
const DL: React.CSSProperties = { margin: 0, display: "grid" };
const NOTE: React.CSSProperties = {
  margin: 0,
  padding: "10px 12px",
  borderRadius: 10,
  border: "1px solid #d4d4d4",
  background: "#f7f7f5",
  color: "#626262",
  fontSize: 11.5,
  lineHeight: 1.6,
};
const BADGE: React.CSSProperties = { fontSize: 10.5, padding: "1px 6px", borderRadius: 999, background: "#ececea", color: "#4d4d4d" };
const RADIO: React.CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: 6,
  padding: "5px 9px",
  borderRadius: 8,
  border: "1px solid #d4d4d4",
  fontSize: 11.5,
  cursor: "pointer",
};
