"use client";
import { Globe as DnaNetworkGlobe } from "lucide-react";
import { Volume2, VolumeX, UserRound as AccountAvatarIcon } from "lucide-react";

import "./contact-state-visibility.css";
import { loadWorkspaceHistory } from "./inbox";

/**
 * WORKSPACE FRAME — BUSINESS UI SHELL ใหม่ตาม reference ของ Owner
 * (sites/workspace-frame/dist/index.html = dna-workspace-frame, v2 2026-09-24)
 *
 * หลัก: หน้าหลักโล่ง · กลางจอ = บอร์ดแชท/คำสั่ง · เมนูซ่อนที่ขอบจอ (กดค่อยเปิด) ·
 * icon ความสามารถเป็นตัวเลือก · ไม่โชว์ dashboard/status/system บนหน้าหลัก ·
 * ไม่มีเมนูถาวรขนาดใหญ่ · ทุกปุ่ม map ไป route เดิมของ DNA OS ·
 * ปุ่มที่ยังไม่มี backend จริง = disabled ชัดเจน (ห้าม fake) ·
 * route/backend เดิมใช้ต่อ — ไม่แตะ business logic/canonical/auth/migration
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Grid2X2, MessageSquare, MessagesSquare, Settings, FileText, MessageCircle,
  Wallet, MapPin, Briefcase, Users, ScanLine, Files, FileOutput, Printer,
  Download, History, Paperclip, ArrowUp, ArrowLeft, Mic, X,
  FileSignature, Banknote, Mountain, Server, Cloud, Search,
  Plus, Plug, Clock, LockKeyhole, ChevronLeft, ChevronRight, Image as ImageIcon, Building2,
} from "lucide-react";
import { WORKSPACE_TOOLS, type WorkspaceToolIcon } from "@/app/plugins/workspaceTools";
import { InboxSidebar } from "./InboxSidebar";
import { BusinessSidebar } from "./BusinessSidebar";
import { SettingsSidebar, type WorkspaceAccountProfile } from "./SettingsSidebar";
import { TooltipLayer } from "./Tooltip";
import {
  contactStatusLabel,
  formatMessageTime,
  currentLinePhoto,
  lineContactKey,
  type HeldLinePhoto,
  readInboxSeen,
  storedInboxMessage,
  storedInboxThread,
  totalUnread,
  writeInboxSeen,
  type ContactLifecycleStatus,
  type InboxSeenMap,
  type InboxThread,
  type InboxMessage,
} from "./inbox";
import { threadsFromSystemRuns, type SystemRun } from "./systemRuns";
import { openExternal } from "@/components/admin/openExternal";
import { OrgContextControl } from "./OrgContextControl";
import FlexPreview from "@/presentation/viewer/FlexPreview";
import Viewer from "@/presentation/viewer/Viewer";
import { RichText } from "@/presentation/ai/RichText";
import { PartnerTimelineList, PartnerSummaryCard } from "@/presentation/panels/PartnerTimeline";
import { BusinessDisplayRenderer } from "@/app/admin/ui-gallery/_lib/BusinessDisplayRenderer";
import type { BusinessDisplayModel } from "@/app/admin/ui-gallery/_lib/businessDisplayModel";
import { sectionsToBlocks, type ChatResult, type ResultSectionLike } from "@/app/api/chat/_lib/chatResultTypes";
import { speak } from "@/components/admin/ttsSpeak";
import { createBrowserSupabase } from "@/services/supabase/browser";

type FrameItem = {
  icon: React.ElementType;
  label: string;
  /** route เดิมของ DNA OS — map ตาม reference ใหม่ */
  route?: string;
  /** URL ภายนอก (เปิดผ่าน openExternal — Tauri+web pattern เดิมของ rail) */
  external?: string;
  /** ยังไม่มี backend จริง → disabled (ห้ามทำปุ่มหลอก) */
  disabledNote?: string;
};

type ChatExecutionEvent = {
  traceId: string;
  sequence: number;
  event: string;
  actorId: string;
  scopeMode: "platform" | "organization" | "none";
  organizationIds: string[];
  toolId: string;
  timestamp: string;
  status: string;
  sourceReference: string;
  durationMs?: number;
  recordCount?: number;
};

// ── Event-Driven Workspace: Interface Contract (UI Layer only) ─────────────
// สัญญาการรับส่งข้อมูลระหว่าง UI กับบริการเดิม — ไม่สร้าง backend ใหม่
// ข้อมูลจริงมาจาก /api/admin/pulse, /api/admin/event-inbox, /api/admin/outbound-drafts
// ถ้า backend ยังไม่พร้อม → UI แสดงสถานะ "ยังไม่พร้อม" ตามจริง (ไม่สร้างข้อมูลปลอม)
type EventInboxItem = {
  id: string;
  event_code: string;
  event_type: string | null;
  title: string | null;
  description: string | null;
  status: string;
  confidence: number;
  contact_name: string | null;
  partner_id: string | null;
  source_line_user_id: string | null;
  created_at: string;
  companies: { name: string } | null;
};
type PulseJob = { id: string; order_no: string; status: string; partner: string; partner_id: string | null; updated_at: string };
type PulseDoc = { id: string; type: string; number: string; partner: string; amount: number; date: string; partner_id: string | null };
type OutboundDraft = { id: string; status: string; proposed_text: string | null; created_at: string };
type EventWorkspaceData = {
  newEvents: EventInboxItem[];       // งานที่เข้ามาใหม่ (เหตุการณ์ล่าสุด)
  activeJobs: PulseJob[];            // งานที่กำลังดำเนินการ
  pendingDocs: PulseDoc[];          // งานค้างดำเนินการ
  pendingDecisions: OutboundDraft[]; // งานที่รอการตัดสินใจ
  serviceEvents: EventInboxItem[];   // เหตุการณ์จากบริการที่เชื่อมต่อ
};

