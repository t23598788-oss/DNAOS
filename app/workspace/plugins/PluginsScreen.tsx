"use client";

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

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { ToolPermission } from "@/core/plugins/toolPermissionPolicy";
import { ToolCloseButton } from "../ToolPanel";
import { TooltipLayer } from "../Tooltip";
import { GmailConnectionForm } from "./GmailConnectionForm";

export interface PluginCard {
  id: string;
  name: string;
  family: string;
  familyLabel: string;
  handler: "url_scheme" | "mcp" | "api" | "supabase" | "driver";
  endpoint: string | null;
  registryStatus: "connected" | "auth_required" | "offline" | "disabled";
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
  driver: "แอปในเครื่อง",
  api: "API",
  supabase: "ฐานข้อมูล",
  url_scheme: "URL Scheme",
};

const FAMILY_LABEL: Record<string, string> = {
  communication: "การสื่อสาร",
  documents: "เอกสาร",
  storage: "พื้นที่จัดเก็บ",
  database: "ฐานข้อมูล",
  maps: "แผนที่",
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

type ConnectionState = "connected" | "partial" | "error" | "not_connected" | "unknown";

/** สถานะที่แสดง = ของจริงจาก public.connectors ถ้ามีแถว; ไม่มีแถว = ยังไม่เชื่อมต่อ
 *  canEdit=false (โหมดตรวจ UI ที่ยังไม่ล็อกอิน) = "ไม่ทราบสถานะ" เพราะหน้านั้น
 *  ไม่ได้อ่าน connectors เลย (ห้าม anonymous อ่านข้อมูลธุรกิจผ่าน service role) */
function connectionState(plugin: PluginCard, canEdit: boolean): ConnectionState {
  if (!canEdit) return "unknown";
  if (!plugin.connector) return "not_connected";
  if (plugin.connector.status === "error") return "error";
  if (plugin.connector.status === "connected") return plugin.connector.enabled ? "connected" : "partial";
  return "not_connected";
}

const CONNECTION_LABEL: Record<ConnectionState, string> = {
  connected: "เชื่อมต่อแล้ว",
  partial: "เชื่อมต่อแล้ว · ยังไม่เปิดใช้งาน",
  error: "การเชื่อมต่อล้มเหลว",
  not_connected: "ยังไม่เชื่อมต่อ",
  unknown: "ไม่ทราบสถานะ · โหมดตรวจ UI",
};

const CONNECTION_DOT: Record<ConnectionState, string> = {
  connected: "#22c55e",
  partial: "#f59e0b",
  error: "#ef4444",
  not_connected: "#c9c3b8",
  unknown: "#c9c3b8",
};

export function PluginsScreen({
  plugins,
  canEdit = true,
  canManage = false,
}: {
  plugins: PluginCard[];
  /** session exists ⇒ real connector state may be read */
  canEdit?: boolean;
  /** platform admin ⇒ tool policy may be changed (read stays open to members) */
  canManage?: boolean;
}) {
  const [tab, setTab] = useState<"directory" | "permissions">("directory");

  return (
    <main style={SHELL}>
      <TooltipLayer />
      <div style={HEADER}>
        <div style={{ minWidth: 0 }}>
          <Link href="/workspace" style={BACK_LINK}>← กลับ Workspace</Link>
          <h1 style={TITLE}>ปลั๊กอิน</h1>
          <p style={SUBTITLE}>
            บริการภายนอกที่ DNA OS เรียกใช้ได้ — สถานะการเชื่อมต่อมาจาก /admin/connectors เท่านั้น
            ส่วนสิทธิ์รายเครื่องมือกำหนดได้ที่แท็บ &quot;สิทธิ์&quot;
          </p>
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
          {/* "เพิ่ม" = ไปต่อการเชื่อมต่อจริง (public.connectors + lifecycle เดิม)
              ไม่ใช่ลิงก์ออกไปเว็บไซต์ภายนอก และไม่มีเมนู Gallery/เครื่องมือแยก */}
          <Link href="/admin/connectors" style={PRIMARY_LINK}>เพิ่ม</Link>
          <Link href="/admin/connectors" style={SECONDARY_LINK}>จัดการการเชื่อมต่อ</Link>
          <ToolCloseButton label="ปิดหน้าปลั๊กอินและกลับสู่ Workspace" />
        </div>
      </div>

      <div role="tablist" aria-label="ปลั๊กอิน" style={TABS}>
        <TabButton active={tab === "directory"} onClick={() => setTab("directory")}>ทั้งหมด</TabButton>
        <TabButton active={tab === "permissions"} onClick={() => setTab("permissions")}>สิทธิ์</TabButton>
      </div>

      {!canEdit && (
        <p style={{ ...NOTE, margin: "0 0 16px" }}>
          โหมดตรวจ UI บนเครื่องตัวเอง (ยังไม่ล็อกอิน) — แสดงเฉพาะแค็ตตาล็อกจาก registry
          ไม่แสดงสถานะการเชื่อมต่อจริงหรือสิทธิ์จริง การเปลี่ยนค่าต้องล็อกอินด้วยบัญชีผู้ดูแล
        </p>
      )}

      {tab === "directory" ? (
        <Directory plugins={plugins} canEdit={canEdit} />
      ) : (
        <Permissions canEdit={canEdit} canManage={canManage} />
      )}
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

function Directory({ plugins, canEdit }: { plugins: PluginCard[]; canEdit: boolean }) {
  const [query, setQuery] = useState("");
  // แท็บกรองตามต้นแบบจริง: ทั้งหมด / ตัวเชื่อมต่อ (DNA OS ไม่มีชนิด "Skills" แยก
  // จึงไม่สร้างแท็บที่ไม่มีข้อมูลจริง)
  const [filter, setFilter] = useState<"all" | "connector">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return plugins.filter((p) => {
      const state = connectionState(p, canEdit);
      if (filter === "connector" && p.handler === "url_scheme") return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.id.includes(q) || p.familyLabel.toLowerCase().includes(q);
    });
  }, [plugins, query, filter]);

  // โหมดตรวจ UI ไม่มีข้อมูลการเชื่อมต่อ => ไม่แบ่ง "ของคุณ"/"อื่น ๆ" (ไม่เดา)
  const mine = canEdit ? visible.filter((p) => connectionState(p, canEdit) !== "not_connected") : [];
  const rest = canEdit ? visible.filter((p) => connectionState(p, canEdit) === "not_connected") : visible;
  const selected = plugins.find((p) => p.id === selectedId) ?? null;

  return (
    <div style={BODY}>
      <div style={{ flex: "1 1 420px", minWidth: 0 }}>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ค้นหาปลั๊กอิน"
            aria-label="ค้นหาปลั๊กอิน"
            style={SEARCH}
          />
          {/* แท็บชนิดปลั๊กอิน — ชุดเดียวกับต้นแบบ (ทั้งหมด / ตัวเชื่อมต่อ) */}
          {canEdit && ([["all", "ทั้งหมด"], ["connector", "ตัวเชื่อมต่อ"]] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              style={{ ...PILL, background: filter === key ? "#202020" : "#fff", color: filter === key ? "#fff" : "#4d4d4d" }}
            >
              {label}
            </button>
          ))}
        </div>

        {mine.length > 0 && (
          <Section title="ปลั๊กอินของคุณ" count={mine.length}>
            {mine.map((p) => (
              <PluginTile key={p.id} plugin={p} canEdit={canEdit} selected={p.id === selectedId} onSelect={() => setSelectedId(p.id === selectedId ? null : p.id)} />
            ))}
          </Section>
        )}

        <Section title={mine.length > 0 ? "ใช้งานมากที่สุด" : "ปลั๊กอินทั้งหมด"} count={rest.length}>
          {rest.length === 0 ? (
            <p style={{ color: "#626262", fontSize: 13 }}>ไม่พบปลั๊กอินที่ตรงกับเงื่อนไข</p>
          ) : (
            rest.map((p) => (
              <PluginTile key={p.id} plugin={p} canEdit={canEdit} selected={p.id === selectedId} onSelect={() => setSelectedId(p.id === selectedId ? null : p.id)} />
            ))
          )}
        </Section>
      </div>

      {selected && <PluginFacts plugin={selected} canEdit={canEdit} onClose={() => setSelectedId(null)} />}
    </div>
  );
}