async function readChatEventStream(
  response: Response,
  onEvent: (event: ChatExecutionEvent) => void,
): Promise<Record<string, unknown> | null> {
  if (!response.body) throw new Error("Chat stream has no response body");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let result: Record<string, unknown> | null = null;
  const consume = (frame: string) => {
    let eventName = "message";
    const data: string[] = [];
    for (const line of frame.split("\n")) {
      if (line.startsWith("event:")) eventName = line.slice(6).trim();
      else if (line.startsWith("data:")) data.push(line.slice(5).trimStart());
    }
    if (data.length === 0) return;
    const parsed: unknown = JSON.parse(data.join("\n"));
    if (eventName === "execution" && parsed && typeof parsed === "object") {
      onEvent(parsed as ChatExecutionEvent);
    } else if (eventName === "result" && parsed && typeof parsed === "object") {
      result = parsed as Record<string, unknown>;
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    buffer += decoder.decode(value, { stream: !done }).replace(/\r\n/g, "\n");
    const frames = buffer.split("\n\n");
    buffer = frames.pop() ?? "";
    frames.forEach(consume);
    if (done) break;
  }
  if (buffer.trim()) consume(buffer);
  if (!result) throw new Error("Chat stream ended before returning a result");
  return result;
}

/** แผนที่ไอคอนของ registry กลาง (app/plugins/workspaceTools.ts) — ข้อมูลอยู่ที่เดียว */
const TOOL_ICONS: Record<WorkspaceToolIcon, React.ElementType> = {
  files: Files,
  document: FileText,
  line: MessageCircle,
  finance: Wallet,
  equipment: MapPin,
  jobs: Briefcase,
  partners: Users,
  scan: ScanLine,
  relationships: MessageSquare,
  transactions: FileSignature,
  debts: Banknote,
  pits: Mountain,
  infrastructure: Server,
  gpu: Cloud,
  plugins: Plug,
  history: History,
  clock: Clock,
  convert: FileOutput,
  print: Printer,
  download: Download,
};

function frameItem(tool: (typeof WORKSPACE_TOOLS)[number]): FrameItem {
  return {
    icon: TOOL_ICONS[tool.icon],
    label: tool.label,
    route: tool.route,
    external: tool.external,
    disabledNote: tool.disabledNote,
  };
}

/** เครื่องมือ = registry กลางตัวเดียว · ไม่มีรายการเมนูเขียนซ้ำในไฟล์นี้ */
const APPS: FrameItem[] = WORKSPACE_TOOLS.filter((t) => t.surface === "apps").map(frameItem);

/** CSS ยึด tokens + โครงสร้างของ reference (paper/ink/line/soft · edge drawer · stage โล่ง) */
const FRAME_CSS = `
/* มาตรฐานความคมชัด (owner 2026-12-02): พื้นหลัก #FFFFFF · พื้นที่ข้อมูล #F7F7F5 ·
   ตัวอักษรหลัก #202020 · รอง #626262 · เส้นขอบ #D4D4D4 — ชุดเดียวกับ ToolPanel/Plugin ทุกตัว */
#dna-frame{--paper:#ffffff;--data:#f7f7f5;--ink:#202020;--muted:#626262;--line:#d4d4d4;--soft:#f7f7f5;position:relative;background:var(--paper);color:var(--ink);font:14px/1.6 system-ui,sans-serif;border:1px solid var(--line);border-radius:16px;overflow:hidden;height:100dvh;display:flex;flex-direction:column}
/* ── GLASS ────────────────────────────────────────────────────────────────
   ชั้นบรรยากาศ (gradient) + พื้นผิวโปร่งแสง: backdrop-filter จะมองไม่เห็นเลย
   ถ้าพื้นหลังเป็นสีเรียบ — gradient ข้างล่างคือสิ่งที่ทำให้กระจกมีอะไรให้เบลอ
   ลำดับชั้น: stage(gradient) → panel(glass) → content(โปร่งใส) → bubble(glass เข้มขึ้น) */
#dna-frame{--glass:rgba(255,255,255,.32);--glass-strong:rgba(255,255,255,.48);--glass-line:rgba(255,255,255,.50);--glass-shadow:0 4px 14px rgba(31,38,63,.045);--glass-blur:saturate(110%) blur(14px)}
#dna-frame .stage{background:#ffffff;background-attachment:fixed}
#dna-frame *{box-sizing:border-box}
#dna-frame,#dna-frame *{scrollbar-width:none}
#dna-frame::-webkit-scrollbar,#dna-frame *::-webkit-scrollbar{display:none;width:0;height:0}
#dna-frame button,#dna-frame textarea{font:inherit;color:inherit}
#dna-frame button{background:transparent;border:1px solid var(--line);border-radius:9px;padding:8px 12px;min-height:44px;cursor:pointer}
#dna-frame button:hover,#dna-frame button[aria-pressed=true]{background:var(--soft)}
#dna-frame button[aria-disabled=true]{cursor:not-allowed}
#dna-frame button[aria-disabled=true]:where(:not(.dna-network-icon)){opacity:.45}
#dna-frame button[aria-disabled=true]:hover{background:transparent}
#dna-frame .corner{position:absolute;z-index:4;padding:8px;background:var(--glass);border:1px solid var(--glass-line);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .corner.left{top:16px;left:14px}
#dna-frame .corner.right{top:16px;right:14px}
#dna-frame .corner.right{
  width:44px;height:44px;min-height:44px;
  padding:0;display:flex;
  align-items:center;justify-content:center;
  border-radius:12px;
  background:transparent;
  border:1px solid transparent;
  box-shadow:none;
  -webkit-backdrop-filter:none;
  backdrop-filter:none;
  transition:none;
}

#dna-frame .corner.bottom{left:14px;bottom:16px}
/* มุมซ้ายบน = กล่องข้อความ · มุมขวาบน = การตั้งค่า (เฟือง): กรอบชัด มีมิติ */
#dna-frame .corner.left{width:44px;height:44px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#fff;border:1px solid rgba(31,38,63,.16);box-shadow:0 1px 2px rgba(31,38,63,.06),0 6px 16px rgba(31,38,63,.08)}
#dna-frame .corner.left:hover,#dna-frame .corner.right:is(:hover,:focus-visible){background:#f7f4ee;border-color:rgba(31,38,63,.26)}
#dna-frame .corner.right:hover:not(:focus-visible){outline:none}
#dna-frame .corner.left svg,#dna-frame .corner.right svg{width:20px;height:20px}
#dna-frame .corner.left[aria-expanded=true],#dna-frame .corner.right[aria-expanded=true]:is(:hover,:focus-visible){background:#f2eee6;border-color:rgba(31,38,63,.30)}
#dna-frame .corner-badge{position:absolute;top:-5px;right:-5px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#c93232;color:#fff;font-size:10px;line-height:17px;text-align:center;font-weight:600}
/* รางซ้ายกลางจอ: ไอคอน Plugin / คำสั่งมองเห็นตลอด — กางแล้วจึงแสดงข้อความกำกับ */
#dna-frame .side-rail{position:absolute;left:0;top:50%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;align-items:center;gap:4px;padding:6px;width:52px;background:var(--glass);border:1px solid var(--glass-line);border-left:none;border-radius:0 14px 14px 0;box-shadow:0 6px 18px rgba(31,38,63,.07);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .side-rail--open{width:214px;align-items:stretch}
#dna-frame .rail-item{display:flex;align-items:center;justify-content:center;gap:8px;width:40px;height:40px;min-height:40px;padding:0;font-size:13px;background:#fff;border:1px solid rgba(31,38,63,.14);box-shadow:0 1px 2px rgba(31,38,63,.05);overflow:hidden}
#dna-frame .side-rail--open .rail-item{width:100%;justify-content:flex-start;padding:0 10px}
#dna-frame .rail-item svg{flex:0 0 18px;width:18px;height:18px}
#dna-frame .rail-item span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dna-frame .rail-item:hover{background:#f6f3ee}
#dna-frame .rail-item[aria-pressed=true]{background:#efeae1;border-color:rgba(31,38,63,.24)}
#dna-frame .rail-divider{width:100%;height:1px;background:var(--glass-line);margin:3px 0}
#dna-frame .rail-extra{width:100%;min-width:0}
#dna-frame .rail-toggle{width:100%;min-height:30px;height:30px;padding:0;border:0;background:transparent;display:flex;align-items:center;justify-content:center;color:#8a8279;box-shadow:none}
#dna-frame .rail-toggle:hover{background:rgba(255,255,255,.7);color:#36332f}
/* SIDEBARS (ซ้าย = กล่องข้อความ · ขวา = การตั้งค่า) — พับได้ทั้งคู่ ใช้ Workspace เดียวกัน */
#dna-frame .workspace-sidebar{position:absolute;top:76px;bottom:76px;z-index:7;width:min(340px,calc(100% - 20px));display:flex;flex-direction:column;background:var(--glass-strong);border:1px solid var(--glass-line);border-radius:16px;box-shadow:0 14px 34px rgba(31,38,63,.12);overflow:hidden;-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .inbox-sidebar{left:12px}
/* เปิด Sidebar อยู่ — ซ่อนรางเครื่องมือไม่ให้โผล่ขอบออกมากองซ้อน */
#dna-frame:has(.workspace-sidebar) .side-rail{opacity:0;pointer-events:none}
#dna-frame .settings-sidebar{right:12px;width:min(480px,calc(100% - 20px))}
#dna-frame .sb-head{display:flex;align-items:center;gap:8px;padding:12px 12px 10px;border-bottom:1px solid var(--glass-line);background:rgba(255,255,255,.55)}
#dna-frame .sb-title{font-size:14px;font-weight:600}
#dna-frame .sb-sub{font-size:11px;color:#8a8279}
#dna-frame .sb-close{margin-left:auto;width:30px;height:30px;min-height:30px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:9px;background:#fff;border:1px solid rgba(31,38,63,.14)}
#dna-frame .sb-close svg{width:15px;height:15px}
#dna-frame .sb-body{flex:1;min-height:0;overflow-y:auto;padding:10px 10px 14px;display:flex;flex-direction:column;gap:10px}
#dna-frame .inbox-search{display:flex;align-items:center;gap:6px;padding:0 9px;height:34px;border:1px solid rgba(31,38,63,.14);border-radius:10px;background:#fff}
#dna-frame .inbox-search svg{width:14px;height:14px;color:#8a8279;flex:0 0 14px}
#dna-frame .inbox-search input{flex:1;min-width:0;border:0;outline:none;background:transparent;font-size:13px}
#dna-frame .channel-chips{display:flex;flex-wrap:wrap;gap:5px}
#dna-frame .channel-chips button{display:inline-flex;align-items:center;gap:4px;min-height:28px;padding:3px 8px;font-size:11px;border-radius:999px;background:#fff;border:1px solid rgba(31,38,63,.14);box-shadow:none}
#dna-frame .channel-chips button[aria-pressed=true]{background:#efeae1;border-color:rgba(31,38,63,.28)}
#dna-frame .channel-chips svg{width:12px;height:12px;flex:0 0 12px}
#dna-frame .chip-count{color:#8a8279;font-size:10px}
#dna-frame .thread-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
#dna-frame .thread{display:flex;gap:10px;width:100%;text-align:left;padding:9px;min-height:0;border:1px solid transparent;border-radius:12px;background:transparent;box-shadow:none}
#dna-frame .thread:hover{background:#fff}
#dna-frame .thread[aria-current=true]{background:#fff;border-color:rgba(31,38,63,.18);box-shadow:0 1px 2px rgba(31,38,63,.05)}
#dna-frame .thread-avatar{position:relative;width:36px;height:36px;flex:0 0 36px;border-radius:50%;background:#f1ece3;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:#514b45}
#dna-frame .thread-src{position:absolute;right:-3px;bottom:-3px;width:17px;height:17px;border-radius:50%;background:#fff;border:1px solid rgba(31,38,63,.16);display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .thread-src svg{width:9px;height:9px}
#dna-frame .thread-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
#dna-frame .thread-top{display:flex;align-items:baseline;gap:6px}
#dna-frame .thread-name{font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#dna-frame .thread-time{margin-left:auto;flex:0 0 auto;font-size:10.5px;color:#8a8279}
#dna-frame .thread-subject{font-size:10.5px;color:#a09689;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dna-frame .thread-bottom{display:flex;align-items:center;gap:6px;min-width:0}
#dna-frame .thread-preview{flex:1;min-width:0;font-size:12px;color:#6f6a62;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dna-frame .thread-unread{flex:0 0 auto;min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:#c93232;color:#fff;font-size:10.5px;display:inline-flex;align-items:center;justify-content:center}
#dna-frame .inbox-empty{margin:16px 4px;line-height:1.6}
#dna-frame .inbox-foot{margin:8px 4px 0;line-height:1.55}
#dna-frame .sb-extra{border-top:1px solid var(--glass-line);padding:10px;max-height:38%;overflow-y:auto;background:rgba(255,255,255,.5)}
#dna-frame .sb-signin{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:14px;border:1px solid var(--glass-line);border-radius:12px;background:#fff}
#dna-frame .sb-signin p{margin:0;font-size:12.5px;line-height:1.6;color:#5f5a52}
#dna-frame .sb-signin-icon{width:32px;height:32px;border-radius:9px;background:#f1ece3;display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .sb-signin-icon svg{width:16px;height:16px}
#dna-frame .sb-primary{background:#292724;border-color:#292724;color:#fff;font-size:13px;min-height:34px;padding:6px 14px;box-shadow:0 2px 6px rgba(31,38,63,.2)}
#dna-frame .settings-hint{margin:0 4px 4px;font-size:11.5px;line-height:1.5;color:#8a8279}
#dna-frame .settings-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
#dna-frame .settings-item{display:flex;align-items:center;gap:10px;width:100%;min-height:0;padding:9px 10px;text-align:left;background:transparent;border:1px solid transparent;border-radius:11px;box-shadow:none}
#dna-frame .settings-item:hover{background:#fff;border-color:rgba(31,38,63,.12)}
#dna-frame .settings-icon{width:32px;height:32px;flex:0 0 32px;border-radius:9px;background:#f1ece3;display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .settings-icon svg{width:16px;height:16px}
#dna-frame .settings-text{flex:1;min-width:0;display:flex;flex-direction:column}
#dna-frame .settings-label{font-size:13px;font-weight:500}
#dna-frame .settings-desc{font-size:11px;color:#8a8279;line-height:1.4}
#dna-frame a.settings-item{color:inherit;text-decoration:none}
#dna-frame .settings-item[aria-expanded="true"]{background:#fff;border-color:var(--glass-line)}
#dna-frame .settings-item[aria-expanded="true"] .settings-chevron{transform:rotate(90deg)}
#dna-frame .settings-detail{margin:4px 0 8px;padding:10px 12px;border:1px solid var(--glass-line);border-radius:11px;background:#fff;font-size:12px;line-height:1.55;overflow-wrap:anywhere}
#dna-frame .settings-detail p,#dna-frame .settings-detail dl,#dna-frame .settings-detail dd{margin:0}
#dna-frame .settings-detail dt{font-weight:600}
#dna-frame .settings-detail dd+dt{margin-top:8px}
#dna-frame .settings-chevron{width:14px;height:14px;flex:0 0 14px;color:#a09689}
#dna-frame .sb-foot-note{display:flex;align-items:center;gap:6px;padding:9px 12px;border-top:1px solid var(--glass-line);font-size:10.5px;color:#8a8279;background:rgba(255,255,255,.5)}
#dna-frame .sb-foot-note svg{width:12px;height:12px;flex:0 0 12px}
/* ฝั่งขวา: ข้อมูลเจ้าของธุรกิจ — กรอบ/สีเดียวกับ Sidebar มาตรฐาน */
#dna-frame .corner.business{top:70px}
#dna-frame .corner.right.dna-network-icon{top:126px}
#dna-frame .business-sidebar{right:12px;width:min(400px,calc(100% - 20px))}
#dna-frame .biz-note{margin:2px 4px;font-size:12px;line-height:1.55;color:#8a8279}
#dna-frame .biz-error{display:flex;flex-direction:column;align-items:flex-start;gap:6px}
#dna-frame .biz-retry{display:inline-flex;align-items:center;gap:5px;min-height:28px;padding:3px 9px;font-size:11.5px;border-radius:8px;border:1px solid rgba(31,38,63,.16);background:#fff;box-shadow:none}
#dna-frame .biz-metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin:0 0 4px}
#dna-frame .biz-metrics>div{padding:8px 9px;border:1px solid rgba(31,38,63,.12);border-radius:11px;background:#fff;min-width:0}
#dna-frame .biz-metrics dt{font-size:10.5px;line-height:1.35;color:#8a8279}
#dna-frame .biz-metrics dd{margin:2px 0 0;font-size:15px;font-weight:600;color:#292724;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* จอว่าง/ยังไม่ล็อกอิน: ทางเข้าสู่ระบบแบบปกติ ไม่ใช่ข้อความ error ทางเทคนิค */
#dna-frame .signin-card{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:26px 20px;border:1px solid var(--glass-line);border-radius:16px;background:var(--glass-strong);box-shadow:var(--glass-shadow);max-width:420px;margin:0 auto}
#dna-frame .signin-card h3{margin:0;font-size:16px;font-weight:600}
#dna-frame .signin-card p{margin:0;font-size:12.5px;line-height:1.6;color:#6f6a62}
#dna-frame .signin-icon{width:44px;height:44px;border-radius:12px;background:#f1ece3;display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .signin-icon svg{width:20px;height:20px}
#dna-frame .signin-card .signin-btn{background:#292724;border-color:#292724;color:#fff;min-height:38px;padding:8px 18px;font-size:13px;box-shadow:0 2px 6px rgba(31,38,63,.2)}
/* บทสนทนาภายนอก — พื้นที่กลางแยกจากแชทกับ AI */

#dna-frame .channel-chips{
  padding-top:10px;
  padding-bottom:10px;
  overflow-y:visible;
}
#dna-frame .channel-chips > button{
  position:relative;
  overflow:visible!important;
}
#dna-frame .channel-chips > button > span{
  z-index:20!important;
}
#dna-frame .thread-view{position:relative;display:flex;flex-direction:column;flex:1;min-height:0;width:min(100%,760px);margin:0 auto}
#dna-frame .thread-view-head{display:flex;align-items:center;gap:10px;
position:absolute;top:0;left:clamp(-100px, calc(600px - 50vw), 0px);right:0;
z-index:10;padding:2px 0 12px;
border:0;background:transparent;
pointer-events:none}

#dna-frame .thread-view-head::before{
  content:"";
  position:absolute;
  inset:-16px -16px -28px;
  background:linear-gradient(
    to bottom,
    var(--paper) 0%,
    color-mix(in srgb, var(--paper) 96%, transparent) 35%,
    color-mix(in srgb, var(--paper) 70%, transparent) 60%,
    transparent 100%
  );
  z-index:-1;
  pointer-events:none;
}
#dna-frame .thread-view-head .back{
  color:#151515;
}
#dna-frame .thread-view-name{
  color:#151515;
  font-weight:600;
}
#dna-frame .thread-view-head .back{width:32px;height:32px;min-height:32px;
padding:0;display:flex;align-items:center;
justify-content:center;background:#F0F0F0;
border:0;box-shadow:none;border-radius:9px;
flex:0 0 32px;pointer-events:auto;
cursor:pointer;
transition:transform .18s ease,background .18s ease}
#dna-frame .thread-view-name{font-size:14px;font-weight:600}
#dna-frame .thread-view-meta{font-size:11px;color:#8a8279;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
#dna-frame .contact-state{display:inline-flex;align-items:center;gap:3px;padding:1px 6px;border-radius:999px;font-size:10px;line-height:16px;font-weight:600;white-space:nowrap}
#dna-frame .contact-state--added{background:#ecfdf3;color:#067647;border:1px solid #abefc6}
#dna-frame .contact-state--blocked{background:#fef3f2;color:#b42318;border:1px solid #fecdca}
#dna-frame .contact-state--unblocked{background:#eff8ff;color:#175cd3;border:1px solid #b2ddff}
#dna-frame .contact-state--unknown{background:#f5f5f4;color:#6f6a62;border:1px solid #e4e0da}
#dna-frame .contact-oa{font-size:10px;color:#8a8279;white-space:nowrap}

#dna-frame .thread-view-head .back:hover{
transform:translateX(-3px) scale(1.08);
background:#F0F0F0
}
#dna-frame .thread-view-head .back:active{
transform:scale(.92)
}
#dna-frame .thread-view-head .back{
  background:#F0F0F0;
  box-shadow:
    0 4px 10px rgba(0,0,0,.14),
    0 1px 3px rgba(0,0,0,.08),
    inset 0 1px 0 rgba(255,255,255,.95);
  transition:transform .18s ease,
             box-shadow .18s ease;
}
#dna-frame .thread-view-head .back:hover{
  transform:translate(-2px,-2px) scale(1.06);
  box-shadow:
    0 7px 16px rgba(0,0,0,.18),
    inset 0 1px 0 #ffffff;
}
#dna-frame .thread-view-head .back:active{
  transform:scale(.94);
  box-shadow:0 1px 3px rgba(0,0,0,.12);
}

#dna-frame .thread-view-body{
flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:16px 0}
#dna-frame .thread-view .thread-view-body.msg-list{padding-top:88px!important;scroll-padding-top:88px;overflow-anchor:none}
#dna-frame .thread-msg-row{flex-shrink:0;display:flex;align-items:flex-start;gap:8px;width:100%}
#dna-frame .thread-msg-row.out{justify-content:flex-end}
#dna-frame .thread-chat-avatar-slot{width:30px;height:30px;border-radius:50%;overflow:hidden;flex-shrink:0;display:grid;place-items:center;background:#f1ece3;color:#514b45}
#dna-frame .thread-chat-avatar{display:block;width:100%;height:100%;object-fit:cover}
#dna-frame .thread-msg-row.out .thread-msg{background:#dcf8c6}
#dna-frame .thread-msg{width:fit-content;white-space:pre-wrap;max-width:min(78%,560px);padding:10px 13px;border-radius:14px;background:#f5f2ec;border:1px solid rgba(31,38,63,.08);font-size:14px;line-height:1.65;overflow-wrap:anywhere}
#dna-frame .thread-msg-at{display:block;margin-top:5px;font-size:10px;color:#8a8279}
#dna-frame .thread-view-foot{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--glass-line);border-radius:12px;background:#fff;font-size:12px;color:#6f6a62}
#dna-frame .thread-view-foot svg{width:14px;height:14px;flex:0 0 14px;color:#8a8279}
#dna-frame .stage{position:relative;flex:1 1 auto;min-height:0;padding:12px 64px 16px;display:flex;flex-direction:column}
#dna-frame .stage--bleed{padding:76px 64px 12px}
/* พื้นที่เครื่องมือ (children) ต้องไม่ทับไอคอนขอบจอ/รางเครื่องมือ:
   เว้นขอบซ้าย-ขวา 64px ตามความกว้างรางพับ และเว้นด้านบนให้พ้นกล่องข้อความ/เฟือง */
#dna-frame .edge{position:absolute;top:20px;padding:8px;z-index:6}
/* Ellipsis ย้ายมาข้างบนแทนตำแหน่ง MessageSquare เดิม (macOS style) */
#dna-frame .edge.right{right:14px;top:16px}
#dna-frame .drawer{position:absolute;top:144px;max-height:calc(100dvh - 160px);overflow-y:auto;overscroll-behavior:contain;left:12px;right:12px;z-index:2;background:var(--glass-strong);border:1px solid var(--glass-line);border-radius:16px;padding:16px;box-shadow:var(--glass-shadow);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .drawer .row,#dna-frame .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#dna-frame .tools{display:grid;grid-template-columns:repeat(auto-fit,minmax(115px,1fr));gap:8px;margin-top:12px}
#dna-frame .tools button{display:flex;align-items:center;gap:8px;justify-content:flex-start;text-align:left}
#dna-frame .canvas{flex:1;min-height:0;min-width:0;display:flex;flex-direction:column}
#dna-frame .content{flex:1;padding:0 0 12px;min-height:0;overflow:hidden;display:flex;flex-direction:column}
#dna-frame .content--fill{padding:0;min-height:0;overflow:hidden}
#dna-frame .content--fill>div{flex:1 1 0%;min-height:0}
#dna-frame .count{background:#c93232;color:#fff;min-width:18px;border-radius:10px;font-size:11px;padding:0 5px;margin-left:auto}
#dna-frame .msg-list{flex:1 1 auto;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain;padding-bottom:12px;width:min(100%,760px);margin-inline:auto}
#dna-frame .content:not(.content--fill) .msg-list{max-height:none}
#dna-frame .content--fill .msg-list{flex:0 1 auto;max-height:42vh}
#dna-frame button[disabled]{opacity:.5;cursor:not-allowed}
#dna-frame button[disabled]:hover{background:transparent}
#dna-frame .blank{text-align:center;padding:42px 0}
/* COMPOSER DOCK — กล่องคำสั่งอยู่ล่างเสมอ ไม่ขยับตอนข้อความ/สถานะเปลี่ยน */
#dna-frame .compose-dock{position:relative;width:100%;max-width:760px;margin:0 auto;flex:0 0 auto}
#dna-frame .gmail-compose-extra{display:flex;flex-direction:column;gap:6px;margin-bottom:6px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:#fff}
#dna-frame .gmail-compose-extra input{font:inherit;color:inherit;border:1px solid var(--line);border-radius:8px;padding:8px 10px;min-height:36px;background:#fff;width:100%}
#dna-frame .gmail-compose-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#dna-frame .gmail-compose-row button{min-height:34px;padding:6px 10px;font-size:12px}
#dna-frame .gmail-status{font-size:12px;color:#475467;word-break:break-word}
/* กล่องคำสั่งต้องแยกจากพื้นหลังขาว: พื้นอุ่นกว่านิด + ขอบชัด + เงาสองชั้น (มีมิติ) */
#dna-frame .compose{
  border:1px solid rgba(0,0,0,.08);
  border-radius:18px;
  padding:8px 10px;
  width:100%;
  background:transparent;
  box-shadow:none;
  transition:border-color 180ms ease;
}
#dna-frame .compose:hover{
  border-color:rgba(0,0,0,.22);
}
#dna-frame .compose:focus-within{
  border-color:rgba(0,0,0,.30);
  box-shadow:none;
}
/* สถานะกำลังทำงาน — อยู่นอก msg-list จึงไม่ดันกล่องคำสั่งให้กระโดด */
#dna-frame .compose-status{display:flex;align-items:center;gap:6px;height:18px;padding:0 4px;font-size:11px;color:#8a8279}
#dna-frame .compose-status .dot{width:5px;height:5px;border-radius:50%;background:#8a8279;animation:dna-pulse 1.2s ease-in-out infinite}
@keyframes dna-pulse{0%,100%{opacity:.25}50%{opacity:1}}
/* ATTACH MENU — ปุ่ม + ในกล่องสนทนา = เพิ่มสิ่งที่เกี่ยวกับข้อความนี้ (ไม่ใช่เมนูรวมระบบ) */
#dna-frame .attach-wrap{position:relative;display:inline-flex}
#dna-frame .attach-wrap svg{width:16px;height:16px;flex:0 0 16px}
#dna-frame .attach-menu{position:absolute;left:0;bottom:calc(100% + 8px);z-index:8;width:224px;background:#fff;border:1px solid rgba(31,38,63,.16);border-radius:12px;padding:6px;box-shadow:0 14px 34px rgba(31,38,63,.16);display:flex;flex-direction:column;gap:2px;overflow:hidden}
#dna-frame .attach-menu .note{padding:2px 8px 6px;margin:0;font-size:11px}
/* ทุกไอคอน+ข้อความอยู่ในกรอบเดียว แนวเดียวกัน — ไอคอนไม่ล้นออกนอกกรอบ */
#dna-frame .attach-menu button{display:flex;align-items:center;justify-content:flex-start;gap:9px;width:100%;min-width:0;min-height:38px;padding:8px 10px;border:0;border-radius:8px;font-size:13px;box-shadow:none;overflow:hidden;white-space:nowrap}
#dna-frame .attach-menu button span{flex:1 1 auto;min-width:0;text-align:left;overflow:hidden;text-overflow:ellipsis}
#dna-frame .attach-menu button svg{width:16px;height:16px;flex:0 0 16px}
#dna-frame .attach-menu button:hover{background:var(--soft)}
/* จอว่าง: เนื้อหา + กล่องคำสั่งอยู่กลางเวที (hero) — พอเริ่มสนทนาย้ายลงล่างครั้งเดียว */
#dna-frame .stage--idle{justify-content:center}

#dna-frame .scroll-to-latest{
  position:absolute;
  top:-38px;
  left:50%;
  transform:translateX(-50%);
  width:36px;
  height:36px;
  padding:0;
  border:0;
  border-radius:0;
  background:transparent;
  box-shadow:none;
  display:grid;
  place-items:center;
  cursor:pointer;
  color:#626262;
  z-index:6;
}
#dna-frame .scroll-to-latest:hover{
  background:transparent;
  color:#111;
}


#dna-frame .stage:not(.stage--idle):not(.stage--bleed):has(>.compose-dock) .content{
  position:absolute;
  inset:0 64px;
  padding:0;
  overflow:hidden;
}

#dna-frame .stage:not(.stage--idle):not(.stage--bleed):has(>.compose-dock) .msg-list{
  flex:1 1 auto;
  min-height:0;
  overflow-y:auto;
  padding:16px 0 160px;
  box-sizing:border-box;
}

#dna-frame .stage:not(.stage--idle):not(.stage--bleed)>.compose-dock{
  position:absolute;
  bottom:16px;
  left:50%;
  transform:translateX(-50%);
  width:calc(100% - 128px);
  z-index:5;
}

#dna-frame .compose{
  background:transparent;
}

#dna-frame .compose:hover,
#dna-frame .compose:focus-within{
  background:rgba(255,255,255,.85);
  backdrop-filter:blur(16px);
  -webkit-backdrop-filter:blur(16px);
}

#dna-frame .compose:not(.listening):hover,
#dna-frame .compose:not(.listening):focus-within{
  border-color:#3b82f6;
  box-shadow:0 0 0 1px rgba(59,130,246,.24),0 0 16px rgba(59,130,246,.28);
}

#dna-frame .msg-list{
  align-items:center;
}

#dna-frame .msg-list > .msg-row{
  width:100%;
  min-width:0;
  flex-shrink:0;
}

#dna-frame .stage:not(.stage--idle):not(.stage--bleed):has(>.compose-dock) .msg-list{
  padding-top:40px;
  padding-bottom:max(160px, 50dvh);
  scroll-padding-bottom:50dvh;
}

#dna-frame .msg-list .result-block{
  max-width:100%;
  min-width:0;
  overflow-x:auto;
}

#dna-frame .msg-list .bubble-error{
  background:transparent;
  border:none;
  border-radius:0;
  box-shadow:none;
  padding:0;
  color:#b91c1c;
}


#dna-frame .stage--idle .content{flex:0 1 auto;max-height:calc(100dvh - 280px);overflow:auto;justify-content:center}
#dna-frame textarea{width:100%;resize:none;height:36px;min-height:36px;max-height:36px;background:transparent;border:0;outline:none}
#dna-frame .compose .compose-tools{display:flex;align-items:center;gap:6px}
#dna-frame .compose button{min-height:32px;width:32px;height:32px;padding:6px;display:inline-flex;align-items:center;justify-content:center;background:#fff;border:1px solid rgba(31,38,63,.16);border-radius:9px;box-shadow:0 1px 2px rgba(31,38,63,.07);color:#4a463f}
#dna-frame .compose button:hover{background:#f2eee6;border-color:rgba(31,38,63,.28)}
#dna-frame .compose button[aria-pressed=true]{background:#ece6db;border-color:rgba(31,38,63,.28);color:#292724}
#dna-frame .compose button svg{width:16px;height:16px}
#dna-frame .compose .voice{margin-left:auto}

#dna-frame .compose.listening{
  animation:dna-voice-glow 1.4s ease-in-out infinite;
}
#dna-frame .compose.listening .voice{
  color:#f59e0b;
}
@keyframes dna-voice-glow{
  0%,100%{
    box-shadow:0 0 3px rgba(249,115,22,.25);
  }
  50%{
    box-shadow:0 0 4px #f59e0b,
               0 0 18px rgba(249,115,22,.55);
  }
}
@media (prefers-reduced-motion:reduce){
  #dna-frame .compose.listening{
    animation:none;
    box-shadow:0 0 5px #f59e0b;
  }
}

#dna-frame .compose .send{margin-left:0;background:#292724;border-color:#292724;color:#fff;box-shadow:0 2px 6px rgba(31,38,63,.22)}
#dna-frame .compose .send:hover{background:#1f1d1b;border-color:#1f1d1b;color:#fff}
#dna-frame .compose .send:disabled{opacity:.55}
#dna-frame .compose textarea:disabled{opacity:.55}
#dna-frame .stage:not(.stage--bleed) .content{padding-inline:0}
#dna-frame .stage:not(.stage--bleed) .msg-list{padding:0 0 12px}
#dna-frame .stage:not(.stage--bleed) .msg-col{width:100%}
#dna-frame .note{font-size:12px;opacity:.75}
/* THINKING CHIP — trace ของข้อความที่จบแล้ว: บรรทัดจิ๋วจางชิดขวา ยุบไว้ กดถึงกาง */
#dna-frame .thinking-chip{display:inline-block;vertical-align:baseline;margin:0;font-size:10px;color:#999999;opacity:.7;line-height:1.4}
#dna-frame .thinking-chip>summary{display:inline-flex;align-items:center;gap:4px;cursor:pointer;list-style:none;user-select:none;font-size:10px;color:#999999}
#dna-frame .thinking-chip>summary::-webkit-details-marker{display:none}
#dna-frame .thinking-chip>summary:hover{color:#777777;opacity:1}
#dna-frame .thinking-chip svg{width:10px;height:10px}
#dna-frame .thinking-body{margin-top:6px;padding:8px 10px;border:1px solid var(--glass-line);border-radius:10px;background:var(--glass);text-align:left;max-width:min(560px,100%);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .thinking-body span{color:#888888;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}
#dna-frame .thinking-line{display:flex;gap:6px;align-items:baseline;overflow-wrap:anywhere;color:#888888;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}
/* CHAT BACKGROUND / BUBBLES — ข้อความดำบนพื้นอ่อน อ่านง่าย ไม่แสบตา */
#dna-frame .content:not(.content--fill){background:transparent}
#dna-frame .msg-header{display:flex;align-items:center;gap:8px;margin-bottom:8px}
#dna-frame .msg-header .msg-sender{margin-bottom:0}
/* IMAGE RESULT — พอดีจอ ไม่ครอป */
#dna-frame .image-fit{max-width:100%;max-height:60vh;overflow:hidden;display:flex;justify-content:center;border-radius:8px}
#dna-frame .image-fit img{max-width:100%;max-height:60vh;width:auto;height:auto;object-fit:contain}
/* BUSINESS RESULT PRESENTATION (spec §1): user ขวา/ตามเนื้อหา · DNA OS ซ้าย/พื้นที่ผลลัพธ์ */
/* MESSAGE = TEXT ON THE SURFACE — ไม่มีกล่อง/กระจก · คั่นด้วยเส้นบาง ไม่ใช่ขอบ */
#dna-frame .msg-row{display:flex;flex-direction:column;padding-bottom:0;border-bottom:none;margin-bottom:24px;flex-shrink:0}
#dna-frame .msg-row:last-child{padding-bottom:0;border-bottom:none;margin-bottom:0}
#dna-frame .msg-row-user{align-items:flex-start;width:100%}
#dna-frame .msg-row-dna{align-items:flex-start;width:100%}
#dna-frame .msg-col{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%;width:100%}
#dna-frame .msg-sender{font-size:10px;letter-spacing:.09em;text-transform:uppercase;color:#a0a0a0;margin-bottom:6px}
#dna-frame .bubble-dna,
#dna-frame .bubble-user{background:transparent;border:none;box-shadow:none;-webkit-backdrop-filter:none;backdrop-filter:none;border-radius:0;padding:0;max-width:100%;color:#0a0a0a;font-size:15px;line-height:1.65;font-weight:400}
#dna-frame .bubble-user{white-space:pre-wrap;overflow-wrap:anywhere}
/* เส้นคั่นเป็นจังหวะหลัก — ปิด gap เดิมไม่ให้ระยะซ้อนกับ padding/margin 20px */
#dna-frame .msg-list{gap:0}
#dna-frame .bubble-error{background:#fef2f2;border:1px solid #fecaca;color:#b91c1c;border-radius:14px;padding:10px 14px;max-width:min(760px,94%)}
#dna-frame .result-block{width:100%;max-width:760px;display:flex;flex-direction:column;gap:8px;min-width:0}
#dna-frame .result-title{font-weight:600;font-size:13px}
#dna-frame .result-notes{font-size:12px;color:#78716c}
#dna-frame .msg-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
#dna-frame .msg-actions button{min-height:36px;font-size:12px;padding:6px 12px}
#dna-frame .msg-attachment{max-width:min(420px,90%)}
#dna-frame .attachment-row{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 12px;flex-wrap:wrap}
#dna-frame .attachment-link{font-size:12px;color:#0f766e;text-decoration:underline}
#dna-frame .result-timeline{max-width:820px}
#dna-frame svg{width:18px;height:18px;vertical-align:middle}
@media(max-width:500px){#dna-frame .stage{padding:12px 64px 12px}#dna-frame .blank{padding:24px 0}}
/* จอแคบ: กล่องคำสั่งกว้างเกือบเต็มจอ — ยกแถบพับขึ้นเหนือกล่องเพื่อไม่ทับกัน */
@media(max-width:1000px){#dna-frame .side-rail{top:34%}#dna-frame .side-rail--open{width:188px}}
@media(max-width:560px){#dna-frame .workspace-sidebar{top:70px;bottom:70px}#dna-frame .inbox-sidebar,#dna-frame .settings-sidebar{width:calc(100% - 20px)}}
/* Design Tokens (central, Directive §4) — สี/ฟอนต์/ระยะ/รัศมี กลางชุดเดียว */
#dna-frame{--dna-color-primary:#514b45;--dna-color-surface:#ffffff;--dna-color-surface-data:#f7f7f5;--dna-color-ink:#202020;--dna-color-muted:#626262;--dna-color-line:#d4d4d4;--dna-color-danger:#a34a3a;--dna-color-success:#3f6b4a;--dna-font-base:'Sarabun',Tahoma,system-ui,sans-serif;--dna-space-xs:4px;--dna-space-sm:8px;--dna-space-md:12px;--dna-space-lg:16px;--dna-radius-sm:8px;--dna-radius-md:12px;--dna-radius-lg:16px}
/* TYPOGRAPHY — ฟอนต์/ระยะบรรทัดชุดเดียวทั้ง frame (ไทยอ่านสบาย ไม่ล้น/ไม่ตัดคำผิด) */
#dna-frame{font-family:var(--dna-font-base);-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;text-rendering:optimizeLegibility}
#dna-frame .bubble-dna,#dna-frame .bubble-user{line-height:1.7;overflow-wrap:anywhere;word-break:normal}
#dna-frame .event-section__title,#dna-frame .result-title{letter-spacing:0}
#dna-frame textarea{font-family:var(--dna-font-base);font-size:15px;line-height:1.5}
/* Event-Driven Workspace sections (Directive §2) — Design Tokens ใช้ร่วมกัน */
#dna-frame .event-workspace{width:100%;max-width:760px;margin:0 auto;display:flex;flex-direction:column;gap:12px;padding:8px 0}
#dna-frame .event-section{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--soft)}
#dna-frame .event-section__title{margin:0 0 6px;font-size:13px;font-weight:600}
#dna-frame .event-section__list{margin:0;padding-left:18px;font-size:12px;display:flex;flex-direction:column;gap:4px}
#dna-frame .event-section__item{line-height:1.5}
#dna-frame .unified-inbox{border:1px solid var(--line);border-radius:var(--dna-radius-md);padding:var(--dna-space-md);background:var(--dna-color-surface)}
#dna-frame .inbox-areas{display:grid;grid-template-columns:1fr 1fr;gap:var(--dna-space-sm);margin-top:var(--dna-space-xs)}
#dna-frame .inbox-area{border:1px solid var(--line);border-radius:var(--dna-radius-sm);padding:var(--dna-space-sm);background:var(--soft)}
#dna-frame .plugin-container{border:1px solid var(--line);border-radius:var(--dna-radius-md);padding:var(--dna-space-md);background:var(--dna-color-surface)}

#dna-frame button:enabled:hover,
#dna-frame a[href]:hover,
#dna-frame summary:hover{
  outline:1px solid #3b82f6;
  outline-offset:-1px;
}

`;

// ── Event-Driven Workspace: UI section wrapper (UI Layer only) ─────────────
// Wrapper ครอบรายการจริงจาก API — ไม่สร้างข้อมูลปลอม; empty state แสดงสถานะตามจริง
// Screen state (Directive §2): EMPTY/UNAUTHORIZED/ERROR/LOADING/NOT CONNECTED — distinct
function ScreenState({ status, emptyLabel }: { status: "loading" | "unauthorized" | "error" | "not-connected" | "ready" | "empty"; emptyLabel?: string }) {
  if (status === "loading") return <p className="note">กำลังโหลด...</p>;
  if (status === "unauthorized") return <p className="note" style={{ color: "var(--dna-color-danger)" }}>ไม่มีสิทธิ์เข้าถึง (UNAUTHORIZED) — ไม่ใช่ “ไม่มีข้อมูล”</p>;
  if (status === "error") return <p className="note" style={{ color: "var(--dna-color-danger)" }}>เกิดข้อผิดพลาดในการโหลด (ERROR)</p>;
  if (status === "not-connected") return <p className="note">ยังไม่ได้เชื่อมต่อ (NOT CONNECTED)</p>;
  if (status === "empty") return <p className="note">{emptyLabel ?? "ยังไม่มีข้อมูล (EMPTY)"}</p>;
  return null;
}

/** ยังไม่ล็อกอิน — ทางเข้าสู่ระบบตามปกติ (ไม่ใช่ข้อความ error ทางเทคนิค) */
/** ล็อกอินแล้วแต่สิทธิ์ไม่พอ (403) — คนละสถานะกับ "ยังไม่ล็อกอิน" (401)
 *
 * ก่อนหน้านี้ 403 ถูกนับเป็น unauthorized ทำให้บัญชีที่ล็อกอินจริงเห็นปุ่ม
 * "เข้าสู่ระบบ" ซ้ำ ทั้งที่ระบบยืนยันตัวตนสำเร็จแล้ว — ที่นี่แยกสถานะให้ตรง
 * ความจริง และไม่เสนอทางล็อกอินซ้ำ เพราะการล็อกอินใหม่ไม่ได้เพิ่มสิทธิ์ */
function PermissionNotice() {
  return (
    <div className="signin-card">
      <span className="signin-icon" aria-hidden="true"><LockKeyhole /></span>
      <h3>เข้าสู่ระบบแล้ว แต่บัญชีนี้ยังไม่มีสิทธิ์เข้าถึงข้อมูลธุรกิจ</h3>
      <p>ข้อมูลงาน ลูกค้า และเอกสาร แสดงตามสิทธิ์ของบัญชีที่เข้าสู่ระบบ (ต้องเป็นผู้ดูแลหรือพนักงานขององค์กร) — บัญชีนี้มีสิทธิ์ไม่ถึงส่วนนั้น ระบบจึงไม่แสดงข้อมูลใด ๆ แทนที่จะแสดงข้อมูลปลอม</p>
    </div>
  );
}

function normalizeContactStatus(value: unknown): ContactLifecycleStatus {
  return value === "ADDED" || value === "BLOCKED" || value === "UNBLOCKED"
    ? value
    : "UNKNOWN";
}

/** บทสนทนาภายนอก (ลูกค้า) — session ของแต่ละคนแยกจากแชทกับ AI อย่างชัดเจน */
// ── Gmail live helpers (DNA-000240) — client projection of Gmail API full
// payloads onto the EXISTING InboxThread/InboxMessage shapes only. No new
// screen/store: text is decoded from the payload Gmail returns for this
// owner's mailbox; nothing is persisted client-side beyond current view state.
function gmailB64urlToText(data: string): string {
  try {
    const b64 = data.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (data.length % 4)) % 4);
    const binary = atob(b64);
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8").decode(bytes);
  } catch { return ""; }
}
function gmailHeaderOf(payload: Record<string, unknown> | null, name: string): string {
  const headers = payload?.headers;
  if (!Array.isArray(headers)) return "";
  for (const h of headers) {
    const rec = h && typeof h === "object" ? (h as Record<string, unknown>) : null;
    if (rec && String(rec.name ?? "").toLowerCase() === name.toLowerCase()) return String(rec.value ?? "");
  }
  return "";
}
function gmailPartText(payload: Record<string, unknown> | null, mimeType: string): string | null {
  if (!payload) return null;
  const body = payload.body && typeof payload.body === "object" ? (payload.body as Record<string, unknown>) : null;
  if (payload.mimeType === mimeType && typeof body?.data === "string") return gmailB64urlToText(body.data);
  const parts = Array.isArray(payload.parts) ? payload.parts : [];
  for (const part of parts) {
    const found = gmailPartText(part && typeof part === "object" ? (part as Record<string, unknown>) : null, mimeType);
    if (found) return found;
  }
  return null;
}
function gmailHtmlToPlain(html: string): string {
  return html.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"');
}
function extractGmailClientText(payload: Record<string, unknown> | null): string {
  const plain = gmailPartText(payload, "text/plain");
  if (plain) return plain;
  const html = gmailPartText(payload, "text/html");
  if (html) return gmailHtmlToPlain(html);
  const body = payload?.body && typeof payload.body === "object" ? (payload.body as Record<string, unknown>) : null;
  return typeof body?.data === "string" ? gmailHtmlToPlain(gmailB64urlToText(body.data)) : "";
}
function gmailAttachmentRefsOf(payload: Record<string, unknown> | null): NonNullable<InboxMessage["attachments"]> {
  const out: NonNullable<InboxMessage["attachments"]> = [];
  const walk = (part: Record<string, unknown> | null) => {
    if (!part) return;
    const body = part.body && typeof part.body === "object" ? (part.body as Record<string, unknown>) : null;
    const filename = typeof part.filename === "string" ? part.filename : "";
    const attachmentId = typeof body?.attachmentId === "string" ? body.attachmentId : "";
    if (filename && attachmentId) out.push({ filename, mimeType: typeof part.mimeType === "string" ? part.mimeType : undefined, attachmentId, size: typeof body?.size === "number" ? body.size : undefined });
    const parts = Array.isArray(part.parts) ? part.parts : [];
    for (const child of parts) walk(child && typeof child === "object" ? (child as Record<string, unknown>) : null);
  };
  walk(payload);
  return out;
}
function gmailFullToInboxMessage(msg: Record<string, unknown>): InboxMessage {
  const payload = msg.payload && typeof msg.payload === "object" ? (msg.payload as Record<string, unknown>) : null;
  const labelIds = Array.isArray(msg.labelIds) ? msg.labelIds.filter((v): v is string => typeof v === "string") : [];
  const dateRaw = gmailHeaderOf(payload, "Date");
  const parsed = dateRaw ? Date.parse(dateRaw) : NaN;
  const internal = typeof msg.internalDate === "string" ? Number(msg.internalDate) : NaN;
  const at = Number.isFinite(parsed) ? new Date(parsed).toISOString() : Number.isFinite(internal) ? new Date(internal).toISOString() : new Date(0).toISOString();
  const subject = gmailHeaderOf(payload, "Subject");
  return {
    id: `gmail:${String(msg.id ?? "")}`,
    at,
    text: extractGmailClientText(payload).trim() || subject,
    direction: labelIds.includes("SENT") ? "out" : "in",
    attachments: gmailAttachmentRefsOf(payload),
  };
}
async function fileToGmailAttachment(file: File): Promise<{ filename: string; mimeType?: string; contentBase64: string }> {
  const buf = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  const CHUNK = 0x8000;
  for (let i = 0; i < buf.length; i += CHUNK) binary += String.fromCharCode(...buf.subarray(i, i + CHUNK));
  return { filename: file.name, mimeType: file.type || undefined, contentBase64: btoa(binary) };
}

function ThreadConversation({ thread, onBack, onSend, sending, scrollRef, onScroll, onAvatarError, footer, onAttachmentDownload }: { scrollRef?: React.Ref<HTMLDivElement>; onScroll?: () => void; onAvatarError?: (thread: InboxThread) => void; thread: InboxThread; onBack: () => void; onSend?: (text: string) => Promise<void>; sending?: boolean; footer?: ReactNode; onAttachmentDownload?: (message: InboxMessage, att: NonNullable<InboxMessage["attachments"]>[number]) => void }) {
  const channelLabel =
    thread.channel === "line" ? "LINE"
    : thread.channel === "facebook" ? "Facebook"
    : thread.channel === "x" ? "X"
    : thread.channel === "email" ? "Email"
    : thread.channel === "system" ? "DNA OS · เหตุการณ์การทำงานของระบบ"
    : "เหตุการณ์ในระบบ";
  const statusColor = (status: string) =>
    status === "failed" ? "#b42318"
    : status === "blocked" ? "#b54708"
    : status === "info" ? "#475467"
    : "#067647";
  return (
    <div className="thread-view" aria-label={`บทสนทนากับ ${thread.contactName}`}>
      <div className="thread-view-head">
        <button type="button" className="back" onClick={onBack} aria-label="กลับไปพื้นที่ทำงาน AI" title="กลับไปพื้นที่ทำงาน">
          <ArrowLeft />
        </button>
        <div>
          <div className="thread-view-name">{thread.contactName}</div>
          <div className="thread-view-meta">
            {channelLabel}
            {thread.channel === "line" && (
              <>
                <span className={`contact-state contact-state--${(thread.contactStatus ?? "UNKNOWN").toLowerCase()}`}>
                  {contactStatusLabel(thread.contactStatus)}
                </span>
                {thread.externalAccountId && (
                  <span className="contact-oa" title={thread.externalAccountId}>
                    OA: {thread.externalAccountLabel || thread.externalAccountId}
                  </span>
                )}
              </>
            )}
            {thread.channel === "system" && thread.runStatus
              ? ` · ${thread.runStatus === "completed" ? "สำเร็จ" : thread.runStatus === "blocked" ? "ติดขัด" : "ล้มเหลว"}`
              : ""}
          </div>
        </div>
      </div>
      <div className="thread-view-body msg-list" ref={scrollRef} onScroll={onScroll}>
        {thread.messages.map((m) => (
          <div key={m.id}
            className={`thread-msg-row ${m.direction === "out" ? "out" : "in"}`}>
            {m.direction !== "out" && (thread.channel === "line" || thread.avatarUrl) && (
              <span className="thread-chat-avatar-slot" aria-hidden="true">
                {thread.avatarUrl ? (
                  <img
                    key={thread.avatarUrl}
                    className="thread-chat-avatar"
                    src={thread.avatarUrl}
                    alt=""
                    onError={() => onAvatarError?.(thread)}
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <AccountAvatarIcon size={15} />
                )}
              </span>
            )}
            <div style={{
              display: "flex",
              flexDirection: "column",
              width: "fit-content",
              maxWidth: "75%",
              alignItems: m.direction === "out"
                ? "flex-end" : "flex-start",
              minWidth: 0
            }}>
            <div className="thread-msg" lang="th" style={{
              whiteSpace: "pre-wrap",
              width: "max-content",
              maxWidth: "100%",
              minWidth: 0,
              wordBreak: "normal",
              overflowWrap: "break-word",
              boxSizing: "border-box"
            }}>
            {m.system && (
              <div style={{ fontSize: 11, color: "#667085", marginBottom: 4 }}>
                <span style={{ color: statusColor(m.system.status), fontWeight: 600 }}>
                  {m.system.step} · {m.system.status.toUpperCase()}
                </span>
                {" · "}{m.system.actor} → {m.system.to}
                {m.system.capability ? ` · ${m.system.capability}` : ""}
                {m.system.processor ? ` · ${m.system.processor}` : ""}
              </div>
            )}
            {m.media ? (
              <div style={{minWidth: 140}}>
                <div style={{
                  padding: "10px 12px",
                  borderRadius: 10,
                  background: "rgba(128,128,128,0.10)"
                }}>
                  <div style={{fontWeight: 600}}>
                    {m.media.type === "image" ? "🖼️ รูปภาพ"
                      : m.media.type === "file" ? "📄 เอกสาร"
                      : m.media.type === "sticker" ? "สติกเกอร์"
                      : "ไฟล์แนบ"}
                  </div>

                  {m.media.filename && (
                    <div>{m.media.filename}</div>
                  )}

                  {m.media.available ? (
                    <a
                      href={"/api/workspace/media?id=" +
                        encodeURIComponent(m.id)}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        display: "block",
                        marginTop: 8,
                        color: "#2563eb"
                      }}
                    >
                      เปิดดูไฟล์ต้นฉบับ
                    </a>
                  ) : (
                    <div style={{fontSize: 12, opacity: 0.65}}>
                      ยังไม่มีไฟล์สำหรับแสดงผล
                    </div>
                  )}
                </div>

                {m.media.summary && (
                  <div style={{
                    fontSize: 12,
                    marginTop: 5,
                    opacity: 0.75
                  }}>
                    {m.media.summary}
                  </div>
                )}
              </div>
            ) : m.text}
            </div>
              <div style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                fontSize: 9,
                color: "#8a8279",
                marginTop: 2
              }}>
                <span>{formatMessageTime(m.at)}</span>
                {m.evidence && (
                  <span style={{
                    color: "#16a34a",
                    fontSize: 10,
                    fontWeight: 600
                  }}>
                    {m.evidence.messageStatus === "received"
                      ? "✓✓"
                      : m.evidence.deliveryStatus === "accepted"
                        ? "✓" : ""}
                  </span>
                )}
              </div>
              {m.attachments && m.attachments.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 2, marginTop: 4, maxWidth: "100%" }}>
                  {m.attachments.map((att) => (
                    <button
                      key={att.attachmentId}
                      type="button"
                      onClick={() => onAttachmentDownload?.(m, att)}
                      style={{ alignSelf: m.direction === "out" ? "flex-end" : "flex-start", fontSize: 12, color: "#2563eb", background: "none", border: 0, padding: 0, cursor: "pointer", textDecoration: "underline", textAlign: "left" }}
                    >
                      📎 {att.filename}{att.size ? ` (${Math.max(1, Math.round(att.size / 1024))} KB)` : ""}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      {footer}
    </div>
  );
}

function EventSection<T>({
  title,
  items,
  empty,
  render,
}: {
  title: string;
  items: T[];
  empty: string;
  render: (item: T) => React.ReactNode;
}) {
  return (
    <section className="event-section" aria-label={title}>
      <h3 className="event-section__title">{title}</h3>
      {items.length === 0 ? (
        <p className="note">{empty}</p>
      ) : (
        <ul className="event-section__list">
          {items.slice(0, 8).map((item, idx) => (
            <li key={idx} className="event-section__item">{render(item)}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Plugin Container (Directive §3): จุดเชื่อมต่อเครื่องมือ/บริการที่เชื่อมต่อ
function PluginContainer({ plugins, status }: { plugins: { id: string; name: string; status: string }[] | null; status: "loading" | "unauthorized" | "forbidden" | "error" | "not-connected" | "ready" }) {
  return (
    <section className="plugin-container" aria-label="ปลั๊กอินและบริการที่เชื่อมต่อ">
      <h3 className="event-section__title">Plugin Container — บริการที่เชื่อมต่อ</h3>
      {status === "loading" && <p className="note">กำลังโหลด...</p>}
      {status === "unauthorized" && <p className="note" style={{ color: "var(--dna-color-danger)" }}>ไม่มีสิทธิ์เข้าถึง (UNAUTHORIZED)</p>}
      {status === "forbidden" && <p className="note" style={{ color: "var(--dna-color-danger)" }}>ไม่มีสิทธิ์อ่านสถานะการเชื่อมต่อ (FORBIDDEN)</p>}
      {status === "error" && <p className="note" style={{ color: "var(--dna-color-danger)" }}>เกิดข้อผิดพลาด (ERROR)</p>}
      {status === "not-connected" && <p className="note">ยังไม่ได้เชื่อมต่อบริการใด (NOT CONNECTED)</p>}
      {status === "ready" && (plugins ?? []).length === 0 && <p className="note">ยังไม่มีปลั๊กอินที่เชื่อมต่อ (EMPTY)</p>}
      {status === "ready" && (plugins ?? []).length > 0 && (
        <ul className="event-section__list">
          {(plugins ?? []).map((p) => (
            <li key={p.id} className="event-section__item">{p.name} · {p.status}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

// MetricSection — ตัวเลขจริงจาก API เดิม แสดงตรงกลาง Workspace
//
// แสดงค่าที่ API ส่งมาเท่านั้น (ไม่บวก/คูณ/แปลงหน่วยใน UI — docs/PRICING_DOMAIN.md)
// ทุกบัญชีเห็นบล็อกเดียวกัน: สิทธิ์ของข้อมูลถูกตรวจที่ backend ของ endpoint
// (401 = ยังไม่มี session / 403 = ล็อกอินแล้วแต่สิทธิ์ไม่พอ)
function MetricSection({
  title,
  status,
  rows,
}: {
  title: string;
  status: "loading" | "unauthorized" | "forbidden" | "error" | "ready";
  rows: Array<{ label: string; value: string }>;
}) {
  return (
    <section className="event-section" aria-label={title}>
      <h3 className="event-section__title">{title}</h3>
      {status === "loading" && <p className="note">กำลังโหลด...</p>}
      {status === "unauthorized" && (
        <p className="note" style={{ color: "var(--dna-color-danger)" }}>ยังไม่มี session สำหรับอ่านข้อมูลนี้ (UNAUTHORIZED)</p>
      )}
      {status === "forbidden" && (
        <p className="note" style={{ color: "var(--dna-color-danger)" }}>บัญชีนี้ไม่มีสิทธิ์อ่านข้อมูลส่วนนี้ (FORBIDDEN)</p>
      )}
      {status === "error" && (
        <p className="note" style={{ color: "var(--dna-color-danger)" }}>อ่านข้อมูลไม่สำเร็จ (ERROR)</p>
      )}
      {status === "ready" && (
        <ul className="event-section__list">
          {rows.map((r) => (
            <li key={r.label} className="event-section__item">
              {r.label} · {r.value}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}


export function WorkspaceFrame({
  children,
  messagePanel,
  panelOpen,
  onPanelOpenChange,
  composerContext,
  selfRoute,
  itemBadges,
  accountProfile,
}: {
  /** canvas หลัก = entity context ที่เลือก — ไม่ส่ง = หน้าโล่งตาม reference */
  children?: ReactNode;
  /** เนื้อหาแผง "ประวัติการสื่อสาร" (กดปุ่มมุมขวาบน) — ไม่ส่ง = ปุ่มไป /admin/event-inbox เดิม */
  messagePanel?: ReactNode;
  /** เปิด/ปิดแผง (controlled ก็ได้ ไม่ส่งก็ใช้ state ในตัว) */
  panelOpen?: boolean;
  onPanelOpenChange?: (open: boolean) => void;
  /** Entity context for authenticated /api/chat and attachment upload. */
  composerContext?: {
    relationshipId?: string;
    sessionKey?: string;
    knownCustomerId?: string;
    knownCustomerName?: string | null;
    documentId?: string;
    /** current document/entity context for the owner runtime read path
     *  (BATCH 12) — UI context ONLY, never identity. Sent only when the page
     *  actually has a document open; absent = the runtime gets the raw text. */
    documentContext?: {
      document_no?: string | null;
      document_id?: string | null;
      title?: string | null;
    };
  };
  /** route ของหน้าปัจจุบัน — item นี้ใน drawer แค่ปิดเมนู ไม่ navigate ซ้ำ */
  selfRoute?: string;
  /** ตัวเลขจริงจากชั้นข้อมูลของหน้า (key = label ของ item ใน drawer) */
  itemBadges?: Record<string, number>;
  accountProfile?: WorkspaceAccountProfile | null;
}) {
  const router = useRouter();
  const workspacePath = usePathname();
  /** รางซ้ายกลางจอ — ไอคอน Plugin/คำสั่งมองเห็นได้ตลอด กางเพื่อดูข้อความกำกับ */
  const [railOpen, setRailOpen] = useState(false);
  /** เมนู + ของกล่องสนทนา = เพิ่มไฟล์/รูปในข้อความนี้เท่านั้น */
  const [attachOpen, setAttachOpen] = useState(false);
  const [draft, setDraft] = useState("");
  // ── Gmail live composition state (DNA-000240) — view-state only in the
  // existing composer: staged files/mode/draft-id are never sent until the
  // owner explicitly presses send/save-draft. No persistence, no auto-send.
  const [gmailBusy, setGmailBusy] = useState(false);
  const [gmailComposerMode, setGmailComposerMode] = useState<"reply" | "new" | "forward">("reply");
  const [gmailTo, setGmailTo] = useState("");
  const [gmailSubject, setGmailSubject] = useState("");
  const [gmailFiles, setGmailFiles] = useState<File[]>([]);
  const [gmailDraftId, setGmailDraftId] = useState<string | null>(null);
  const [gmailStatus, setGmailStatus] = useState<string | null>(null);
  const [gmailLabels, setGmailLabels] = useState<Array<{ id: string; name: string }>>([]);
  const [gmailLabelName, setGmailLabelName] = useState("");
  const [gmailMenuOpen, setGmailMenuOpen] = useState(false);
  const [internalPanel, setInternalPanel] = useState(false);
  /** Sidebar ขวา: การตั้งค่า (แทนปุ่มจุดสามจุดเดิม) */
  const [settingsOpen, setSettingsOpen] = useState(false);
  /** Sidebar ขวา: ข้อมูลเจ้าของธุรกิจ (ทรัพยากร ราคา งาน เอกสาร การเงิน กิจกรรม ขนส่ง) */
  const [businessOpen, setBusinessOpen] = useState(false);
  /** บทสนทนาภายนอกที่เลือก — session แยกจากการคุยกับ AI โดยสิ้นเชิง */
  const [activeThread, setActiveThread] = useState<InboxThread | null>(null);
  const [sendingLine, setSendingLine] = useState(false);

  const historyCursor = useRef<string | null>(null);
  const historyRequest = useRef<AbortController | null>(null);
  const historyScrollAnchor = useRef<{ threadId: string; height: number; top: number } | null>(null);

  async function openInboxHistory(
    thread: InboxThread,
    before?: string
  ) {
    if (!thread.conversationId || historyRequest.current) return;
    const controller = new AbortController();
    historyRequest.current = controller;

    try {
      const result = await loadWorkspaceHistory(
        thread.conversationId,
        before,
        controller.signal
      );

      if (controller.signal.aborted) return;

      const incoming = result.messages.map(storedInboxMessage);
      const scroll = resultScrollRef.current;
      if (before && scroll) {
        historyScrollAnchor.current = { threadId: thread.id, height: scroll.scrollHeight, top: scroll.scrollTop };
      }

      setActiveThread(current => {
        if (!current || current.id !== thread.id) return current;

        const merged = new Map(incoming.map(message => [message.id, message]));
        current.messages.forEach(message => merged.set(message.id, message));

        return {
          ...current,
          messages: [...merged.values()].sort(
            (a, b) => Date.parse(a.at) - Date.parse(b.at)
          )
        };
      });

      historyCursor.current = result.hasMore && result.nextBefore !== before ? result.nextBefore ?? null : null;
    } catch {
      // Preserve the current messages and retry only on a later scroll gesture.
    } finally {
      if (historyRequest.current === controller) historyRequest.current = null;
    }
  }

  const [seen, setSeen] = useState<InboxSeenMap>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const panelIsOpen = panelOpen ?? internalPanel;
  const watchInbox = workspacePath === "/workspace" || panelIsOpen || activeThread?.channel === "line";
  const setPanelOpen = (open: boolean) => {
    setInternalPanel(open);
    onPanelOpenChange?.(open);
  };
  // LOGIC WIRING (owner 2026-09-25) — เสียบ backend จริงเข้า element เดิมของ
  // frame นี้เท่านั้น (ไม่เปลี่ยนโครง DOM/ID/Class):
  //   textarea → POST /api/chat (cognitive pipeline จริง · session gate ของ route เดิม)
  //   แนบไฟล์  → POST /api/admin/upload (bucket attachments จริง · route เดิม)
  //   กลางจอ   → render message/response ที่ได้จาก API จริง
  const [messages, setMessages] = useState<{
    id: number;
    role: "user" | "ai" | "system";
    text: string;
    /** RESPONSE CONTRACT — render ตามชนิดข้อมูลจริง (spec §2) */
    result?: ChatResult;
    confirm?: { action: string; token: string; busy?: boolean };
    docHtml?: string;
    flexPreview?: unknown;
    executionEvents?: ChatExecutionEvent[];
  }[]>([]);
  // Event-Driven Workspace (Directive §2): พื้นที่แสดงผลงาน/เหตุการณ์จริง
  // ข้อมูลมาจาก API เดิม (pulse/event-inbox/outbound-drafts) — ไม่สร้างข้อมูลปลอม
  // Unified Inbox: เธรดบทสนทนาสร้างจากเหตุการณ์จริงที่โหลดอยู่แล้ว (ไม่มีข้อมูลตัวอย่าง)
  const [conversationThreads, setConversationThreads] = useState<InboxThread[]>([]);
  const [lineInboxStatus, setLineInboxStatus] = useState<
    "loading" | "unauthorized" | "error" | "ready"
  >("loading");
  /** DNA OS system runs — durable rows read back from business_events. */
  const [systemRuns, setSystemRuns] = useState<SystemRun[]>([]);
  const [systemRunStatus, setSystemRunStatus] = useState<
    "loading" | "unauthorized" | "error" | "ready"
  >("loading");
  const [systemMaterial, setSystemMaterial] = useState("");
  const [startingSystemRun, setStartingSystemRun] = useState(false);
  const [systemRunError, setSystemRunError] = useState<string | null>(null);
  const publicPreview = accountProfile === null;

  const profileEmail = accountProfile?.email;
  const profileConfirmed = accountProfile?.emailConfirmed;
  const [accountAvatar, setAccountAvatar] = useState<{
    email: string; url: string;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    setAccountAvatar(null);

    if (!profileEmail || !profileConfirmed) return;

    async function loadAccountAvatar() {
      try {
        const supabase = await createBrowserSupabase();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user || user.email !== profileEmail) return;

        const path = user.user_metadata?.avatar_url;
        if (typeof path !== "string" || !path) return;

        const res = await fetch(
          `/api/account/avatar?path=${encodeURIComponent(path)}`,
          {
            credentials: "same-origin",
            cache: "no-store",
            signal: controller.signal
          }
        );

        if (!res.ok) return;
        const json = await res.json();

        if (!controller.signal.aborted &&
            typeof json.url === "string" && profileEmail) {
          setAccountAvatar({ email: profileEmail, url: json.url });
        }
      } catch {
        // Keep the existing account button usable.
      }
    }

    void loadAccountAvatar();
    return () => controller.abort();
  }, [profileEmail, profileConfirmed]);


  useEffect(() => {
    if (publicPreview) {
      setLineInboxStatus("unauthorized");
      return;
    }
    if (!profileEmail) return;
    let alive = true;
    let busy = false;
    let dirty = false;
    let loaded = false;
    let started = false;
    const controller = new AbortController();

    async function loadInboxConversations() {
      if (!alive) return;
      if (busy) {
        dirty = true;
        return;
      }
      started = true;
      busy = true;

      try {
        const res = await fetch("/api/workspace/messages?gmail=1", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });

        if (!alive) return;

        if (!res.ok) {
          if (loaded && res.status !== 401 && res.status !== 403) return;
          setConversationThreads([]);
          setActiveThread(null);
          setLineInboxStatus(
            res.status === 401 ? "unauthorized" : "error"
          );
          return;
        }

        const data = await res.json();
        if (!alive) return;

        if (data.ok !== true || !Array.isArray(data.messages)) {
          throw new Error("INVALID_MESSAGE_RESPONSE");
        }

        const map = new Map<string, InboxThread>();

        for (const m of data.messages) {
          const account = m.external_account_id;
          const conversation = m.conversation_id;
          const messageId = m.message_id ?? m.id;

          if (
            typeof account !== "string" || !account ||
            typeof conversation !== "string" || !conversation ||
            typeof messageId !== "string" || !messageId ||
            typeof m.occurred_at !== "string"
          ) continue;

          const id = `line:${account}:${conversation}`;
          const at = m.occurred_at;
          const text = typeof m.body_text === "string"
            ? m.body_text
            : `[${m.message_type ?? "message"}]`;

          let thread = map.get(id);

          if (!thread) {
            thread = {
              id,
              channel: "line",
              contactName: m.line_name || "LINE",
              contactStatus: normalizeContactStatus(m.contact_status),
              contactStatusAt: typeof m.contact_status_at === "string" ? m.contact_status_at : undefined,
              contactStatusEvent: m.contact_status_event === "follow" || m.contact_status_event === "unfollow"
                ? m.contact_status_event
                : null,
              externalAccountId: account,
              externalAccountLabel: typeof m.external_account_label === "string" ? m.external_account_label : undefined,
              subject: conversation,
              preview: text,
              lastAt: at,
              messages: [],
            };

            map.set(id, thread);
          }

          // The photo and sender identity come from the newest evidenced inbound
          // message. An outbound row or a page of old history cannot replace it.
          if (m.direction === "in" && typeof m.line_user_id === "string" &&
              /^U[0-9a-f]{32}$/i.test(m.line_user_id)) {
            thread.lineContactId ??= m.line_user_id;
            const profile = m.lineProfile;
            // A confirmed absence is newer profile information, just like a new URL.
            if (thread.lineContactId === m.line_user_id && profile &&
                typeof profile.observedAt === "string" &&
                (!thread.profilePhotoAt || Date.parse(profile.observedAt) > Date.parse(thread.profilePhotoAt))) {
              thread.profilePhotoAt = profile.observedAt;
              thread.avatarUrl = profile.avatarUrl ?? undefined;
              if (typeof m.line_name === "string" && m.line_name.trim()) thread.contactName = m.line_name;
              thread.profileKnown = true;
            }
          }

          if (!thread.messages.some(x => x.id === messageId)) {
            thread.messages.push({
              id: messageId, at, text,
              evidence: m.evidence,
              media: m.media,
              direction: m.direction === "out" ? "out" : "in"
            });
          }

          if (Date.parse(at) >= Date.parse(thread.lastAt)) {
            thread.lastAt = at;
            thread.preview = text;
          }
        }

        for (const row of data.conversations ?? []) {
          const thread = storedInboxThread(row);
          const existing = map.get(thread.id);
          if (existing) {
            existing.conversationId = thread.conversationId;
            if (existing.contactName === "LINE" && row.contact_name) {
              existing.contactName = row.contact_name;
            }
            if (thread.lastAt > existing.lastAt) {
              existing.lastAt = thread.lastAt;
              existing.preview = thread.preview;
            }
          } else {
            map.set(thread.id, thread);
          }
        }

        for (const thread of (data.legacyThreads ?? []) as InboxThread[]) {
          map.set(thread.id, thread);
        }
        // Gmail live threads (DNA-000236): additive only, namespaces never collide with LINE ids.
        for (const thread of (data.gmailThreads ?? []) as InboxThread[]) {
          if (thread && typeof thread.id === "string" && thread.id.startsWith("gmail:") && !map.has(thread.id)) {
            map.set(thread.id, thread);
          }
        }

        const next = [...map.values()]
          .map(t => ({
            ...t,
            messages: t.messages.sort(
              (a, b) => Date.parse(a.at) - Date.parse(b.at)
            ),
          }))
          .sort(
            (a, b) => Date.parse(b.lastAt) - Date.parse(a.lastAt)
          );

        loaded = true;
        setConversationThreads(next);
        setLineInboxStatus("ready");

        setActiveThread(current => {
          if (!current || current.channel === "system") return current;
          const exact = next.find(t => t.id === current.id);
          const contact = lineContactKey(current);
          const updated = exact ?? (contact ? next.find(t => lineContactKey(t) === contact) : undefined);
          if (!updated) return null;
          const messages = new Map(current.id === updated.id
            ? current.messages.map(message => [message.id, message]) : []);
          updated.messages.forEach(message => messages.set(message.id, message));
          return {
            ...updated,
            messages: [...messages.values()].sort((a, b) => Date.parse(a.at) - Date.parse(b.at)),
          };
        });

      } catch {
        if (alive && !loaded) {
          setConversationThreads([]);
          setActiveThread(null);
          setLineInboxStatus("error");
        }
      } finally {
        busy = false;
        if (dirty && alive) {
          dirty = false;
          void loadInboxConversations();
        }
      }
    }

    const stream = new EventSource("/api/workspace/messages?stream=1");
    const refresh = () => void loadInboxConversations();
    stream.addEventListener("ready", refresh);
    stream.addEventListener("changed", refresh);
    // An account without an OA or a temporarily unavailable subscription can
    // still open the inbox. EventSource reconnects without a DB-reading timer.
    stream.onerror = () => {
      if (!started) refresh();
    };
    return () => {
      alive = false;
      controller.abort();
      stream.close();
    };
  }, [publicPreview, profileEmail]);

  const loadSystemRuns = async () => {
    try {
      const res = await fetch("/api/workspace/system-runs", {
        cache: "no-store",
        credentials: "same-origin",
      });
      if (!res.ok) {
        setSystemRuns([]);
        setSystemRunStatus(res.status === 401 ? "unauthorized" : "error");
        return;
      }
      const data = await res.json();
      setSystemRuns(Array.isArray(data?.runs) ? (data.runs as SystemRun[]) : []);
      setSystemRunStatus("ready");
      setActiveThread((current) => {
        if (!current || current.channel !== "system") return current;
        return threadsFromSystemRuns(Array.isArray(data?.runs) ? (data.runs as SystemRun[]) : [])
          .find((t) => t.id === current.id) ?? current;
      });
    } catch {
      setSystemRuns([]);
      setSystemRunStatus("error");
    }
  };

  useEffect(() => {
    if (publicPreview) {
      setSystemRunStatus("unauthorized");
      return;
    }
    void loadSystemRuns();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [publicPreview]);

  const startSystemRun = async () => {
    if (publicPreview) {
      router.push("/login?next=/workspace");
      return;
    }
    if (startingSystemRun) return;
    setStartingSystemRun(true);
    setSystemRunError(null);
    try {
      const res = await fetch("/api/workspace/system-runs", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(systemMaterial.trim() ? { materialText: systemMaterial.trim() } : {}),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || data?.ok !== true) {
        setSystemRunError(`เริ่มกระบวนการไม่สำเร็จ (HTTP ${res.status})`);
        return;
      }
      setSystemMaterial("");
      const runs = await readSystemRuns();
      setSystemRuns(runs);
      setSystemRunStatus("ready");
      if (typeof data.runId === "string") {
        const created = threadsFromSystemRuns(runs).find(
          (t) => t.id === `system:${data.runId}`,
        );
        if (created) selectThread(created);
      }
    } catch {
      setSystemRunError("เชื่อมต่อระบบบันทึกเหตุการณ์ไม่สำเร็จ");
    } finally {
      setStartingSystemRun(false);
    }
  };

  const readSystemRuns = async (): Promise<SystemRun[]> => {
    const res = await fetch("/api/workspace/system-runs", {
      cache: "no-store",
      credentials: "same-origin",
    });
    if (!res.ok) return [];
    const data = await res.json().catch(() => null);
    return Array.isArray(data?.runs) ? (data.runs as SystemRun[]) : [];
  };

  const systemThreads = useMemo(() => threadsFromSystemRuns(systemRuns), [systemRuns]);

  const profilePhotoStorage = profileConfirmed && profileEmail
    ? `dna.inbox.line-photos.v1:${profileEmail}` : null;
  const [photoCache, setPhotoCache] = useState<{
    scope: string;
    photos: Record<string, HeldLinePhoto>;
  }>();
  const [failedPhotos, setFailedPhotos] = useState<Record<string, string>>({});
  const pendingAvatars = useRef(new Set<string>());
  const attemptedAvatars = useRef(new Set<string>());
  useEffect(() => {
    if (!profilePhotoStorage) return;
    try {
      const raw = sessionStorage.getItem(profilePhotoStorage);
      setPhotoCache({ scope: profilePhotoStorage, photos: raw ? JSON.parse(raw) : {} });
    } catch {
      setPhotoCache({ scope: profilePhotoStorage, photos: {} });
    }
  }, [profilePhotoStorage]);
  useEffect(() => {
    if (!profilePhotoStorage || photoCache?.scope !== profilePhotoStorage) return;
    try {
      sessionStorage.setItem(profilePhotoStorage, JSON.stringify(photoCache.photos));
    } catch {
      // The current photo can still be held in memory.
    }
  }, [photoCache, profilePhotoStorage]);

  useEffect(() => {
    if (!profilePhotoStorage || photoCache?.scope !== profilePhotoStorage) return;
    setPhotoCache(current => {
      if (!current || current.scope !== profilePhotoStorage) return current;
      let photos = current.photos;
      for (const thread of conversationThreads) {
        const contact = lineContactKey(thread);
        const url = thread.avatarUrl ?? null;
        const checkedAt = thread.profilePhotoAt;
        if (!contact || !checkedAt || !Number.isFinite(Date.parse(checkedAt))) continue;
        const held = photos[contact];
        if (held && Date.parse(held.checkedAt) >= Date.parse(checkedAt)) continue;
        if (photos === current.photos) photos = { ...photos };
        photos[contact] = { url, checkedAt };
      }
      return photos === current.photos ? current : { ...current, photos };
    });
  }, [conversationThreads, photoCache?.scope, profilePhotoStorage]);

  const recoverLineAvatar = useCallback(async (thread: InboxThread) => {
    const contact = lineContactKey(thread);
    if (!contact || !profilePhotoStorage) return;
    if (thread.avatarUrl) {
      const failedUrl = thread.avatarUrl;
      setFailedPhotos(current => current[thread.id] === failedUrl ? current : { ...current, [thread.id]: failedUrl });
    }
    const prefix = "legacy-line:";
    const archived = thread.historySource === "legacy_archive" && thread.id.startsWith(prefix);
    const id = archived ? thread.id.slice(prefix.length) : thread.conversationId;
    if (!id) return;
    const attempt = `${profilePhotoStorage}:${contact}:${thread.profilePhotoAt ?? ""}:${thread.avatarUrl ?? ""}`;
    if (pendingAvatars.current.has(contact) || attemptedAvatars.current.has(attempt)) return;
    pendingAvatars.current.add(contact);
    attemptedAvatars.current.add(attempt);
    try {
      const params = new URLSearchParams({ [archived ? "archive_avatar" : "conversation_avatar"]: id });
      const response = await fetch("/api/workspace/messages?" + params, {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!response.ok) return;
      const { avatarUrl, checkedAt } = await response.json();
      if ((avatarUrl !== null && (typeof avatarUrl !== "string" || !avatarUrl.startsWith("https://"))) ||
        avatarUrl === thread.avatarUrl || typeof checkedAt !== "string") return;
      setPhotoCache(current => ({
        scope: profilePhotoStorage,
        photos: {
          ...(current?.scope === profilePhotoStorage ? current.photos : {}),
          [contact]: { url: avatarUrl, checkedAt },
        },
      }));
    } catch {
      // Stored contact photos stay readable during a provider outage.
    } finally {
      pendingAvatars.current.delete(contact);
    }
  }, [profilePhotoStorage]);

  const displayPhoto = useCallback((thread: InboxThread): InboxThread => {
    const contact = lineContactKey(thread);
    const held = contact && photoCache?.scope === profilePhotoStorage ? photoCache?.photos[contact] : undefined;
    const current = currentLinePhoto(thread, held);
    const avatarUrl = current && failedPhotos[thread.id] !== current ? current : undefined;
    return avatarUrl === thread.avatarUrl ? thread : { ...thread, avatarUrl };
  }, [failedPhotos, photoCache, profilePhotoStorage]);

  const threads = useMemo(() => [
    ...conversationThreads.map(displayPhoto),
    ...systemThreads,
  ], [conversationThreads, displayPhoto, systemThreads]);
  const displayedThread = activeThread ? displayPhoto(activeThread) : null;
  // ONE COMPOSER ทุกบทสนทนา: กล่องเดิมตัวเดียวแสดงเสมอ — ถ้าไม่มีสิทธิ์ส่ง ให้ปิดการส่งพร้อมเหตุผล ห้ามซ่อนกล่องและห้ามข้ามการตรวจสิทธิ์เดิม (sendDraft/sendLineFromWorkspace ยังคง guard เดิม)
  // History source and send capability are separate. Legacy-archive history
  // must never disable sending by age/source alone: when the server sent an
  // explicit canSend it decides here (still re-checked at send time by the
  // existing API + gateway gates). Legacy threads without an explicit
  // canSend keep the previous safe behaviour (disabled with the old reason).
  const composerBlockedReason = !activeThread
    ? null
    : activeThread.canSend === true
      ? null
      : activeThread.canSend === false
        ? (activeThread.sendBlockedReason || "ไม่มีสิทธิ์ส่งข้อความในบทสนทนานี้")
        : activeThread.readOnly
          ? "บทสนทนานี้เป็นประวัติที่อ่านอย่างเดียว จึงส่งข้อความไม่ได้"
          : activeThread.channel !== "line"
            ? "บทสนทนานี้ยังไม่รองรับการส่งข้อความจากหน้าจอนี้"
            : null;
  const composerDisabled = Boolean(composerBlockedReason);
  const unreadTotal = useMemo(() => totalUnread(threads, seen), [threads, seen]);
  useEffect(() => { setSeen(readInboxSeen()); }, []);
  const selectThread = (thread: InboxThread) => {
    historyRequest.current?.abort();
    historyRequest.current = null;
    historyCursor.current = null;
    historyScrollAnchor.current = null;
    followLatestRef.current = true;

    setActiveThread(thread);
    if (thread.conversationId) void openInboxHistory(thread);
    if (thread.channel === "line" && !thread.avatarUrl && !thread.profilePhotoAt) void recoverLineAvatar(thread);
    setPanelOpen(false);
    setSeen((prev) => {
      const next = { ...prev, [thread.id]: new Date().toISOString() };
      writeInboxSeen(next);
      return next;
    });
  };

  const isGmailThread = Boolean(activeThread && activeThread.channel === "email" && activeThread.gmail);
  // ── Gmail client (DNA-000240) — thin client of the EXISTING
  // POST /api/workspace/gmail only. Every call is an explicit button/submit
  // action; nothing polls, auto-sends, auto-saves, or processes from a grant.
  const gmailFetchResult = async (action: string, params: Record<string, unknown>) => {
    const res = await fetch("/api/workspace/gmail", {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, params }),
    });
    const data = await res.json().catch(() => null) as { ok?: boolean; error?: string; result?: unknown } | null;
    if (!res.ok || !data?.ok) {
      const code = typeof data?.error === "string" && /^[A-Z_]{1,60}$/.test(data.error) ? data.error : `HTTP_${res.status}`;
      throw new Error(code);
    }
    return data.result;
  };
  const latestGmailMessageId = () => {
    const thread = activeThread;
    if (!thread?.gmail) return null;
    return thread.gmail.messageId;
  };
  const appendGmailSent = (text: string, subject?: string) => {
    setActiveThread((prev) => {
      if (!prev || prev.channel !== "email") return prev;
      const bodyLabel = subject ? `${subject}\n${text}` : text;
      return {
        ...prev,
        messages: [...prev.messages, { id: `gmail-out-${Date.now()}`, at: new Date().toISOString(), text: bodyLabel, direction: "out" }],
        preview: text,
        lastAt: new Date().toISOString(),
      };
    });
  };
  const stageGmailFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setGmailFiles((prev) => [...prev, ...Array.from(files)].slice(0, 10));
  };
  const sendGmailFromComposer = async (text: string) => {
    const thread = activeThread;
    if (!thread?.gmail || thread.canSend !== true) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const attachments = await Promise.all(gmailFiles.map(fileToGmailAttachment));
      const base = { body: text, ...(attachments.length ? { attachments } : {}) };
      let sentId: string | null = null;
      if (gmailComposerMode === "reply") {
        const id = latestGmailMessageId();
        if (!id) throw new Error("GMAIL_MESSAGE_UNAVAILABLE");
        const r = await gmailFetchResult("replyMessage", { id, threadId: thread.gmail.threadId, ...base });
        sentId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
      } else if (gmailComposerMode === "forward") {
        const id = latestGmailMessageId();
        const to = gmailTo.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
        if (!id || to.length === 0) throw new Error("GMAIL_RECIPIENT_REQUIRED");
        const r = await gmailFetchResult("forwardMessage", { id, to, body: text, ...(attachments.length ? { attachments } : {}) });
        sentId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
      } else {
        const to = gmailTo.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
        if (to.length === 0) throw new Error("GMAIL_RECIPIENT_REQUIRED");
        const r = await gmailFetchResult("sendMessage", { to, subject: gmailSubject || undefined, ...base });
        sentId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
      }
      if (gmailComposerMode === "reply") appendGmailSent(text);
      else if (gmailComposerMode === "forward") appendGmailSent(text, gmailSubject || "ส่งต่อ");
      else appendGmailSent(text, gmailSubject || undefined);
      if (sentId) {
        void gmailFetchResult("getMessage", { id: sentId }).then((full) => {
          if (!full || typeof full !== "object") return;
          const msg = gmailFullToInboxMessage(full as Record<string, unknown>);
          if (!msg.text.trim()) return;
          setActiveThread((prev) => {
            if (!prev || prev.channel !== "email") return prev;
            if (prev.messages.some((m) => m.id === msg.id)) return prev;
            return { ...prev, messages: [...prev.messages, msg], preview: msg.text, lastAt: msg.at };
          });
        }).catch(() => null);
      }
      setGmailFiles([]);
      setGmailDraftId(null);
      setGmailTo("");
      setGmailSubject("");
      setGmailStatus("ส่งอีเมลแล้ว");
    } catch (error) {
      setGmailStatus(`ส่งอีเมลไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_SEND_FAILED"}`);
      throw error;
    } finally {
      setGmailBusy(false);
    }
  };
  const saveGmailDraftFromComposer = async () => {
    const thread = activeThread;
    if (!thread?.gmail || thread.canSend !== true) return;
    const text = draft.trim();
    if (!text && gmailFiles.length === 0 && gmailComposerMode !== "new") return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const attachments = await Promise.all(gmailFiles.map(fileToGmailAttachment));
      let draftId: string | null = gmailDraftId;
      if (gmailComposerMode === "reply") {
        const id = latestGmailMessageId();
        if (!id) throw new Error("GMAIL_MESSAGE_UNAVAILABLE");
        if (draftId) {
          await gmailFetchResult("updateDraft", { id: draftId, to: thread.gmail.from ? [thread.gmail.from] : undefined, body: text, subject: /^re:/i.test(thread.subject) ? thread.subject : `Re: ${thread.subject}`, ...(attachments.length ? { attachments } : {}) });
        } else {
          const r = await gmailFetchResult("createDraft", { to: thread.gmail.from ? [thread.gmail.from] : undefined, body: text, subject: /^re:/i.test(thread.subject) ? thread.subject : `Re: ${thread.subject}`, threadId: thread.gmail.threadId, ...(attachments.length ? { attachments } : {}) });
          draftId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
        }
      } else if (gmailComposerMode === "forward") {
        const to = gmailTo.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
        if (to.length === 0) throw new Error("GMAIL_RECIPIENT_REQUIRED");
        if (draftId) {
          await gmailFetchResult("updateDraft", { id: draftId, to, subject: gmailSubject || undefined, body: text, ...(attachments.length ? { attachments } : {}) });
        } else {
          const r = await gmailFetchResult("createDraft", { to, subject: gmailSubject || undefined, body: text, ...(attachments.length ? { attachments } : {}) });
          draftId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
        }
      } else {
        const to = gmailTo.split(/[,;]/).map((s) => s.trim()).filter(Boolean);
        if (to.length === 0) throw new Error("GMAIL_RECIPIENT_REQUIRED");
        if (draftId) {
          await gmailFetchResult("updateDraft", { id: draftId, to, subject: gmailSubject || undefined, body: text, ...(attachments.length ? { attachments } : {}) });
        } else {
          const r = await gmailFetchResult("createDraft", { to, subject: gmailSubject || undefined, body: text, ...(attachments.length ? { attachments } : {}) });
          draftId = (r && typeof r === "object" && typeof (r as Record<string, unknown>).id === "string") ? String((r as Record<string, unknown>).id) : null;
        }
      }
      setGmailDraftId(draftId);
      setGmailStatus(draftId ? `บันทึกฉบับร่างแล้ว (${draftId}) — กดส่งฉบับร่างในเมนู Gmail เพื่อส่ง` : "บันทึกฉบับร่างแล้ว");
    } catch (error) {
      setGmailStatus(`บันทึกฉบับร่างไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_DRAFT_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const loadGmailThreadFull = async () => {
    const thread = activeThread;
    if (!thread?.gmail) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("getThread", { id: thread.gmail.threadId });
      const msgs = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).messages) ? (r as Record<string, unknown>).messages as Array<Record<string, unknown>> : [];
      if (msgs.length) {
        const mapped = msgs.map(gmailFullToInboxMessage);
        setActiveThread((prev) => prev && prev.gmail ? { ...prev, messages: mapped, preview: mapped[mapped.length - 1]?.text ?? prev.preview, lastAt: mapped[mapped.length - 1]?.at ?? prev.lastAt, gmail: { ...prev.gmail, messageId: String(msgs[msgs.length - 1].id ?? prev.gmail.messageId), labelIds: Array.isArray(msgs[msgs.length - 1].labelIds) ? (msgs[msgs.length - 1].labelIds as string[]) : prev.gmail.labelIds } } : prev);
      }
      setGmailStatus(msgs.length ? `อ่านเธรด Gmail แล้ว (${msgs.length} ฉบับ)` : "อ่านเธรด Gmail แล้ว");
    } catch (error) {
      setGmailStatus(`อ่านเธรดไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_THREAD_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailTrashOrRestore = async () => {
    const thread = activeThread;
    if (!thread?.gmail) return;
    if (!window.confirm(thread.gmail.labelIds.includes("TRASH") ? "กู้คืนอีเมลนี้จากถังขยะ?”" : "ย้ายอีเมลนี้ลงถังขยะ? (กู้คืนได้)")) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const inTrash = thread.gmail.labelIds.includes("TRASH");
      await gmailFetchResult(inTrash ? "untrashMessage" : "trashMessage", { id: latestGmailMessageId() });
      setActiveThread((prev) => {
        if (!prev?.gmail) return prev;
        const labelIds = inTrash ? prev.gmail.labelIds.filter((l) => l !== "TRASH") : [...new Set([...prev.gmail.labelIds, "TRASH"])];
        return { ...prev, gmail: { ...prev.gmail, labelIds }, preview: prev.preview };
      });
      setGmailStatus(inTrash ? "กู้คืนจากถังขยะแล้ว" : "ย้ายลงถังขยะแล้ว");
    } catch (error) {
      setGmailStatus(`จัดการถังขยะไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_TRASH_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailMarkReadToggle = async () => {
    const thread = activeThread;
    if (!thread?.gmail) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const isUnread = thread.gmail.labelIds.includes("UNREAD");
      await gmailFetchResult("modifyMessage", { id: latestGmailMessageId(), ...(isUnread ? { removeLabelIds: ["UNREAD"] } : { addLabelIds: ["UNREAD"] }) });
      setActiveThread((prev) => {
        if (!prev?.gmail) return prev;
        const labelIds = isUnread ? prev.gmail.labelIds.filter((l) => l !== "UNREAD") : [...new Set([...prev.gmail.labelIds, "UNREAD"])];
        return { ...prev, gmail: { ...prev.gmail, labelIds } };
      });
      setGmailStatus(isUnread ? "ทำเครื่องหมายว่าอ่านแล้ว" : "ทำเครื่องหมายว่ายังไม่ได้อ่าน");
    } catch (error) {
      setGmailStatus(`เปลี่ยนสถานะอ่านไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_MODIFY_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailLoadLabels = async () => {
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("listLabels", {});
      const labels = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).labels) ? (r as Record<string, unknown>).labels as Array<Record<string, unknown>> : [];
      setGmailLabels(labels.filter((l) => typeof l.id === "string").map((l) => ({ id: String(l.id), name: typeof l.name === "string" ? l.name : String(l.id) })));
      setGmailStatus(labels.length ? `ป้ายกำกับ ${labels.length} รายการ` : "ยังไม่มีป้ายกำกับ");
    } catch (error) {
      setGmailStatus(`อ่านป้ายกำกับไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_LABELS_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailToggleLabel = async (labelId: string) => {
    const thread = activeThread;
    if (!thread?.gmail) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const has = thread.gmail.labelIds.includes(labelId);
      await gmailFetchResult("modifyMessage", { id: latestGmailMessageId(), ...(has ? { removeLabelIds: [labelId] } : { addLabelIds: [labelId] }) });
      setActiveThread((prev) => {
        if (!prev?.gmail) return prev;
        const labelIds = has ? prev.gmail.labelIds.filter((l) => l !== labelId) : [...new Set([...prev.gmail.labelIds, labelId])];
        return { ...prev, gmail: { ...prev.gmail, labelIds } };
      });
      setGmailStatus(has ? "ถอดป้ายกำกับแล้ว" : "ติดป้ายกำกับแล้ว");
    } catch (error) {
      setGmailStatus(`จัดการป้ายกำกับไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_LABEL_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailCreateLabel = async () => {
    const name = gmailLabelName.trim();
    if (!name) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      await gmailFetchResult("createLabel", { name });
      setGmailLabelName("");
      setGmailStatus(`สร้างป้าย “${name}” แล้ว`);
      await gmailLoadLabels();
    } catch (error) {
      setGmailStatus(`สร้างป้ายไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_LABEL_CREATE_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailDeleteLabel = async (labelId: string) => {
    if (!window.confirm("ลบป้ายกำกับนี้? (ลบเฉพาะป้าย ไม่ใช่อีเมล)")) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      await gmailFetchResult("deleteLabel", { id: labelId });
      setGmailLabels((prev) => prev.filter((l) => l.id !== labelId));
      setGmailStatus("ลบป้ายกำกับแล้ว");
    } catch (error) {
      setGmailStatus(`ลบป้ายไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_LABEL_DELETE_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailDownloadAttachment = async (message: InboxMessage, att: NonNullable<InboxMessage["attachments"]>[number]) => {
    const gmailMessageId = message.id.startsWith("gmail:") ? message.id.slice("gmail:".length) : (activeThread?.gmail?.messageId ?? "");
    if (!gmailMessageId) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("getAttachment", { messageId: gmailMessageId, attachmentId: att.attachmentId });
      const data = r && typeof r === "object" ? String((r as Record<string, unknown>).data ?? "") : "";
      if (!data) throw new Error("GMAIL_ATTACHMENT_EMPTY");
      const b64 = data.replace(/-/g, "+").replace(/_/g, "/");
      const binary = atob(b64);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const blob = new Blob([bytes], { type: att.mimeType || "application/octet-stream" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = att.filename || "attachment";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setGmailStatus(`ดาวน์โหลดไฟล์แนบไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_ATTACHMENT_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailSendSavedDraft = async () => {
    if (!gmailDraftId) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      await gmailFetchResult("sendDraft", { id: gmailDraftId });
      setGmailDraftId(null);
      setGmailFiles([]);
      setGmailStatus("ส่งฉบับร่างแล้ว");
    } catch (error) {
      setGmailStatus(`ส่งฉบับร่างไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_DRAFT_SEND_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailDeleteSavedDraft = async () => {
    if (!gmailDraftId) return;
    if (!window.confirm("ลบฉบับร่างนี้ถาวร? (เฉพาะร่าง)")) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      await gmailFetchResult("deleteDraft", { id: gmailDraftId });
      setGmailDraftId(null);
      setGmailStatus("ลบฉบับร่างแล้ว");
    } catch (error) {
      setGmailStatus(`ลบฉบับร่างไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_DRAFT_DELETE_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailListDrafts = async () => {
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("listDrafts", {});
      const drafts = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).drafts) ? (r as Record<string, unknown>).drafts as Array<Record<string, unknown>> : [];
      setGmailStatus(drafts.length ? `ฉบับร่างในกล่องจดหมาย: ${drafts.length} ฉบับ — กดอ่านฉบับร่างเพื่อโหลดฉบับล่าสุด` : "ไม่มีฉบับร่างใน Gmail");
      const first = drafts[0];
      if (first && typeof first.id === "string") setGmailDraftId(String(first.id));
    } catch (error) {
      setGmailStatus(`อ่านรายการฉบับร่างไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_DRAFTS_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailLoadDraft = async () => {
    if (!gmailDraftId) return;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("getDraft", { id: gmailDraftId });
      const msg = r && typeof r === "object" ? (r as Record<string, unknown>).message as Record<string, unknown> | undefined : undefined;
      if (msg) {
        const mapped = gmailFullToInboxMessage(msg);
        setDraft(mapped.text);
        const payload = msg.payload && typeof msg.payload === "object" ? (msg.payload as Record<string, unknown>) : null;
        setGmailTo(gmailHeaderOf(payload, "To"));
        setGmailSubject(gmailHeaderOf(payload, "Subject"));
      }
      setGmailStatus("อ่านฉบับร่างแล้ว");
    } catch (error) {
      setGmailStatus(`อ่านฉบับร่างไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_DRAFT_LOAD_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailMailboxTools = async (action: "getProfile" | "watchMailbox" | "stopWatch") => {
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult(action, {});
      const rec = r && typeof r === "object" ? (r as Record<string, unknown>) : {};
      if (action === "getProfile") setGmailStatus(`โปรไฟล์กล่องจดหมาย: อีเมล ${String(rec.emailAddress ?? "-")} · ข้อความทั้งหมด ${String(rec.messagesTotal ?? "-")} · เธรด ${String(rec.threadsTotal ?? "-")}`);
      else if (action === "watchMailbox") setGmailStatus(rec.watch_saved ? "เริ่มติดตามกล่องจดหมายแล้ว" : "เริ่มติดตามกล่องจดหมายแล้ว");
      else setGmailStatus("หยุดติดตามกล่องจดหมายแล้ว");
    } catch (error) {
      setGmailStatus(`ดำเนินการไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_MAILBOX_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailSearchInbox = async () => {
    const q = gmailSubject.trim() || draft.trim();
    if (!q) { setGmailStatus("พิมพ์คำค้นในช่องค้นหา Gmail หรือหัวข้อก่อน"); return; }
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("listMessages", { q, maxResults: 20 });
      const msgs = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).messages) ? (r as Record<string, unknown>).messages as Array<Record<string, unknown>> : [];
      setGmailStatus(msgs.length ? `ผลค้นหา Gmail: ${msgs.length} ฉบับ — เปิดเธรดจากรายการในกล่องข้อความหลัก` : "ไม่พบอีเมลตามคำค้น");
    } catch (error) {
      setGmailStatus(`ค้นหาไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_SEARCH_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailListThreads = async () => {
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const r = await gmailFetchResult("listThreads", { maxResults: 20 });
      const threads = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).threads) ? (r as Record<string, unknown>).threads as Array<Record<string, unknown>> : [];
      setGmailStatus(threads.length ? `เธรด Gmail: ${threads.length} รายการ — โหลดรายการหลักใหม่อัตโนมัติเมื่อกลับไปกล่องข้อความ` : "ไม่มีเธรด Gmail");
    } catch (error) {
      setGmailStatus(`อ่านรายการเธรดไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_THREADS_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const gmailSyncHistory = async () => {
    const thread = activeThread;
    setGmailBusy(true);
    setGmailStatus(null);
    try {
      const profile = await gmailFetchResult("getProfile", {});
      const historyId = profile && typeof profile === "object" ? String((profile as Record<string, unknown>).historyId ?? "") : "";
      if (!historyId) throw new Error("GMAIL_HISTORY_ID_UNAVAILABLE");
      if (!thread?.gmail) { setGmailStatus("เลือกเธรด Gmail ก่อนจึงจะตรวจประวัติการเปลี่ยนแปลงได้"); return; }
      const r = await gmailFetchResult("listHistory", { startHistoryId: historyId });
      const hist = r && typeof r === "object" && Array.isArray((r as Record<string, unknown>).history) ? (r as Record<string, unknown>).history as Array<unknown> : [];
      setGmailStatus(hist.length ? `การเปลี่ยนแปลงล่าสุด: ${hist.length} รายการ` : "ไม่มีการเปลี่ยนแปลงใหม่จากจุดปัจจุบัน");
    } catch (error) {
      setGmailStatus(`ตรวจประวัติไม่สำเร็จ: ${error instanceof Error ? error.message : "GMAIL_HISTORY_FAILED"}`);
    } finally {
      setGmailBusy(false);
    }
  };
  const sendLineFromWorkspace = async (text: string) => {
    if (!activeThread || activeThread.channel !== "line") return;
    if (activeThread.canSend === false) return;
    if (activeThread.canSend === undefined && activeThread.readOnly) return;
    if (activeThread.canSend === undefined && activeThread.historySource === "legacy_archive") return;
    const isLegacyArchive = activeThread.historySource === "legacy_archive" || activeThread.id.startsWith("legacy-line:");
    const parts = activeThread.id.split(":");
    let externalAccountId: string;
    let conversationId = "";
    let legacyContactUserId = "";
    if (isLegacyArchive) {
      // Reuse the existing thread/OA/contact identity only. No new canonical
      // conversation is created here or in the archive reader; the send API
      // re-verifies ownership, archived inbound evidence, and permission
      // before calling the existing LINE send gateway.
      externalAccountId = activeThread.externalAccountId ?? "";
      legacyContactUserId = activeThread.lineContactId ?? "";
      if (!externalAccountId || !/^U[0-9a-f]{32}$/i.test(legacyContactUserId)) return;
    } else {
      // id format: line:<externalAccountId>:<conversationId>
      if (parts.length < 3 || parts[0] !== "line") return;
      externalAccountId = parts[1];
      conversationId = parts.slice(2).join(":");
    }
    setSendingLine(true);
    try {
      const res = await fetch("/api/workspace/send", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(isLegacyArchive
          ? { externalAccountId, legacyContactUserId, text }
          : { conversationId, externalAccountId, text }),
      });
      if (!res.ok) {
        const result = await res.json().catch(() => null);
        const code = result?.error;
        const safeCode = typeof code === "string" &&
          /^[A-Z_]{1,60}$/.test(code)
          ? code : "PROVIDER_ERROR";
        throw new Error(`HTTP ${res.status} | ${safeCode}`);
      }
      // optimistic append to thread messages
      setActiveThread((prev) => {
        if (!prev || prev.id !== activeThread.id) return prev;
        return {
          ...prev,
          messages: [...prev.messages, { id: `out-${Date.now()}`, at: new Date().toISOString(), text, direction: "out" }],
          preview: text,
          lastAt: new Date().toISOString(),
        };
      });
    } finally {
      setSendingLine(false);
    }
  };
  // สถานะหน้าจอ (Directive §2): แยก EMPTY/UNAUTHORIZED/ERROR/LOADING/NOT CONNECTED
  type ScreenStatus = "loading" | "unauthorized" | "forbidden" | "error" | "not-connected" | "ready";
  const [workspaceStatus, setWorkspaceStatus] = useState<ScreenStatus>("loading");
  const screenStatus = accountProfile === undefined ? workspaceStatus
    : accountProfile ? "ready" : "unauthorized";
  const [pluginData, setPluginData] = useState<{ id: string; name: string; status: string }[] | null>(null);
  // การเงิน + ทรัพยากร — ข้อมูลจริงจาก API เดิมของ DNA OS (ไม่คำนวณซ้ำใน UI)
  const [financeData, setFinanceData] = useState<{ revenueGross: number; outstandingDebt: number; unverifiedSlips: number } | null>(null);
  const [resourceData, setResourceData] = useState<{ pits: number; materialTypes: number } | null>(null);
  const [financeStatus, setFinanceStatus] = useState<"loading" | "unauthorized" | "forbidden" | "error" | "ready">("loading");
  const [resourceStatus, setResourceStatus] = useState<"loading" | "unauthorized" | "forbidden" | "error" | "ready">("loading");
  const [pluginStatus, setPluginStatus] = useState<ScreenStatus>("loading");
  const [sending, setSending] = useState(false);
  const [activeExecutionEvents, setActiveExecutionEvents] = useState<ChatExecutionEvent[]>([]);
  const [uploading, setUploading] = useState(false);
  // เสียงตอบ (ยุบมาจากเลขาส่วนตัวเดิม) — voiceRef ใช้ใน realtime effect ที่ mount ครั้งเดียว
  const [voiceOn, setVoiceOn] = useState(false);
  const voiceRef = useRef(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  const toggleMicrophone = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      return;
    }

    const Recognition =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!Recognition) {
      alert("เบราว์เซอร์นี้ไม่รองรับการแปลงเสียงเป็นข้อความ");
      return;
    }

    const recognition = new Recognition();
    recognition.lang = "th-TH";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event: any) => {
      let text = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          text += event.results[i][0].transcript + " ";
        }
      }
      if (text.trim()) {
        setDraft(prev => (prev + " " + text).trim());
      }
    };

    recognition.onstart = () => setListening(true);

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognition.onerror = (event: any) => {
      console.error("[DNA OS STT]", event.error);
      setListening(false);
      recognitionRef.current = null;
      alert("ระบบรับเสียง: " + event.error);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (error) {
      recognitionRef.current = null;
      setListening(false);
      console.error("[DNA OS STT]", error);
    }
  };

  voiceRef.current = voiceOn;
  const resultScrollRef = useRef<HTMLDivElement>(null);
  const followLatestRef = useRef(true);
  const [showScrollDown, setShowScrollDown] = useState(false);

  const handleResultScroll = () => {
    const el = resultScrollRef.current;
    if (!el) return;

    const remaining =
      el.scrollHeight - el.scrollTop - el.clientHeight;

    const nearBottom = remaining <= 48;
    followLatestRef.current = nearBottom;
    setShowScrollDown(!nearBottom);
  };

  const handleThreadScroll = () => {
    handleResultScroll();
    const el = resultScrollRef.current;
    const cursor = historyCursor.current;
    if (!el || !activeThread || !cursor || historyRequest.current || historyScrollAnchor.current) return;
    if (el.scrollHeight > el.clientHeight && el.scrollTop <= 80 && !followLatestRef.current) {
      void openInboxHistory(activeThread, cursor);
    }
  };

  const scrollToLatest = () => {
    const el = resultScrollRef.current;
    if (!el) return;

    followLatestRef.current = true;
    el.scrollTo({
      top: el.scrollHeight,
      behavior: "smooth"
    });
  };

  useEffect(() => {
    const el = resultScrollRef.current;
    if (!el) return;

    const frame = requestAnimationFrame(() => {
      const anchor = historyScrollAnchor.current;
      if (anchor?.threadId === activeThread?.id && anchor) {
        historyScrollAnchor.current = null;
        el.scrollTop = anchor.top + (el.scrollHeight - anchor.height);
      } else if (followLatestRef.current) {
        el.scrollTop = el.scrollHeight;
      }
      handleResultScroll();
    });

    return () => cancelAnimationFrame(frame);
  }, [messages, activeExecutionEvents, activeThread]);

  const msgSeq = useRef(0);
  const pushMsg = (
    role: "user" | "ai" | "system",
    text: string,
    extra?: {
      result?: ChatResult;
      confirm?: { action: string; token: string };
      docHtml?: string;
      flexPreview?: unknown;
      executionEvents?: ChatExecutionEvent[];
    },
  ) => {
    msgSeq.current += 1;
    setMessages((m) => [...m, { id: msgSeq.current, role, text, ...extra }]);
  };

  // Escape ปิดเมนูแนบไฟล์ของกล่องสนทนา
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setAttachOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Legacy embedded frames still use their existing organization context.
  useEffect(() => {
    if (accountProfile !== undefined) return;
    const controller = new AbortController();
    fetch("/api/workspace/org-context", { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        if (res.ok) setWorkspaceStatus("ready");
        else if (res.status === 401) setWorkspaceStatus("unauthorized");
        else if (res.status === 403) setWorkspaceStatus("not-connected");
        else setWorkspaceStatus("error");
      })
      .catch(() => {
        if (!controller.signal.aborted) setWorkspaceStatus("error");
      });
    return () => controller.abort();
  }, [accountProfile]);

  /** เปิด file picker เดียวของกล่องสนทนา — accept เปลี่ยนตามเมนูที่เลือกในปุ่ม + */
  const pickFiles = (accept: string) => {
    setAttachOpen(false);
    if (publicPreview) {
      router.push("/login?next=/workspace");
      return;
    }
    if (!fileRef.current) return;
    fileRef.current.accept = accept;
    fileRef.current.click();
  };

  // textarea → /api/chat จริง (route เดิม = runCognitivePipeline · เดียวกับที่
  // relationships runCommand เรียก). sessionKey คงที่ของ shell ตัวนี้เพื่อให้
  // memory แยกจาก relationship อื่น (อุบัติการณ์ singleton 2026-07-31 ที่
  // cognitive/memory/session.ts) · ไม่มี knownCustomerId — shell ไม่รู้ลูกค้า
  const sendDraft = async () => {
    const text = draft.trim();
    if (!text || sending || sendingLine) return;
    if (screenStatus === "unauthorized") {
      router.push("/login?next=/workspace");
      return;
    }
    if (activeThread) {
      if (composerDisabled) return;
      if (activeThread.channel === "email" && activeThread.gmail) {
        try {
          await sendGmailFromComposer(text);
          setDraft(current => current === text ? "" : current);
        } catch (error) {
          window.alert(error instanceof Error
            ? error.message : "GMAIL_SEND_FAILED");
        }
        return;
      }
      if (activeThread.channel !== "line") return;
      try {
        await sendLineFromWorkspace(text);
        setDraft(current => current === text ? "" : current);
      } catch (error) {
        window.alert(error instanceof Error
          ? error.message : "LINE_SEND_FAILED");
      }
      return;
    }
    setDraft("");
    setSending(true);
    setActiveExecutionEvents([]);
    pushMsg("user", text);
    const receivedEvents: ChatExecutionEvent[] = [];
    try {
      // Workspace commands always use authenticated business chat. Sending a
      // LINE message remains an explicit action in the Messages surface.
      const body: Record<string, unknown> = {
        message: text,
        sessionKey: composerContext?.sessionKey || "workspace-shell",
      };
      if (composerContext?.knownCustomerId) body.knownCustomerId = composerContext.knownCustomerId;
      if (composerContext?.knownCustomerName) body.knownCustomerName = composerContext.knownCustomerName;
      // BATCH 12 — owner runtime context: current relationship + open
      // document travel as their own fields (UI context, never identity).
      if (composerContext?.relationshipId) body.relationshipId = composerContext.relationshipId;
      if (composerContext?.documentContext) body.documentContext = composerContext.documentContext;
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "text/event-stream" },
        body: JSON.stringify(body),
      });
      const data = res.headers.get("content-type")?.includes("text/event-stream")
        ? await readChatEventStream(res, (event) => {
            receivedEvents.push(event);
            setActiveExecutionEvents([...receivedEvents]);
          })
        : await res.json().catch(() => null);
      if (
        data &&
        typeof data.result === "object" &&
        data.result !== null &&
        "type" in data.result &&
        data.result.type === "error"
      ) {
        const errorResult = data.result as Extract<ChatResult, { type: "error" }>;
        pushMsg("system", errorResult.message, {
          result: errorResult,
          executionEvents: receivedEvents,
        });
      } else if (res.ok && data) {
        // ── client-only side effects (thin executor — central dispatcher ใน
        //    cognitive/pipeline ตัดสินใจเองว่าคำสั่งไหนใช้แบบไหน · ยุบมาจาก
        //    เลขาส่วนตัวเดิมตัวเดียว ไม่มี matcher ซ้ำในหน้าจอ) ──
        if (data.back) {
          pushMsg("ai", String(data.text ?? "ย้อนกลับให้แล้วครับ"), { executionEvents: receivedEvents });
          router.back();
          return;
        }
        if (data.window_action) {
          await performWindowAction(data.window_action as "minimize" | "maximize" | "close");
          pushMsg("ai", String(data.text ?? "รับทราบครับ"), { executionEvents: receivedEvents });
          return;
        }
        if (data.external_url) {
          window.open(String(data.external_url), "_blank");
          pushMsg("ai", String(data.text ?? "เปิดให้แล้วครับ"), { executionEvents: receivedEvents });
          return;
        }
        if (data.screen_vision) {
          pushMsg("ai", String(data.text ?? "กำลังอ่านหน้าจอให้ครับ..."), { executionEvents: receivedEvents });
          const vision = await performScreenVision(
            typeof data.screen_vision_goal === "string" ? data.screen_vision_goal : undefined,
          );
          pushMsg("ai", vision);
          if (voiceOn) speak(vision);
          return;
        }
        if (data.open_app) {
          pushMsg("ai", await performOpenApp(String(data.open_app)), { executionEvents: receivedEvents });
          return;
        }
        if (data.line_copilot) {
          pushMsg("ai", String(data.text ?? "กำลังเปิด LINE และอ่านแชทให้ครับ..."));
          const copilot = await performLineCopilot();
          if (copilot) {
            const blocks = copilot.sections?.length ? sectionsToBlocks(copilot.sections) : [];
            pushMsg("ai", copilot.text, {
              executionEvents: receivedEvents,
              ...(copilot.confirmToken
                ? { confirm: { action: copilot.confirmAction ?? "", token: copilot.confirmToken } }
                : {}),
              ...(blocks.length ? { result: { type: "sections", blocks } as ChatResult } : {}),
            });
            if (voiceOn) speak(copilot.text);
          }
          return;
        }

        const result: ChatResult | undefined = data.result;
        // CONNECTION FIX (2026-12-11): `sections` คือผลแบบ structured ของ
        // BusinessDisplayRenderer (ChatResultView case "sections" ด้านล่าง) —
        // เดิมถูกนับเป็น "ไม่ structured" ทำให้ text กลายเป็น JSON.stringify(data)
        // และแสดง Raw JSON ทับ UI ทั้งที่ server ส่ง text:"" มาตามสัญญา
        const structured = !!result && !["text", "confirmation"].includes(result.type);
        const text = structured
          ? ""
          : typeof data.text === "string" && data.text
            ? data.text
            : result && result.type === "text"
              ? result.text
              : JSON.stringify(data);
        pushMsg("ai", text, {
          ...(result ? { result } : {}),
          ...(data.confirm_token
            ? { confirm: { action: String(data.confirm_action ?? ""), token: String(data.confirm_token) } }
            : {}),
          ...(data.doc_html ? { docHtml: String(data.doc_html) } : {}),
          ...(data.flex_preview ? { flexPreview: data.flex_preview } : {}),
          executionEvents: receivedEvents,
        });
        // เสียงตอบ (voiceOn) — พูดข้อความตอบจริง ไม่พูด structured ที่ไม่มี text
        if (voiceOn && typeof data.text === "string" && data.text) speak(String(data.text));
        // navigate_url = contract ของ pipeline ที่ตอบ "เปิดหน้าให้แล้วครับ"
        // — route ที่ server รู้จักเท่านั้น (ตัวเดียวกับ navigation intercept)
        if (data.navigate_url) router.push(String(data.navigate_url));
      } else {
        const message = `ส่งคำสั่งไม่สำเร็จ: ${data?.error ?? data?.text ?? `HTTP ${res.status}`}`;
        pushMsg("system", message, {
          result: { type: "error", message },
          executionEvents: receivedEvents,
        });
      }
    } catch {
      const message = "ติดต่อ /api/chat ไม่สำเร็จ ลองใหม่อีกครั้งครับ";
      pushMsg("system", message, {
        result: { type: "error", message },
        executionEvents: receivedEvents,
      });
    } finally {
      setActiveExecutionEvents([]);
      setSending(false);
    }
  };

  // แนบไฟล์ → /api/admin/upload จริง (route เดิม = bucket attachments · ไม่ส่ง
  // documentId → ลงโฟลเดอร์ unfiled — หน้าจอเดียวกับที่ relationships เรียก)
  const uploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0 || uploading) return;
    if (publicPreview) {
      router.push("/login?next=/workspace");
      return;
    }
    if (activeThread && activeThread.channel === "email" && activeThread.gmail) {
      await stageGmailFiles(files);
      if (fileRef.current) fileRef.current.value = "";
      return;
    }
    for (const file of Array.from(files)) {
      pushMsg("user", `📎 แนบไฟล์ ${file.name}`);
      setUploading(true);
      try {
        const formData = new FormData();
        formData.append("file", file);
        // มี entity → ลงโฟลเดอร์ของ entity (documentId เดิมของ route upload) · ไม่มี → unfiled
        if (composerContext?.documentId) formData.append("documentId", composerContext.documentId);
        const res = await fetch("/api/admin/upload", { method: "POST", body: formData });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.path) {
          // FILE/IMAGE RESULT (spec §5) — ชนิดไฟล์จริงจาก upload response
          const isImage = String(data.type ?? "").startsWith("image/");
          pushMsg("ai", `📎 อัปโหลด ${data.name} แล้ว`, {
            result: {
              type: isImage ? "image" : "file",
              name: String(data.name ?? file.name),
              path: String(data.path),
              mime: String(data.type ?? ""),
              size: Number(data.size ?? file.size),
            },
          });
        } else {
          const message = `แนบไฟล์ไม่สำเร็จ: ${data?.error ?? `HTTP ${res.status}`}`;
          pushMsg("system", message, { result: { type: "error", message } });
        }
      } catch {
        const message = "แนบไฟล์ไม่สำเร็จ ลองใหม่อีกครั้งครับ";
        pushMsg("system", message, { result: { type: "error", message } });
      } finally {
        setUploading(false);
      }
    }
    if (fileRef.current) fileRef.current.value = "";
  };

  // pattern เดิมจาก relationships (openHtmlDocument) — เปิด doc_html จริง
  // จาก cognitive/executor ในแท็บใหม่ด้วย blob URL (revoke ตอนโหลดเสร็จ)
  // openHtmlDocument = module scope ด้านล่าง (pure — เปิด blob แท็บใหม่)

  // เส้น "ยืนยันงาน/เอกสาร" → POST /api/chat/confirm (route เดิม: Rule-72
  // preview_token → dispatchAction mode=execute → ผล {ok,error,line_send_error})
  const confirmMsg = async (id: number, action: string, token: string) => {
    setMessages((m) => m.map((x) => (x.id === id && x.confirm ? { ...x, confirm: { ...x.confirm, busy: true } } : x)));
    try {
      const res = await fetch("/api/chat/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, preview_token: token }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.ok) {
        pushMsg("system", data.line_send_error ? `ยืนยันแล้ว แต่ส่ง LINE ไม่สำเร็จ: ${data.line_send_error}` : "✅ ยืนยันสำเร็จ");
      } else {
        pushMsg("system", `ยืนยันไม่สำเร็จ: ${data?.error ?? data?.line_send_error ?? `HTTP ${res.status}`}`);
      }
    } catch {
      pushMsg("system", "เชื่อมต่อไม่สำเร็จ ลองใหม่อีกครั้งครับ");
    } finally {
      setMessages((m) => m.map((x) => (x.id === id ? { ...x, confirm: undefined } : x)));
    }
  };

  return (
    <div id="dna-frame" aria-label="โครงหน้าจอ DNA OS">
      <style>{FRAME_CSS}</style>
      {/* Tooltip มาตรฐานกลางชุดเดียว — ใช้กับไอคอนทุกตำแหน่งใน Workspace */}
      <TooltipLayer />

      {/* ONE SURFACE (B): permanent header "DNA OS · พื้นที่ทำงาน" + note ถูกถอด —
          หน้าเริ่มต้น = canvas โล่งตาม Owner reference · ปุ่มควบคุมทั้งหมดอยู่ที่ขอบจอ
          มุมซ้ายบน = กล่องข้อความ · มุมขวาบน = คำสั่ง (Ellipsis) ·
          กึ่งกลางซ้าย = แถบพับ Plugin/Settings (2026-12-02) */}

      {/* มุมซ้ายบน: กล่องข้อความ — เปิด Sidebar ซ้าย (ทุกช่องทางรวมกัน) */}
      <button
        className="corner left"
        onClick={() => {
          setSettingsOpen(false);
          setBusinessOpen(false);
          setPanelOpen(!panelIsOpen);
        }}
        aria-expanded={panelIsOpen}
        aria-label="เปิดกล่องข้อความทุกช่องทาง"
        data-tooltip="ข้อความและเหตุการณ์"
        data-tooltip-pos="bottom"
      >
        <MessagesSquare />
        {unreadTotal > 0 && (
          <span className="corner-badge" aria-hidden="true">
            {unreadTotal > 99 ? "99+" : unreadTotal}
          </span>
        )}
      </button>

      {/* มุมขวาบน: การตั้งค่า (เฟือง) — เปิด Sidebar ขวา 8 หมวด */}
      <button
        className="corner right"
        aria-expanded={settingsOpen}
        onClick={() => {
          setPanelOpen(false);
          setBusinessOpen(false);
          setSettingsOpen((v) => !v);
        }}
        aria-label="เปิดการตั้งค่าและจัดการ"
        data-tooltip="ตั้งค่าบัญชีและสิทธิ์"
        data-tooltip-pos="left"
      >
        {accountAvatar && accountAvatar.email === profileEmail ? (
          <img
            src={accountAvatar.url}
            alt="รูปโปรไฟล์"
            onError={() => setAccountAvatar(null)}
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              objectFit: "cover"
            }}
          />
        ) : (
          <AccountAvatarIcon />
        )}
      </button>

      {/* มุมขวาบนถัดลงมา: ฝั่งขวา — ข้อมูลเจ้าของธุรกิจ */}
      <button
        className="corner right business"
        aria-expanded={businessOpen}
        onClick={() => {
          setPanelOpen(false);
          setSettingsOpen(false);
          setBusinessOpen((v) => !v);
        }}
        aria-label="เปิดข้อมูลธุรกิจ ทรัพยากร ราคา เอกสาร การเงิน และการขนส่ง"
        data-tooltip="ธุรกิจของฉัน"
        data-tooltip-pos="left"
      >
        <Building2 />
      </button>

      <button
        type="button"
        className="corner right dna-network-icon"
        aria-label="เครือข่าย DNA OS"
        aria-disabled="true"
        data-tooltip="เครือข่าย DNA OS"
        data-tooltip-pos="left"
      >
        <DnaNetworkGlobe />
      </button>


      {/* กึ่งกลางซ้าย: ราง Plugin / คำสั่งงาน — ไอคอนมองเห็นได้ตลอดเวลา */}
      <div className={`side-rail${railOpen ? " side-rail--open" : ""}`} aria-label="เครื่องมือและคำสั่งของพื้นที่ทำงาน">
        <button
          type="button"
          className="rail-item"
          aria-label="เชื่อมต่อ"
          data-tooltip="เชื่อมต่อ"
          data-tooltip-pos="right"
          onClick={() => router.push("/workspace/plugins")}
        >
          <Plug />{railOpen && <span>เชื่อมต่อ</span>}
        </button>
        {/* ประวัติการใช้งานและปริมาณทรัพยากร (ไอคอนนาฬิกา) */}
        <button
          type="button"
          className="rail-item"
          aria-label="ประวัติการใช้งาน"
          data-tooltip="ประวัติการใช้งาน"
          data-tooltip-pos="right"
          onClick={() => { setPanelOpen(false); router.push("/workspace/usage"); }}
        >
          <Clock />{railOpen && <span>ประวัติการใช้งาน</span>}
        </button>
        {railOpen && accountProfile === undefined && (
          <>
            <div className="rail-divider" />
            <div className="rail-extra"><OrgContextControl /></div>
          </>
        )}
        <div className="rail-divider" />
        <button
          type="button"
          className="rail-toggle"
          aria-expanded={railOpen}
          aria-label={railOpen ? "พับรางเครื่องมือ" : "กางรางเครื่องมือ"}
          data-tooltip={railOpen ? "พับแถบเครื่องมือ" : "เปิดแถบเครื่องมือ"}
          data-tooltip-pos="right"
          onClick={() => setRailOpen((v) => !v)}
        >
          {railOpen ? <ChevronLeft /> : <ChevronRight />}
        </button>
      </div>

      {/* Sidebar ซ้าย: กล่องข้อความทุกช่องทาง (พับได้ — Workspace เดียวกัน) */}
      {panelIsOpen && (
        <InboxSidebar
          status={lineInboxStatus}
          threads={threads}
          seen={seen}
          activeId={activeThread?.id ?? null}
          onSelect={selectThread}
          onAvatarError={recoverLineAvatar}
          onClose={() => setPanelOpen(false)}
          extra={messagePanel}
          systemAction={
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void startSystemRun();
              }}
              style={{ display: "flex", flexDirection: "column", gap: 6, padding: "10px 12px", borderBottom: "1px solid #e4e4e4" }}
            >
              <p className="note" style={{ margin: 0 }}>
                เริ่มกระบวนการจริงจากเหตุการณ์คำขอล่าสุด แล้วบันทึกทุกขั้นเป็นข้อความ
                (ตรวจสอบเท่านั้น — ไม่ส่งและไม่ออกเอกสารจริง)
              </p>
              <input
                aria-label="ระบุวัสดุเมื่อคำขอเดิมไม่ชัด"
                placeholder="วัสดุ เช่น ทรายละเอียด (ถ้าคำขอเดิมไม่ชัด)"
                value={systemMaterial}
                onChange={(e) => setSystemMaterial(e.target.value)}
                disabled={startingSystemRun || systemRunStatus !== "ready"}
                style={{ minHeight: 36, padding: "6px 8px", border: "1px solid #d4d4d4", borderRadius: 8 }}
              />
              <button
                type="submit"
                className="sb-primary"
                disabled={startingSystemRun || systemRunStatus !== "ready"}
              >
                {startingSystemRun ? "กำลังประมวลผล..." : "เริ่มกระบวนการจริง"}
              </button>
              {systemRunStatus === "unauthorized" && <p className="note">เข้าสู่ระบบก่อนเริ่มกระบวนการ</p>}
              {systemRunStatus === "error" && <p className="note">อ่านบันทึกเหตุการณ์ของระบบไม่สำเร็จ</p>}
              {systemRunError && <p className="note" style={{ color: "#b42318" }}>{systemRunError}</p>}
            </form>
          }
        />
      )}

      {/* Sidebar ขวา: ข้อมูลเจ้าของธุรกิจ (พับได้ — Workspace เดียวกัน) */}
      {businessOpen && <BusinessSidebar onClose={() => setBusinessOpen(false)} />}

      {/* Sidebar ขวา: การตั้งค่าและจัดการ (พับได้ — Workspace เดียวกัน) */}
      {settingsOpen && <SettingsSidebar onClose={() => setSettingsOpen(false)} profile={accountProfile} />}

      <section
        className={activeThread ? "stage" : children ? "stage stage--bleed" : messages.length === 0 ? "stage stage--idle" : "stage"}
        data-screen="work"
      >


        <div className={children ? "content content--fill" : "content"} aria-live="polite">
          {activeThread ? (
            <ThreadConversation
              scrollRef={resultScrollRef}
              onScroll={handleThreadScroll}
              thread={displayedThread ?? activeThread}
              onAvatarError={recoverLineAvatar}
              onBack={() => {
                historyRequest.current?.abort();
                historyRequest.current = null;
                historyScrollAnchor.current = null;
                setActiveThread(null);
              }}
              onSend={activeThread.channel === "email" && activeThread.gmail ? sendGmailFromComposer : sendLineFromWorkspace}
              sending={activeThread.channel === "email" ? gmailBusy : sendingLine}
              onAttachmentDownload={activeThread.channel === "email" ? gmailDownloadAttachment : undefined}
              footer={activeThread.channel === "email" && activeThread.gmail ? (
                <div style={{ borderTop: "1px solid var(--line)", padding: "8px 12px", display: "flex", flexDirection: "column", gap: 6 }}>
                  <div className="gmail-compose-row">
                    <button type="button" disabled={gmailBusy} onClick={() => void loadGmailThreadFull()}>อ่านเธรดเต็ม</button>
                    <button type="button" disabled={gmailBusy || activeThread.canSend !== true} onClick={() => void gmailMarkReadToggle()}>{activeThread.gmail.labelIds.includes("UNREAD") ? "ทำเครื่องหมายอ่านแล้ว" : "ทำเครื่องหมายยังไม่ได้อ่าน"}</button>
                    <button type="button" disabled={gmailBusy || activeThread.canSend !== true} onClick={() => void gmailTrashOrRestore()}>{activeThread.gmail.labelIds.includes("TRASH") ? "กู้คืนจากถังขยะ" : "ย้ายลงถังขยะ"}</button>
                    <button type="button" disabled={gmailBusy} onClick={() => void gmailLoadLabels()}>{gmailLabels.length ? `ป้าย ${gmailLabels.length} รายการ` : "โหลดป้ายกำกับ"}</button>
                  </div>
                  {gmailLabels.length > 0 && (
                    <div className="gmail-compose-row" aria-label="ป้ายกำกับ Gmail">
                      {gmailLabels.slice(0, 20).map((label) => (
                        <span key={label.id} style={{ display: "inline-flex", gap: 2, alignItems: "center" }}>
                          <button type="button" disabled={gmailBusy || activeThread.canSend !== true} aria-pressed={activeThread.gmail?.labelIds.includes(label.id)} onClick={() => void gmailToggleLabel(label.id)}>{activeThread.gmail?.labelIds.includes(label.id) ? "✓ " : ""}{label.name}</button>
                          <button type="button" disabled={gmailBusy} aria-label={`ลบป้าย ${label.name}`} onClick={() => void gmailDeleteLabel(label.id)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="gmail-compose-row">
                    <input aria-label="ชื่อป้ายกำกับใหม่" placeholder="ชื่อป้ายใหม่" value={gmailLabelName} onChange={(e) => setGmailLabelName(e.target.value)} style={{ flex: 1, minWidth: 120, minHeight: 34, padding: "6px 8px", border: "1px solid var(--line)", borderRadius: 8 }} />
                    <button type="button" disabled={gmailBusy || !gmailLabelName.trim()} onClick={() => void gmailCreateLabel()}>สร้างป้าย</button>
                    <button type="button" disabled={gmailBusy} onClick={() => { setGmailComposerMode("new"); setGmailTo(""); setGmailSubject(""); }}>เขียนอีเมลใหม่</button>
                    <button type="button" disabled={gmailBusy} onClick={() => setGmailComposerMode("forward")}>ส่งต่อ</button>
                    <button type="button" disabled={gmailBusy} onClick={() => setGmailComposerMode("reply")}>ตอบกลับ</button>
                  </div>
                  {activeThread.canSend !== true && (
                    <p className="note" style={{ margin: 0 }}>ยังไม่ได้อนุญาตสิทธิ์ส่ง Gmail — <a href="/workspace/plugins?plugin=gmail" style={{ color: "#2563eb" }}>กดอนุญาตสิทธิ์ Google ที่หน้าเชื่อมต่อ Gmail</a></p>
                  )}
                </div>
              ) : undefined}
            />
          ) : (
          <>
          {messages.length > 0 && (
            <div
              className="msg-list"
              ref={resultScrollRef}
              onScroll={handleResultScroll}
            >
              {messages.map((m) => {
                if (m.role === "user") {
                  // owner 2026-11-02: ชิดซ้ายเท่ากันทุกข้อความ ระบุผู้ส่งด้วย label ไม่ใช่กล่อง
                  return (
                    <div className="msg-row msg-row-user" key={m.id}>
                      <div className="msg-col">
                        <div className="msg-sender">คุณ</div>
                        <div className="bubble-user">{m.text}</div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div className="msg-row msg-row-dna" key={m.id}>
                    <div className="msg-col">
                      <div className="msg-header">
                      <span className="msg-sender">{m.role === "ai" ? "DNA OS" : "ระบบ"}</span>
                    </div>
                      {m.result ? (
                        <ChatResultView result={m.result} fallbackText={m.text} />
                      ) : m.text ? (
                        <div className="bubble-dna">
                          <RichText text={m.text} />
                        </div>
                      ) : null}
                      {!m.result && m.docHtml && (
                        <div className="msg-actions">
            <button
              type="button"
              className="voice"
              aria-pressed={voiceOn}
              aria-label="เปิดหรือปิดเสียงตอบ"
              data-tooltip={voiceOn ? "ปิดเสียงอ่านคำตอบ" : "เปิดเสียงอ่านคำตอบ"}
              onClick={() => {
                const next = !voiceOn;
                setVoiceOn(next);
                voiceRef.current = next;
                if (!next && typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
              }}
            >
              {voiceOn ? <Volume2 /> : <VolumeX />}
            </button>

                          <button type="button" onClick={() => openHtmlDocument(m.docHtml!)}>
                            เปิดเอกสาร (HTML เต็ม)
                          </button>
                        </div>
                      )}
                      {m.flexPreview != null && (
                        <div className="msg-attachment">
                          <FlexPreview flex={m.flexPreview} />
                        </div>
                      )}
                      {m.executionEvents && m.executionEvents.length > 0 && (
                        <div style={{ display: "flex", justifyContent: "flex-start", marginTop: 6 }}>
                          <ThinkingChip events={m.executionEvents} />
                        </div>
                      )}
                      {m.confirm && (
                        <div className="row msg-actions">
                          <button
                            type="button"
                            disabled={m.confirm.busy}
                            onClick={() => void confirmMsg(m.id, m.confirm!.action, m.confirm!.token)}
                          >
                            {m.confirm.busy ? "กำลังยืนยัน..." : "ยืนยัน"}
                          </button>
                          <button
                            type="button"
                            disabled={m.confirm.busy}
                            onClick={() =>
                              setMessages((ms) => ms.map((x) => (x.id === m.id ? { ...x, confirm: undefined } : x)))
                            }
                          >
                            ยกเลิก
                          </button>
                          <span className="note">รอการยืนยัน (preview token ใช้ได้ครั้งเดียว)</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
              {activeExecutionEvents.length > 0 && (
                <ExecutionTimeline events={activeExecutionEvents} active />
              )}
              {uploading && <div className="note">กำลังอัปโหลดไฟล์...</div>}
            </div>
          )}
          {children ? (
            <div className="canvas">{children}</div>
          ) : messages.length === 0 ? (
            <div className="event-workspace" aria-label="พื้นที่ทำงานตามเหตุการณ์">
              {screenStatus === "loading" && <ScreenState status="loading" />}
              {screenStatus === "forbidden" && <PermissionNotice />}
              {screenStatus === "error" && <ScreenState status="error" />}

            </div>
          ) : null}
          </>
          )}
        </div>

        {/* ONE COMPOSER — กล่องกลางตัวเดียวทุกบทสนทนา ตำแหน่ง/ขนาดเดิมเสมอ
            บทที่ไม่มีสิทธิ์ส่ง: แสดงกล่องตามเดิมแต่ปิดการส่งพร้อมเหตุผล (ห้ามซ่อนกล่อง) */}
        <div className="compose-dock">
          {showScrollDown && (
            <button
              type="button"
              className="scroll-to-latest"
              aria-label="เลื่อนไปยังผลลัพธ์ล่าสุด"
              onClick={scrollToLatest}
            >
              <svg width="18" height="18"
                viewBox="0 0 24 24"
                fill="none" stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round">
                <path d="M5 9l7 7 7-7" />
              </svg>
            </button>
          )}
          <div className="compose-status" aria-live="polite">
            {composerBlockedReason ? (
              <span>{composerBlockedReason}</span>
            ) : gmailStatus ? (
              <span className="gmail-status">{gmailStatus}</span>
            ) : sending ? (
              <>
                <span className="dot" aria-hidden="true" />
                <span>DNA OS กำลังประมวลผล...</span>
              </>
            ) : uploading ? (
              <>
                <span className="dot" aria-hidden="true" />
                <span>กำลังอัปโหลดไฟล์...</span>
              </>
            ) : null}
          </div>
          {isGmailThread && (
            <div className="gmail-compose-extra" aria-label="ตัวเลือกอีเมล Gmail">
              <div className="gmail-compose-row" role="tablist" aria-label="โหมดเขียน Gmail">
                <button type="button" disabled={gmailBusy} aria-pressed={gmailComposerMode === "reply"} onClick={() => setGmailComposerMode("reply")}>ตอบกลับ</button>
                <button type="button" disabled={gmailBusy} aria-pressed={gmailComposerMode === "new"} onClick={() => setGmailComposerMode("new")}>เขียนใหม่</button>
                <button type="button" disabled={gmailBusy} aria-pressed={gmailComposerMode === "forward"} onClick={() => setGmailComposerMode("forward")}>ส่งต่อ</button>
                <button type="button" disabled={gmailBusy || activeThread?.canSend !== true} onClick={() => void saveGmailDraftFromComposer()}>{gmailDraftId ? "บันทึกฉบับร่าง (อัปเดต)" : "บันทึกฉบับร่าง"}</button>
                {gmailDraftId && <button type="button" disabled={gmailBusy} onClick={() => void gmailSendSavedDraft()}>ส่งฉบับร่าง</button>}
                {gmailDraftId && <button type="button" disabled={gmailBusy} onClick={() => void gmailDeleteSavedDraft()}>ลบฉบับร่าง</button>}
                <button type="button" disabled={gmailBusy} onClick={() => void gmailListDrafts()}>ฉบับร่างใน Gmail</button>
                {gmailDraftId && <button type="button" disabled={gmailBusy} onClick={() => void gmailLoadDraft()}>อ่านฉบับร่าง</button>}
              </div>
              {gmailComposerMode !== "reply" && (
                <input aria-label="ผู้รับอีเมล" placeholder="ผู้รับ (คั่นด้วย , หรือ ;)" value={gmailTo} onChange={(e) => setGmailTo(e.target.value)} disabled={gmailBusy} />
              )}
              {(gmailComposerMode === "new" || gmailComposerMode === "forward") && (
                <input aria-label="หัวข้ออีเมล" placeholder={gmailComposerMode === "forward" ? "หัวข้อ (ว่าง = Fwd: เดิม)" : "หัวข้อ"} value={gmailSubject} onChange={(e) => setGmailSubject(e.target.value)} disabled={gmailBusy} />
              )}
              {gmailFiles.length > 0 && (
                <div className="gmail-compose-row" aria-label="ไฟล์แนบ Gmail">
                  {gmailFiles.map((f, i) => (
                    <span key={`${f.name}-${i}`} style={{ display: "inline-flex", gap: 4, alignItems: "center", fontSize: 12 }}>
                      📎 {f.name} ({Math.max(1, Math.round(f.size / 1024))} KB)
                      <button type="button" disabled={gmailBusy} aria-label={`นำไฟล์ ${f.name} ออก`} onClick={() => setGmailFiles((prev) => prev.filter((_, j) => j !== i))}>×</button>
                    </span>
                  ))}
                </div>
              )}
              <div className="gmail-compose-row">
                <button type="button" disabled={gmailBusy} onClick={() => void gmailMailboxTools("getProfile")}>โปรไฟล์กล่องจดหมาย</button>
                <button type="button" disabled={gmailBusy} onClick={() => void gmailMailboxTools("watchMailbox")}>เริ่มติดตามกล่องจดหมาย</button>
                <button type="button" disabled={gmailBusy} onClick={() => void gmailMailboxTools("stopWatch")}>หยุดติดตามกล่องจดหมาย</button>
                <button type="button" disabled={gmailBusy} onClick={() => void gmailSyncHistory()}>ตรวจประวัติล่าสุด</button>
                <button type="button" disabled={gmailBusy} onClick={() => void gmailListThreads()}>รายการเธรด</button>
                <button type="button" disabled={gmailBusy} onClick={() => void gmailSearchInbox()}>ค้นหาใน Gmail</button>
                <span className="note">ค้นหาใช้ข้อความในกล่องเขียน/ช่องหัวข้อเป็นคำค้น</span>
              </div>
            </div>
          )}
        <form
          className={`compose${listening ? " listening" : ""}`}
          onPointerEnter={(event) => {
            if (event.pointerType !== "mouse") return;
            event.currentTarget
              .querySelector<HTMLTextAreaElement>("textarea:not(:disabled)")
              ?.focus({ preventScroll: true });
          }}
          onSubmit={(e) => {
            e.preventDefault();
            setAttachOpen(false);
            void sendDraft();
          }}
        >
          <textarea
            aria-label="คำสั่ง"
            placeholder={activeThread ? "พิมพ์ข้อความ…" : "พิมพ์คำสั่งกับ DNA OS…"}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) {
                e.preventDefault();
                if (!sending && !uploading && draft.trim()) e.currentTarget.form?.requestSubmit();
              }
            }}
            disabled={sending || sendingLine || gmailBusy || composerDisabled}
          />
          <div className="row compose-tools">
            {/* + = เพิ่มสิ่งที่เกี่ยวกับข้อความนี้เท่านั้น (ไฟล์/รูป) — เมนูรวมระบบย้ายไป /plugins */}
            <div className="attach-wrap">
              <button
                type="button"
                aria-label="เพิ่มสิ่งที่เกี่ยวกับการสนทนานี้"
                aria-expanded={attachOpen}
                data-tooltip="แนบไฟล์และรูปภาพ"
                disabled={composerDisabled}
                onClick={() => setAttachOpen((v) => !v)}
              >
                <Plus />
              </button>
              {attachOpen && (
                <div className="attach-menu" role="menu" aria-label="เพิ่มในข้อความนี้">
                  <p className="note">เพิ่มในข้อความนี้</p>
                  <button type="button" role="menuitem" onClick={() => pickFiles("")}>
                    <Paperclip /> <span>แนบไฟล์</span>
                  </button>
                  <button type="button" role="menuitem" onClick={() => pickFiles("image/*")}>
                    <ImageIcon /> <span>แนบรูปภาพ</span>
                  </button>
                  {isGmailThread && (
                    <>
                      <button type="button" role="menuitem" disabled={gmailBusy} onClick={() => { setAttachOpen(false); void saveGmailDraftFromComposer(); }}>บันทึกฉบับร่าง</button>
                      <button type="button" role="menuitem" disabled={gmailBusy} onClick={() => { setAttachOpen(false); setGmailMenuOpen((v) => !v); }}>ป้ายกำกับและถังขยะ</button>
                    </>
                  )}
                </div>
              )}
            </div>
            {/* ทางเข้าแนบไฟล์มีทางเดียว = ปุ่ม + (ไม่มีการ์ดไอคอนซ้ำ) — ไมค์/ส่งอยู่ด้านขวา */}
            <input
              ref={fileRef}
              type="file"
              hidden
              multiple
              onChange={(e) => {
                void uploadFiles(e.target.files);
              }}
            />

            <button
              type="button"
              className="voice"
              disabled={composerDisabled}
              aria-pressed={listening}
              aria-label={listening ? "หยุดรับเสียง" : "รับเสียงพูด"}
              data-tooltip={listening ? "หยุดรับเสียง" : "รับเสียงพูด"}
              onClick={toggleMicrophone}
            >
              <Mic />
            </button>
            <button className="send" type="submit" aria-label="ส่งคำสั่ง" data-tooltip="ส่งข้อความ" disabled={sending || sendingLine || gmailBusy || composerDisabled}>
              <ArrowUp />
            </button>
          </div>
        </form>
        </div>
      </section>
    </div>
  );
}

// ของข้อความที่จบแล้ว — บรรทัดเดียว ยุบไว้ กดถึงกาง (ไม่มีสีในเนื้อความ)
function ThinkingChip({ events }: { events: ChatExecutionEvent[] }) {
  if (events.length === 0) return null;
  const first = Date.parse(events[0].timestamp);
  const lastEv = events[events.length - 1];
  const spanMs = Math.max(0, Date.parse(lastEv.timestamp) - first + (lastEv.durationMs ?? 0));
  const elapsed = Math.max(0.1, spanMs / 1000).toFixed(1);
  const stepLabels = events.map((e) => `${e.event} ${e.toolId}`).join(" → ");

  return (
    <details className="thinking-chip">
      <summary title={stepLabels}>
        <span>คิดเป็นเวลา {elapsed}s</span>
        <span aria-hidden="true">›</span>
      </summary>
      <div className="thinking-body">
        {events.map((event) => (
          <div key={`${event.traceId}-${event.sequence}`} className="thinking-line">
            <span aria-hidden="true">→</span>
            <span>{event.event}</span>
            <span>{event.toolId}</span>
            <span>
              {event.status}
              {event.recordCount === undefined ? "" : ` · ${event.recordCount} รายการ`}
              {event.durationMs === undefined ? "" : ` · ${event.durationMs} ms`}
            </span>
            <span>{event.sourceReference.startsWith("/api/") ? "API" : event.sourceReference}</span>
          </div>
        ))}
      </div>
    </details>
  );
}

function ExecutionTimeline({ events, active = false }: { events: ChatExecutionEvent[]; active?: boolean }) {
  if (events.length === 0) return null;
  const traceId = events[0].traceId;
  const steps = events.length;
  const first = Date.parse(events[0].timestamp);
  const lastEv = events[events.length - 1];
  const spanMs = Math.max(0, Date.parse(lastEv.timestamp) - first + (lastEv.durationMs ?? 0));
  const dur = spanMs < 1000 ? `${spanMs}ms` : `${(spanMs / 1000).toFixed(1)}s`;
  const stepLabels = events.map((e) => e.event).join(" → ");

  const body = (
    <div className="note" aria-label="หลักฐานการประมวลผล" style={{ marginTop: 8, maxWidth: 760 }}>
      <div style={{ fontSize: 11, marginBottom: 3 }}>
        {active ? "กำลังทำงาน" : "หลักฐานการทำงาน"} · Trace {traceId}
      </div>
      {events.map((event) => (
        <div
          key={`${event.traceId}-${event.sequence}`}
          style={{ display: "flex", gap: 6, alignItems: "baseline", fontSize: 11, overflowWrap: "anywhere" }}
        >
          <span aria-hidden="true">→</span>
          <span>{event.event}</span>
          <span>{event.toolId}</span>
          <span>
            ({event.status}
            {event.recordCount === undefined ? "" : ` · ${event.recordCount} รายการ`}
            {event.durationMs === undefined ? "" : ` · ${event.durationMs} ms`})
          </span>
          {event.sourceReference.startsWith("/api/") ? (
            <a href={event.sourceReference} target="_blank" rel="noreferrer" className="attachment-link">
              เปิด API
            </a>
          ) : (
            <span>{event.sourceReference}</span>
          )}
        </div>
      ))}
    </div>
  );

  if (active) {
    return body;
  }

  return (
    <details className="trace">
      <summary className="trace-chip" title={stepLabels}>
        <Search size={11} aria-hidden />
        <span>{steps} ขั้น · {dur}</span>
      </summary>
      {body}
    </details>
  );
}

// ── BUSINESS RESULT RENDERING (owner spec 2026-09-25) ───────────────────────
// render ตามชนิดข้อมูลจริง — ใช้ renderer ของระบบเดิม (§8): BusinessDisplayRenderer
// (→ DataTable สำหรับ table/finance · Viewer kind=document สำหรับเอกสาร) ·
// RichText (wrap/ย่อหน้า/list/markdown table) · PartnerTimelineList (timeline
// สกัดจากหน้าคู่ค้า ONE implementation) · Viewer kind=image (รูป)

// ── CLIENT-ONLY SIDE EFFECTS (thin executor — ยุบมาจาก components/admin/
//    SecretaryChat.tsx ที่ถูกตัดออกตามคำสั่ง Owner2026-09-25 "ยุบความสามารถ
//    ทั้งหมดมาไว้ที่แชตบอร์ดหลักตัวเดียว") — central dispatcher
//    (cognitive/pipeline classifyClientCommand) เป็นคนสั่งว่าใช้อันไหน
//    หน้านี้แค่ execute ไม่มี matcher ซ้ำ

async function performWindowAction(action: "minimize" | "maximize" | "close") {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) return;
  try {
    const { getCurrentWindow } = await import("@tauri-apps/api/window");
    const win = getCurrentWindow();
    if (action === "minimize") await win.minimize();
    else if (action === "maximize") {
      const isMax = await win.isMaximized();
      if (isMax) await win.unmaximize();
      else await win.maximize();
    } else if (action === "close") await win.close();
  } catch {
    // honest failure — ไม่ได้รันเป็นแอป Tauri จริง
  }
}

async function performOpenApp(appName: string): Promise<string> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return "เปิดแอปได้เฉพาะตอนรันเป็นแอปเดสก์ท็อปเท่านั้นครับ";
  }
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    return await invoke<string>("open_app", { appName });
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

async function performScreenVision(goal?: string): Promise<string> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return "อ่านหน้าจอได้เฉพาะตอนรันเป็นแอปเดสก์ท็อปเท่านั้นครับ";
  }
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    await invoke("capture_screen");
    const res = await fetch("/api/admin/screen-vision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ goal }),
    });
    const data = await res.json();
    return data.text ?? data.error ?? "อ่านหน้าจอไม่สำเร็จครับ";
  } catch (err) {
    return `ถ่ายภาพหน้าจอไม่สำเร็จครับ (${err instanceof Error ? err.message : String(err)}) — เช็คว่าให้สิทธิ์ Screen Recording กับแอปนี้แล้วหรือยัง (System Settings → Privacy & Security → Screen Recording)`;
  }
}

// Chain Action / "line.copilot" — open_app (LINE) → screen vision (OCR อ่านแชท)
// → feed กลับ /api/chat pipeline ตัวเดียวกัน (read-only ทั้ง链 · confirm จริงยัง
// ต้องกดยืนยันเอง)
async function performLineCopilot(): Promise<{
  text: string;
  sections?: ResultSectionLike[];
  confirmToken?: string;
  confirmAction?: string;
} | null> {
  if (typeof window === "undefined" || !("__TAURI_INTERNALS__" in window)) {
    return { text: "อ่านแชท LINE ให้ได้เฉพาะตอนรันเป็นแอปเดสก์ท็อปเท่านั้นครับ" };
  }
  try {
    const { invoke } = await import("@tauri-apps/api/core");
    const openResult = await invoke<string>("open_app", { appName: "LINE" });
    if (/ไม่พบแอปพลิเคชัน/.test(openResult)) return { text: openResult };
    await new Promise((r) => setTimeout(r, 1800)); // delay เปิด LINE จริง
    await invoke("capture_screen");
    const visionRes = await fetch("/api/admin/screen-vision", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        goal: "หาชื่อผู้ติดต่อที่กำลังคุยด้วย และสิ่งที่เขาขอราคาหรือขอสั่งซื้อจากข้อความล่าสุดในแชทนี้ ตอบสั้นๆ เฉพาะชื่อคนและสิ่งที่ขอเท่านั้น",
      }),
    });
    const visionData = await visionRes.json();
    const ocrText: string | undefined = visionData.text;
    if (!ocrText) return { text: visionData.error ?? "อ่านแชท LINE ไม่ได้ผลลัพธ์ครับ" };

    const chatRes = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: ocrText }),
    });
    const chatData = await chatRes.json();
    return {
      text: `อ่านแชทได้ว่า: "${ocrText}"\n\n${chatData.text ?? "รับทราบครับ"}`,
      sections: chatData.workspace?.sections,
      confirmToken: chatData.confirm_token,
      confirmAction: chatData.confirm_action,
    };
  } catch (err) {
    return { text: `เปิดอ่านแชท LINE ไม่สำเร็จครับ (${err instanceof Error ? err.message : String(err)})` };
  }
}

function openHtmlDocument(html: string) {
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (!win) {
    URL.revokeObjectURL(url);
    return;
  }
  win.addEventListener("load", () => URL.revokeObjectURL(url), { once: true });
}

/** พิมพ์/PDF จาก html ต้นฉบับตัวเดียวกัน (browser print — ไม่มี PDF engine ใหม่) */
function printHtml(html: string) {
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (!win) {
    URL.revokeObjectURL(url);
    return;
  }
  win.addEventListener(
    "load",
    () => {
      win.focus();
      win.print();
      URL.revokeObjectURL(url);
    },
    { once: true },
  );
}

function DocumentResultView({
  title,
  html,
}: Extract<ChatResult, { type: "document" }>) {
  const model: BusinessDisplayModel = {
    id: "chat-document",
    title,
    domain: "เอกสาร",
    blocks: [
      {
        kind: "document",
        id: "doc",
        title,
        html,
      },
    ],
  };
  return (
    <div className="result-block">
      <BusinessDisplayRenderer model={model} />
      <div className="msg-actions">
        <button type="button" onClick={() => openHtmlDocument(html)}>
          เปิดเต็ม
        </button>
        <button type="button" onClick={() => printHtml(html)}>
          พิมพ์ / PDF
        </button>
      </div>
    </div>
  );
}

function AttachmentResult({ result }: { result: Extract<ChatResult, { type: "file" | "image" }> }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch(`/api/admin/upload?path=${encodeURIComponent(result.path)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (alive && d?.url) setUrl(String(d.url));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [result.path]);

  const kb = Math.max(1, Math.round(result.size / 1024));
  if (result.type === "image") {
    return (
      <div className="result-block">
        <div className="result-title">🖼 {result.name}</div>
        {url ? (
          <div className="image-fit" style={{ maxWidth: "100%", maxHeight: "60vh", overflow: "hidden", display: "flex", justifyContent: "center", borderRadius: "8px" }}>
            <Viewer kind="image" src={url} alt={result.name} />
          </div>
        ) : (
          <div className="note">กำลังโหลดรูป...</div>
        )}
      </div>
    );
  }
  return (
    <div className="result-block">
      <div className="attachment-row">
        <span className="attachment-name">
          📄 {result.name} <span className="note">({kb} KB · {result.mime || "ไฟล์"})</span>
        </span>
        {url ? (
          <a className="attachment-link" href={url} target="_blank" rel="noreferrer">
            เปิด / ดาวน์โหลด
          </a>
        ) : (
          <span className="note">กำลังเตรียมลิงก์...</span>
        )}
      </div>
    </div>
  );
}

function ChatResultView({ result, fallbackText }: { result: ChatResult; fallbackText: string }) {
  switch (result.type) {
    case "text":
      return (
        <div className="bubble-dna">
          <RichText text={result.text || fallbackText} />
        </div>
      );
    case "error":
      return (
        <div className="bubble-error">
          <RichText text={result.message} />
        </div>
      );
    case "table":
      return (
        <div className="result-block">
          <BusinessDisplayRenderer
            model={{
              id: "chat-table",
              title: result.title ?? "ตารางข้อมูล",
              domain: "ตาราง",
              blocks: [
                {
                  kind: "table",
                  id: "t",
                  title: result.title,
                  columns: result.table.columns,
                  rows: result.table.rows,
                },
              ],
            }}
          />
        </div>
      );
    case "finance_summary": {
      // Workspace finance only (owner 2026-12-09): พื้นหลังเดิมของ frame
      // (#dna-frame paper) ไม่มีกรอบครีม/ไข่ ไม่ซ้อนกรอบหลายชั้น ใช้เส้นแบ่งรายการ
      // deviating จาก BusinessDisplayRenderer เดิมเฉพาะเคสนี้: renderer เดิมมี
      // border #E9E1D6 + bg #FDFBF8 ซ้อน Inspector/DataTable อีกชั้น (กรอบซ้อน)
      // ตัวเลข money ใช้ tabular-nums; รายละเอียดทางเทคนิค (notes/codes) อยู่ใน
      // <details class="result-evidence"> "หลักฐาน" พับไว้ ไม่โชว์เป็นเนื้อหาหลัก.
      // ข้อมูลและ renderer ของหมวดอื่นไม่เปลี่ยน.
      const primary = result.summary.filter((f) => !/ข้อจำกัดงบฐานะการเงิน|ขอบเขตข้อมูล/.test(f.label));
      const evidenceFields = result.summary.filter((f) => /ข้อจำกัดงบฐานะการเงิน|ขอบเขตข้อมูล/.test(f.label));
      return (
        <div className="result-block finance-simple" style={{ background: "transparent", border: "none", boxShadow: "none" }}>
          <div className="result-title">{result.title}</div>
          <dl style={{ margin: 0 }}>
            {primary.map((f) => (
              <div key={f.id} style={{ display: "flex", justifyContent: "space-between", gap: 16, padding: "6px 0", borderBottom: "1px solid var(--line, #d4d4d4)" }}>
                <dt style={{ fontSize: 13, color: "var(--muted, #626262)" }}>{f.label}</dt>
                <dd style={{ margin: 0, fontSize: 13, fontWeight: 600, textAlign: "right", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" }}>{f.value}</dd>
              </div>
            ))}
          </dl>
          {result.table.rows.length > 0 && (
            <div style={{ overflowX: "auto", marginTop: 8 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontVariantNumeric: "tabular-nums" }}>
                <thead>
                  <tr>
                    {result.table.columns.map((c) => (
                      <th key={c.key} style={{ textAlign: "left", fontSize: 11, color: "var(--muted, #626262)", padding: "6px 8px", borderBottom: "1px solid var(--line, #d4d4d4)", whiteSpace: "nowrap" }}>{c.label}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {result.table.rows.map((row, i) => (
                    <tr key={i}>
                      {row.map((cellValue, j) => (
                        <td key={j} style={{ fontSize: 12, padding: "6px 8px", borderBottom: "1px solid var(--line, #d4d4d4)", textAlign: j >= 3 ? "right" : "left", whiteSpace: "nowrap" }}>{cellValue}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(evidenceFields.length > 0 || result.notes.length > 0) && (
            <details className="result-evidence" style={{ marginTop: 8 }}>
              <summary style={{ fontSize: 11, color: "var(--muted, #626262)", cursor: "pointer" }}>หลักฐานและข้อจำกัด</summary>
              {evidenceFields.map((f) => (
                <p key={f.id} style={{ fontSize: 11, color: "var(--muted, #626262)", margin: "4px 0" }}>{f.label}: {f.value}</p>
              ))}
              {result.notes.map((n, i) => (
                <p key={i} style={{ fontSize: 11, color: "var(--muted, #626262)", margin: "4px 0" }}>{n}</p>
              ))}
            </details>
          )}
        </div>
      );
    }
    case "document":
      return <DocumentResultView {...result} />;
    case "sections":
      // board workspace.sections (ยุบมาจากเลขาเดิม) — caption + blocks ของระบบ
      return (
        <>
          {fallbackText && (
            <div className="bubble-dna">
              <RichText text={fallbackText} />
            </div>
          )}
          <div className="result-block">
            <BusinessDisplayRenderer
              model={{
                id: "chat-board",
                title: "ผลลัพธ์",
                domain: "คำสั่ง",
                blocks: result.blocks,
              }}
            />
          </div>
        </>
      );
    case "confirmation":
      return (
        <>
          {fallbackText && (
            <div className="bubble-dna">
              <RichText text={fallbackText} />
            </div>
          )}
          {result.html && <DocumentResultView type="document" title="ตัวอย่างเอกสาร" html={result.html} />}
        </>
      );
    case "file":
    case "image":
      return <AttachmentResult result={result} />;
    case "timeline":
      return (
        <div className="result-block result-timeline">
          <div className="result-title">{result.title}</div>
          {result.summary && <PartnerSummaryCard summary={result.summary} />}
          <PartnerTimelineList items={result.items} />
        </div>
      );
    default:
      return null;
  }
}


/**
 * Shared tool access for admin destinations that do not render WorkspaceFrame.
 *
 * ถูก staged refactor ลบออกไป (WorkspaceFrame เปลี่ยนปุ่มเป็น dock แบบ macOS)
 * แต่ app/admin/layout.tsx และ app/globals.css ยังอ้างถึงรางนี้ — ทำให้
 * type-check/build ล้มด้วย "has no exported member 'WorkspaceToolNavigation'".
 * คืนกลับมาเป็นรางเดียวของโซน admin ตาม globals.css's ONE LEFT RAIL:
 *   - หน้า /workspace (มี #dna-frame) ซ่อนรางนี้ (body:has(#dna-frame) ด้านบน)
 *     เพราะ frame มี dock ของตัวเอง — ไม่มีสองแถบพร้อมกัน
 *   - หน้า admin อื่นใช้รางนี้เป็นทางเข้าเครื่องมือเดียว (APPS ตัวเดียวกัน)
 */
export function WorkspaceToolNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <nav className="dna-tool-access" aria-label="เครื่องมือ DNA OS">
      <style>{`
        /* รางเครื่องมือแนวตั้งเต็มความสูง (owner, 2026-11-10): กล่องเดิมกินแถวบน 76px
           ของทุกหน้าจอ ทำให้เนื้อหาถูกดันลงและรางด้านข้างไม่เต็มจอ — ตอนนี้อยู่ในคอลัมน์
           ของตัวเอง (64px, จองไว้ใน .dna-admin-shell) จึงไม่กินความสูงของหน้าเลย */
        .dna-tool-access{grid-column:1;grid-row:1;height:100%;display:flex;flex-direction:column;align-items:center;gap:8px;padding:12px 8px;border-right:1px solid #e9e1d6;background:#fdfbf8;z-index:40;color:#36332f;font:14px/1.6 system-ui,sans-serif}
        body:has(#dna-frame) .dna-tool-access{display:none}
        .dna-tool-access button{background:#fff;border:1px solid #e9e1d6;border-radius:9px;width:44px;min-height:44px;padding:8px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:inherit;font:inherit}
        .dna-tool-access button:hover{background:#f0ebe5}
        .dna-tool-access svg{width:18px;height:18px}
        .dna-tool-menu{position:fixed;top:12px;left:72px;right:12px;max-height:calc(100dvh - 24px);overflow:auto;padding:16px;border:1px solid #e9e1d6;border-radius:12px;background:#fdfbf8;box-shadow:0 12px 24px #0002}
        .dna-tool-menu .menu-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:12px}
        .dna-tool-menu section{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
        .dna-tool-menu section button{display:flex;gap:8px;align-items:center;text-align:left}
      `}</style>
      <button type="button" aria-label="เปิดกล่องเครื่องมือ" aria-expanded={open} onClick={() => setOpen(!open)}><Grid2X2 /></button>
      {open && (
        <div className="dna-tool-menu">
          <div className="menu-heading"><strong>เครื่องมือ</strong><button type="button" aria-label="ปิดกล่องเครื่องมือ" onClick={() => setOpen(false)}><X /></button></div>
          <section>
            <button type="button" onClick={() => { setOpen(false); router.push("/workspace"); }}><MessageSquare />พื้นที่ทำงาน</button>
            {APPS.map((item) => (
              <button key={item.label} type="button" onClick={() => {
                setOpen(false);
                if (item.external) void openExternal(item.external);
                else if (item.route && item.route !== pathname) router.push(item.route);
              }}><item.icon />{item.label}</button>
            ))}
          </section>
        </div>
      )}
    </nav>
  );
}