function Section({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 28 }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
        <h2 style={{ margin: 0, fontSize: 13, fontWeight: 600, letterSpacing: "0.01em" }}>{title}</h2>
        <span style={{ fontSize: 11, color: "#626262" }}>{count}</span>
      </div>
      {/* แถวรายการเดี่ยว (ไม่ใช่การ์ดกริด) — ค่าเดียวกับ directory จริง: radius 12, gap 2, กว้างสูงสุด 760 */}
      <div style={{ display: "grid", gap: 2, maxWidth: 760 }}>{children}</div>
    </section>
  );
}

function PluginTile({ plugin, canEdit, selected, onSelect }: { plugin: PluginCard; canEdit: boolean; selected: boolean; onSelect: () => void }) {
  const state = connectionState(plugin, canEdit);
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      style={{
        textAlign: "left",
        padding: "12px 14px",
        borderRadius: 12,
        border: "1px solid transparent",
        background: selected ? "#f2f1ee" : "transparent",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 12,
        font: "inherit",
        color: "inherit",
        minHeight: 64,
        width: "100%",
      }}
    >
      <span style={AVATAR}><BrandIcon id={plugin.id} size={28} /></span>
      <span style={{ display: "grid", gap: 2, minWidth: 0, flex: "1 1 auto" }}>
        <span style={{ fontSize: 14, fontWeight: 500, color: "rgba(0,0,0,0.9)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{plugin.name}</span>
        <span style={{ fontSize: 13, fontWeight: 400, color: "rgba(0,0,0,0.6)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {HANDLER_LABEL[plugin.handler]} · {plugin.familyLabel}
        </span>
      </span>
      <span style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, color: "rgba(0,0,0,0.47)", flex: "0 0 auto" }}>
        <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: CONNECTION_DOT[state] }} />
        {CONNECTION_LABEL[state]}
      </span>
    </button>
  );
}

function PluginFacts({ plugin, canEdit, onClose }: { plugin: PluginCard; canEdit: boolean; onClose: () => void }) {
  const state = connectionState(plugin, canEdit);
  return (
    <aside style={FACTS} aria-label={`รายละเอียด ${plugin.name}`}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
          <span style={{ ...AVATAR, width: 32, height: 32, flex: "0 0 32px", borderRadius: 6 }}><BrandIcon id={plugin.id} size={32} /></span>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 11, color: "#626262" }}>รายละเอียดปลั๊กอิน</div>
            <h2 style={{ margin: "2px 0 0", fontSize: 15 }}>{plugin.name}</h2>
          </div>
        </div>
        <button type="button" onClick={onClose} aria-label="ปิดรายละเอียด" data-tooltip="ปิดรายละเอียด" data-tooltip-pos="bottom" style={CLOSE}>×</button>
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

      {/* Gmail รายบัญชี: ใช้ฟอร์มเดิมที่อ่าน/ใช้ connector ของเจ้าของบัญชีเอง
          ผ่าน /api/workspace/connections/gmail (ไม่ผูก platform mailbox ของระบบ
          เป็นข้อมูลส่วนตัวของผู้ใช้ และไม่แตะ Token Bridge ระบบการเงิน) */}
      {plugin.id === "gmail" && <GmailConnectionForm />}

      <p style={NOTE}>
        ความปลอดภัย: ปลั๊กอินไม่ได้รับ credential ในหน้านี้ — ค่าลับอยู่ใน public.connectors
        (อ่านได้เฉพาะ service role) และเงื่อนไขการให้สิทธิ์คือต้องเชื่อมต่อผ่าน lifecycle
        Connect → Register → Test → Enable ให้ผ่านก่อน
      </p>

      <Link href="/admin/connectors" style={PRIMARY_LINK}>เปิดหน้าจัดการการเชื่อมต่อ</Link>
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
  font: "14px/1.55 system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  padding: "24px clamp(16px, 4vw, 40px) 48px",
};
const HEADER: React.CSSProperties = { display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", maxWidth: 1100 };
const BACK_LINK: React.CSSProperties = { fontSize: 11.5, color: "#626262", textDecoration: "none" };
// หัวเรื่องหน้า: 22px / น้ำหนัก ~520 สี rgba(0,0,0,.9) — ค่าที่อ่านจาก directory จริง
const TITLE: React.CSSProperties = { margin: "4px 0 4px", fontSize: 22, fontWeight: 500, letterSpacing: "normal", color: "rgba(0,0,0,0.9)" };
const SUBTITLE: React.CSSProperties = { margin: 0, fontSize: 12, color: "#626262", maxWidth: 640 };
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
const BODY: React.CSSProperties = { display: "flex", gap: 20, alignItems: "flex-start", maxWidth: 1100, flexWrap: "wrap" };
const SEARCH: React.CSSProperties = {
  flex: "1 1 200px",
  minWidth: 160,
  padding: "8px 10px",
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
  x: "/brand/connectors/x.svg",
  vercel: "/brand/connectors/vercel.svg",
};
const ICON_FALLBACK = "/brand/dna-os-integration-generic.svg";

/** โลโก้จริงของปลั๊กอิน (อ่านจากไฟล์ในเครื่อง — ไม่มี request ออกนอก) */
function BrandIcon({ id, size = 24 }: { id: string; size?: number }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={CONNECTOR_ICON[id] ?? ICON_FALLBACK}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      style={{ width: size, height: size, objectFit: "contain", display: "block" }}
    />
  );
}

// ค่าเดียวกับไอคอนใน directory จริง: 28×28, radius 6px, พื้นโปร่ง ไม่มีขอบ
const AVATAR: React.CSSProperties = {
  width: 28,
  height: 28,
  flex: "0 0 28px",
  borderRadius: 6,
  background: "transparent",
  display: "grid",
  placeItems: "center",
  overflow: "hidden",
};
const FACTS: React.CSSProperties = {
  flex: "0 0 320px",
  maxWidth: 360,
  position: "sticky",
  top: 20,
  padding: 16,
  borderRadius: 14,
  border: "1px solid #d4d4d4",
  background: "#f7f7f5",
  display: "grid",
  gap: 10,
  alignContent: "start",
};
const CLOSE: React.CSSProperties = { border: 0, background: "transparent", fontSize: 18, lineHeight: 1, cursor: "pointer", color: "#626262" };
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
