"use client";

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
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Grid2X2, MessageSquare, MessagesSquare, Settings, FileText, MessageCircle,
  Wallet, MapPin, Briefcase, Users, ScanLine, Files, FileOutput, Printer,
  Download, History, Paperclip, ArrowUp, ArrowLeft, Mic, X,
  FileSignature, Banknote, Mountain, Server, Cloud, Search,
  Plus, Plug, Clock, LockKeyhole, ChevronLeft, ChevronRight, Image as ImageIcon,
} from "lucide-react";
import { WORKSPACE_TOOLS, type WorkspaceToolIcon } from "@/app/plugins/workspaceTools";
import { InboxSidebar } from "./InboxSidebar";
import { SettingsSidebar } from "./SettingsSidebar";
import { TooltipLayer } from "./Tooltip";
import {
  formatMessageTime,
  readInboxSeen,
  threadsFromEvents,
  totalUnread,
  writeInboxSeen,
  type InboxSeenMap,
  type InboxThread,
} from "./inbox";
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
#dna-frame button[aria-disabled=true]{opacity:.45;cursor:not-allowed}
#dna-frame button[aria-disabled=true]:hover{background:transparent}
#dna-frame .corner{position:absolute;z-index:4;padding:8px;background:var(--glass);border:1px solid var(--glass-line);-webkit-backdrop-filter:var(--glass-blur);backdrop-filter:var(--glass-blur)}
#dna-frame .corner.left{top:16px;left:14px}
#dna-frame .corner.right{top:16px;right:14px}
#dna-frame .corner.bottom{left:14px;bottom:16px}
/* มุมซ้ายบน = กล่องข้อความ · มุมขวาบน = การตั้งค่า (เฟือง): กรอบชัด มีมิติ */
#dna-frame .corner.left,#dna-frame .corner.right{width:44px;height:44px;min-height:44px;padding:0;display:flex;align-items:center;justify-content:center;border-radius:12px;background:#fff;border:1px solid rgba(31,38,63,.16);box-shadow:0 1px 2px rgba(31,38,63,.06),0 6px 16px rgba(31,38,63,.08)}
#dna-frame .corner.left:hover,#dna-frame .corner.right:hover{background:#f7f4ee;border-color:rgba(31,38,63,.26)}
#dna-frame .corner.left svg,#dna-frame .corner.right svg{width:20px;height:20px}
#dna-frame .corner.left[aria-expanded=true],#dna-frame .corner.right[aria-expanded=true]{background:#f2eee6;border-color:rgba(31,38,63,.30)}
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
#dna-frame .settings-sidebar{right:12px;width:min(320px,calc(100% - 20px))}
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
#dna-frame .settings-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:2px}
#dna-frame .settings-item{display:flex;align-items:center;gap:10px;width:100%;min-height:0;padding:9px 10px;text-align:left;background:transparent;border:1px solid transparent;border-radius:11px;box-shadow:none}
#dna-frame .settings-item:hover{background:#fff;border-color:rgba(31,38,63,.12)}
#dna-frame .settings-icon{width:32px;height:32px;flex:0 0 32px;border-radius:9px;background:#f1ece3;display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .settings-icon svg{width:16px;height:16px}
#dna-frame .settings-text{flex:1;min-width:0;display:flex;flex-direction:column}
#dna-frame .settings-label{font-size:13px;font-weight:500}
#dna-frame .settings-desc{font-size:11px;color:#8a8279;line-height:1.4}
#dna-frame .settings-chevron{width:14px;height:14px;flex:0 0 14px;color:#a09689}
#dna-frame .sb-foot-note{display:flex;align-items:center;gap:6px;padding:9px 12px;border-top:1px solid var(--glass-line);font-size:10.5px;color:#8a8279;background:rgba(255,255,255,.5)}
#dna-frame .sb-foot-note svg{width:12px;height:12px;flex:0 0 12px}
/* จอว่าง/ยังไม่ล็อกอิน: ทางเข้าสู่ระบบแบบปกติ ไม่ใช่ข้อความ error ทางเทคนิค */
#dna-frame .signin-card{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:26px 20px;border:1px solid var(--glass-line);border-radius:16px;background:var(--glass-strong);box-shadow:var(--glass-shadow);max-width:420px;margin:0 auto}
#dna-frame .signin-card h3{margin:0;font-size:16px;font-weight:600}
#dna-frame .signin-card p{margin:0;font-size:12.5px;line-height:1.6;color:#6f6a62}
#dna-frame .signin-icon{width:44px;height:44px;border-radius:12px;background:#f1ece3;display:flex;align-items:center;justify-content:center;color:#514b45}
#dna-frame .signin-icon svg{width:20px;height:20px}
#dna-frame .signin-card .signin-btn{background:#292724;border-color:#292724;color:#fff;min-height:38px;padding:8px 18px;font-size:13px;box-shadow:0 2px 6px rgba(31,38,63,.2)}
/* บทสนทนาภายนอก — พื้นที่กลางแยกจากแชทกับ AI */
#dna-frame .thread-view{display:flex;flex-direction:column;flex:1;min-height:0;width:min(100%,760px);margin:0 auto}
#dna-frame .thread-view-head{display:flex;align-items:center;gap:10px;padding:2px 0 12px;border-bottom:1px solid rgba(0,0,0,.07)}
#dna-frame .thread-view-head .back{width:32px;height:32px;min-height:32px;padding:0;display:flex;align-items:center;justify-content:center;background:#fff;border:1px solid rgba(31,38,63,.16);border-radius:9px;flex:0 0 32px}
#dna-frame .thread-view-name{font-size:14px;font-weight:600}
#dna-frame .thread-view-meta{font-size:11px;color:#8a8279}
#dna-frame .thread-view-body{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:10px;padding:16px 0}
#dna-frame .thread-msg{max-width:min(78%,560px);padding:10px 13px;border-radius:14px;background:#f5f2ec;border:1px solid rgba(31,38,63,.08);font-size:14px;line-height:1.65;overflow-wrap:anywhere}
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
/* กล่องคำสั่งต้องแยกจากพื้นหลังขาว: พื้นอุ่นกว่านิด + ขอบชัด + เงาสองชั้น (มีมิติ) */
#dna-frame .compose{border:1px solid rgba(31,38,63,.16);border-radius:18px;padding:8px 10px;width:100%;background:#fbf9f5;box-shadow:0 1px 2px rgba(31,38,63,.06),0 10px 26px rgba(31,38,63,.10),inset 0 1px 0 #fff}
#dna-frame .compose:focus-within{border-color:rgba(31,38,63,.30);box-shadow:0 0 0 3px rgba(31,38,63,.06),0 1px 2px rgba(31,38,63,.06),0 12px 30px rgba(31,38,63,.12),inset 0 1px 0 #fff}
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
#dna-frame .stage--idle .content{flex:0 1 auto;max-height:calc(100dvh - 280px);overflow:auto;justify-content:center}
#dna-frame textarea{width:100%;resize:none;height:36px;min-height:36px;max-height:36px;background:transparent;border:0;outline:none}
#dna-frame .compose .compose-tools{display:flex;align-items:center;gap:6px}
#dna-frame .compose button{min-height:32px;width:32px;height:32px;padding:6px;display:inline-flex;align-items:center;justify-content:center;background:#fff;border:1px solid rgba(31,38,63,.16);border-radius:9px;box-shadow:0 1px 2px rgba(31,38,63,.07);color:#4a463f}
#dna-frame .compose button:hover{background:#f2eee6;border-color:rgba(31,38,63,.28)}
#dna-frame .compose button[aria-pressed=true]{background:#ece6db;border-color:rgba(31,38,63,.28);color:#292724}
#dna-frame .compose button svg{width:16px;height:16px}
#dna-frame .compose .voice{margin-left:auto}
#dna-frame .compose .send{margin-left:0;background:#292724;border-color:#292724;color:#fff;box-shadow:0 2px 6px rgba(31,38,63,.22)}
#dna-frame .compose .send:hover{background:#1f1d1b;border-color:#1f1d1b;color:#fff}
#dna-frame .compose .send:disabled{opacity:.55}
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
#dna-frame .msg-row{display:flex;flex-direction:column;padding-bottom:20px;border-bottom:1px solid rgba(0,0,0,.045);margin-bottom:20px}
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
function SignInPrompt({ onSignIn }: { onSignIn: () => void }) {
  return (
    <div className="signin-card">
      <span className="signin-icon" aria-hidden="true"><LockKeyhole /></span>
      <h3>เข้าสู่ระบบเพื่อเริ่มใช้งาน</h3>
      <p>ข้อมูลงาน ลูกค้า และเครื่องมือทั้งหมดจะแสดงหลังเข้าสู่ระบบ — พื้นที่ทำงานเดียวกันสำหรับทุกอาชีพ</p>
      <button type="button" className="signin-btn" onClick={onSignIn}>เข้าสู่ระบบ</button>
    </div>
  );
}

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

/** บทสนทนาภายนอก (ลูกค้า) — session ของแต่ละคนแยกจากแชทกับ AI อย่างชัดเจน */
function ThreadConversation({ thread, onBack }: { thread: InboxThread; onBack: () => void }) {
  const channelLabel =
    thread.channel === "line" ? "LINE"
    : thread.channel === "facebook" ? "Facebook"
    : thread.channel === "x" ? "X"
    : thread.channel === "email" ? "Email"
    : "เหตุการณ์ในระบบ";
  return (
    <div className="thread-view" aria-label={`บทสนทนากับ ${thread.contactName}`}>
      <div className="thread-view-head">
        <button type="button" className="back" onClick={onBack} aria-label="กลับไปพื้นที่ทำงาน AI" title="กลับไปพื้นที่ทำงาน">
          <ArrowLeft />
        </button>
        <div>
          <div className="thread-view-name">{thread.contactName}</div>
          <div className="thread-view-meta">
            {channelLabel} · {thread.subject} · session {thread.id}
          </div>
        </div>
      </div>
      <div className="thread-view-body">
        {thread.messages.map((m) => (
          <div key={m.id} className="thread-msg">
            {m.text}
            <span className="thread-msg-at">{formatMessageTime(m.at)}</span>
          </div>
        ))}
      </div>
      <div className="thread-view-foot">
        <LockKeyhole aria-hidden="true" />
        <span>
          บทสนทนานี้แยกจากแชทกับ AI · การตอบกลับยังใช้แอปต้นทางของช่องทางนั้น (ยังไม่เปิดส่งจากที่นี่)
        </span>
      </div>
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

// Unified Inbox (Directive §2): กล่องข้อความกลางทุกช่องทาง
// ภายใน (internal chat) และภายนอก (external/LINE) แยกพื้นที่กัน
function UnifiedInbox({ internalCount, externalCount }: { internalCount: number; externalCount: number }) {
  return (
    <section className="unified-inbox" aria-label="กล่องข้อความกลาง">
      <h3 className="event-section__title">Unified Inbox — กล่องข้อความกลาง</h3>
      <div className="inbox-areas">
        <div className="inbox-area inbox-area--internal">
          <strong>พื้นที่สนทนาภายใน</strong>
          <p className="note">{internalCount > 0 ? `${internalCount} รายการ` : "ยังไม่มีข้อความ (EMPTY)"}</p>
        </div>
        <div className="inbox-area inbox-area--external">
          <strong>พื้นที่สื่อสารภายนอก</strong>
          <p className="note">{externalCount > 0 ? `${externalCount} รายการ` : "ยังไม่มีข้อความ (EMPTY)"}</p>
        </div>
      </div>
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
}) {
  const router = useRouter();
  /** รางซ้ายกลางจอ — ไอคอน Plugin/คำสั่งมองเห็นได้ตลอด กางเพื่อดูข้อความกำกับ */
  const [railOpen, setRailOpen] = useState(false);
  /** เมนู + ของกล่องสนทนา = เพิ่มไฟล์/รูปในข้อความนี้เท่านั้น */
  const [attachOpen, setAttachOpen] = useState(false);
  const [draft, setDraft] = useState("");
  const [internalPanel, setInternalPanel] = useState(false);
  /** Sidebar ขวา: การตั้งค่า (แทนปุ่มจุดสามจุดเดิม) */
  const [settingsOpen, setSettingsOpen] = useState(false);
  /** บทสนทนาภายนอกที่เลือก — session แยกจากการคุยกับ AI โดยสิ้นเชิง */
  const [activeThread, setActiveThread] = useState<InboxThread | null>(null);
  const [seen, setSeen] = useState<InboxSeenMap>({});
  const fileRef = useRef<HTMLInputElement>(null);
  const panelIsOpen = panelOpen ?? internalPanel;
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
  const [eventData, setEventData] = useState<EventWorkspaceData | null>(null);
  const [eventLoading, setEventLoading] = useState<boolean>(true);
  // Unified Inbox: เธรดบทสนทนาสร้างจากเหตุการณ์จริงที่โหลดอยู่แล้ว (ไม่มีข้อมูลตัวอย่าง)
  const threads = useMemo(() => threadsFromEvents(eventData?.serviceEvents ?? []), [eventData]);
  const unreadTotal = useMemo(() => totalUnread(threads, seen), [threads, seen]);
  useEffect(() => { setSeen(readInboxSeen()); }, []);
  const selectThread = (thread: InboxThread) => {
    setActiveThread(thread);
    setSeen((prev) => {
      const next = { ...prev, [thread.id]: new Date().toISOString() };
      writeInboxSeen(next);
      return next;
    });
  };
  // สถานะหน้าจอ (Directive §2): แยก EMPTY/UNAUTHORIZED/ERROR/LOADING/NOT CONNECTED
  type ScreenStatus = "loading" | "unauthorized" | "forbidden" | "error" | "not-connected" | "ready";
  const [workspaceStatus, setWorkspaceStatus] = useState<ScreenStatus>("loading");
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
  voiceRef.current = voiceOn;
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

  // Event-driven status (Directive 2026-12): ไม่ใช้ข้อความทักทาย — แสดงเฉพาะ
  // สถานะงาน/เหตุการณ์จริงที่ดึงจาก /api/admin/pulse + outbound-drafts;
  // เงียบเมื่อไม่มีงานค้าง = canvas โล่ง (ไม่มี greeting)
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const [pulseRes, draftsRes, eventsRes, connectorsRes] = await Promise.all([
          fetch("/api/admin/pulse"),
          fetch("/api/admin/outbound-drafts").catch(() => null),
          fetch("/api/admin/event-inbox").catch(() => null),
          fetch("/api/admin/connectors").catch(() => null),
        ]);
        // 401 = ยังไม่ล็อกอิน (ควรพาไปล็อกอิน) · 403 = ล็อกอินแล้วแต่สิทธิ์ไม่พอ (ห้ามพาไปล็อกอินซ้ำ)
        if (pulseRes.status === 401) {
          if (alive) { setWorkspaceStatus("unauthorized"); setEventLoading(false); }
          return;
        }
        if (pulseRes.status === 403) {
          if (alive) { setWorkspaceStatus("forbidden"); setPluginStatus("forbidden"); setEventLoading(false); }
          return;
        }
        if (!pulseRes.ok) {
          if (alive) { setWorkspaceStatus("error"); setEventLoading(false); }
          return;
        }
        const pulse = await pulseRes.json().catch(() => null);
        let pendingDrafts = 0;
        let drafts: OutboundDraft[] = [];
        if (draftsRes?.ok) {
          const d = await draftsRes.json().catch(() => null);
          drafts = (d?.drafts ?? []) as OutboundDraft[];
          pendingDrafts = drafts.filter((x) => x.status === "pending_review").length;
        }
        let events: EventInboxItem[] = [];
        if (eventsRes?.ok) {
          const e = await eventsRes.json().catch(() => null);
          events = (e?.events ?? []) as EventInboxItem[];
        }
        // งานที่เข้ามาใหม่ = เหตุการณ์ที่สร้างใน 24 ชม. ล่าสุด
        const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
        const newEvents = events.filter((ev) => new Date(ev.created_at).getTime() >= oneDayAgo);
        if (alive) {
          setEventData({
            newEvents,
            activeJobs: (pulse?.activeJobs ?? []) as PulseJob[],
            pendingDocs: (pulse?.pendingDocs ?? []) as PulseDoc[],
            pendingDecisions: drafts.filter((x) => x.status === "pending_review"),
            serviceEvents: events,
          });
          setWorkspaceStatus("ready");
          setEventLoading(false);
          // Plugin container data (connected services) — honest status
          if (connectorsRes?.ok) {
            const c = await connectorsRes.json().catch(() => null);
            const list = (c?.connectors ?? []) as { id: string; name: string; status: string }[];
            setPluginData(list);
            setPluginStatus(list.length === 0 ? "not-connected" : "ready");
          } else if (connectorsRes?.status === 401 || connectorsRes?.status === 403) {
            setPluginStatus("unauthorized");
          } else {
            setPluginStatus(connectorsRes ? "error" : "not-connected");
          }
        }
        const lines: string[] = [];
        if (Array.isArray(pulse?.pendingDocs) && pulse.pendingDocs.length > 0)
          lines.push(`เอกสารรอยืนยัน ${pulse.pendingDocs.length} ใบ`);
        if (Array.isArray(pulse?.activeJobs) && pulse.activeJobs.length > 0)
          lines.push(`งานที่กำลังเดิน ${pulse.activeJobs.length} งาน`);
        if (pendingDrafts > 0) lines.push(`ข้อความ LINE รอเฮียอนุมัติก่อนส่งลูกค้า ${pendingDrafts} รายการ`);
        if (!alive || lines.length === 0) return;
        const text = `สถานะงานปัจจุบัน:\n${lines.map((l) => `• ${l}`).join("\n")}`;
        pushMsg("ai", text, { result: { type: "text", text } });
      } catch {
        // เงียบ — ไม่บังคับข้อมูลเปิดแชต
        if (alive) setEventLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // การเงิน + ทรัพยากร — อ่านค่าเดิมจาก /api/admin/finance-summary และ
  // /api/admin/pits ตรง ๆ (ไม่บวก/คูณ/แปลงหน่วยใน UI ตาม docs/PRICING_DOMAIN.md:
  // DNA OS แสดงตัวเลขที่ API ส่งมาเท่านั้น). สิทธิ์ของแต่ละ endpoint ถูกตรวจ
  // ที่ backend: 401 = ยังไม่มี session (ทางเดียวที่ควรไป /login),
  // 403 = ล็อกอินแล้วแต่สิทธิ์ไม่พอ — แสดง "ไม่มีสิทธิ์" เฉพาะส่วนนี้เท่านั้น
  useEffect(() => {
    let alive = true;
    (async () => {
      const [financeRes, pitsRes] = await Promise.all([
        fetch("/api/admin/finance-summary").catch(() => null),
        fetch("/api/admin/pits").catch(() => null),
      ]);
      if (!alive) return;

      const statusOf = (res: Response | null, ok: boolean): "loading" | "unauthorized" | "forbidden" | "error" | "ready" => {
        if (!res) return ok ? "error" : "error";
        if (res.status === 401) return "unauthorized";
        if (res.status === 403) return "forbidden";
        return res.ok ? "ready" : "error";
      };

      if (financeRes?.ok) {
        const body = await financeRes.json().catch(() => null);
        const totals = body?.totals ?? {};
        setFinanceData({
          revenueGross: Number(totals.revenue_gross ?? 0),
          outstandingDebt: Number(totals.outstanding_debt ?? 0),
          unverifiedSlips: Number(totals.unverified_transfer_slips_count ?? 0),
        });
      }
      setFinanceStatus(statusOf(financeRes, !!financeRes?.ok));

      if (pitsRes?.ok) {
        const body = await pitsRes.json().catch(() => null);
        setResourceData({
          pits: Array.isArray(body?.pits) ? body.pits.length : 0,
          materialTypes: Array.isArray(body?.materialTypes) ? body.materialTypes.length : 0,
        });
      }
      setResourceStatus(statusOf(pitsRes, !!pitsRes?.ok));
    })();
    return () => {
      alive = false;
    };
  }, []);

  // Live push จาก LINE (ยุบมาจากเลขาเดิม): คำสั่งที่พิมพ์ใน LINE วิ่ง pipeline
  // เดียวกัน (app/api/internal/line/command) แล้ว insert live_commands — จอนี้ react
  // เหมือนพิมพ์เอง (ตอบ/พูด/พาไปหน้า)
  useEffect(() => {
    const supabase = createBrowserSupabase();
    const channel = supabase
      .channel("live_commands_frame")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "live_commands" },
        (payload) => {
          const row = payload.new as {
            reply_text: string | null;
            navigate_url: string | null;
            workspace: { sections?: ResultSectionLike[] } | null;
          };
          const blocks = row.workspace?.sections?.length ? sectionsToBlocks(row.workspace.sections) : [];
          pushMsg(
            "ai",
            row.reply_text ?? "รับคำสั่งจาก LINE แล้วครับ",
            blocks.length ? { result: { type: "sections", blocks } } : undefined,
          );
          if (voiceRef.current && row.reply_text) speak(row.reply_text);
          if (row.navigate_url) {
            setTimeout(() => router.push(row.navigate_url as string), 600);
          }
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** เปิด file picker เดียวของกล่องสนทนา — accept เปลี่ยนตามเมนูที่เลือกในปุ่ม + */
  const pickFiles = (accept: string) => {
    setAttachOpen(false);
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
    if (!text || sending) return;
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
        const structured = !!result && !["text", "confirmation", "sections"].includes(result.type);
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
          setSettingsOpen((v) => !v);
        }}
        aria-label="เปิดการตั้งค่าและจัดการ"
        data-tooltip="ตั้งค่าบัญชีและสิทธิ์"
        data-tooltip-pos="left"
      >
        <Settings />
      </button>

      {/* กึ่งกลางซ้าย: ราง Plugin / คำสั่งงาน — ไอคอนมองเห็นได้ตลอดเวลา */}
      <div className={`side-rail${railOpen ? " side-rail--open" : ""}`} aria-label="เครื่องมือและคำสั่งของพื้นที่ทำงาน">
        <button
          type="button"
          className="rail-item"
          aria-label="ปลั๊กอินและเครื่องมือ"
          data-tooltip="เครื่องมือและบริการ"
          data-tooltip-pos="right"
          onClick={() => router.push("/workspace/plugins")}
        >
          <Plug />{railOpen && <span>ปลั๊กอิน</span>}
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
        {railOpen && (
          <>
            <div className="rail-divider" />
            {/* บริบทองค์กร (ท่อ tenant เดิม) — ย้ายจากกล่องเครื่องมือมาไว้ที่นี่ */}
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
          status={workspaceStatus === "not-connected" ? "ready" : workspaceStatus === "forbidden" ? "unauthorized" : workspaceStatus}
          threads={threads}
          seen={seen}
          activeId={activeThread?.id ?? null}
          onSelect={selectThread}
          onClose={() => setPanelOpen(false)}
          onSignIn={() => router.push("/login?next=/workspace")}
          extra={messagePanel}
        />
      )}

      {/* Sidebar ขวา: การตั้งค่าและจัดการ (พับได้ — Workspace เดียวกัน) */}
      {settingsOpen && <SettingsSidebar onClose={() => setSettingsOpen(false)} />}

      <section
        className={activeThread ? "stage" : children ? "stage stage--bleed" : messages.length === 0 ? "stage stage--idle" : "stage"}
        data-screen="work"
      >


        <div className={children ? "content content--fill" : "content"} aria-live="polite">
          {activeThread ? (
            <ThreadConversation thread={activeThread} onBack={() => setActiveThread(null)} />
          ) : (
          <>
          {messages.length > 0 && (
            <div className="msg-list">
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
              {workspaceStatus === "loading" && <ScreenState status="loading" />}
              {/* ยังไม่ล็อกอิน = ทางเข้าสู่ระบบตามปกติ ไม่แสดง error เทคนิคกลางหน้าจอ */}
              {workspaceStatus === "unauthorized" && (
                <SignInPrompt onSignIn={() => router.push("/login?next=/workspace")} />
              )}
              {workspaceStatus === "forbidden" && <PermissionNotice />}
              {workspaceStatus === "error" && <ScreenState status="error" />}
              {/* การเงิน + ทรัพยากร: ค่าจริงจาก API เดิม — แสดงทุกบัญชีตามสถานะจริง
                  ของ endpoint นั้น ๆ (ไม่ขึ้นกับสิทธิ์ของ pulse/plugins และไม่ mock) */}
              <MetricSection
                title="การเงิน"
                status={financeStatus}
                rows={
                  financeData
                    ? [
                        { label: "รายได้รวม (API)", value: `฿${financeData.revenueGross.toLocaleString("th-TH")}` },
                        { label: "ยอดค้างชำระ", value: `฿${financeData.outstandingDebt.toLocaleString("th-TH")}` },
                        { label: "สลิปโอนรอตรวจ", value: `${financeData.unverifiedSlips} รายการ` },
                      ]
                    : []
                }
              />
              <MetricSection
                title="ทรัพยากร"
                status={resourceStatus}
                rows={
                  resourceData
                    ? [
                        { label: "บ่อ/แหล่งวัสดุ", value: `${resourceData.pits} แห่ง` },
                        { label: "ประเภทวัสดุ", value: `${resourceData.materialTypes} ประเภท` },
                      ]
                    : []
                }
              />
              {workspaceStatus === "ready" && (
                <>
                  <UnifiedInbox internalCount={messages.length} externalCount={eventData?.pendingDecisions.length ?? 0} />
                  <PluginContainer plugins={pluginData} status={pluginStatus} />
                  <EventSection title="งานที่เข้ามาใหม่" items={eventData?.newEvents ?? []} empty="ยังไม่มีงานที่เข้ามาใหม่" render={(ev) => (
                    <span>{ev.title ?? ev.event_code} · {ev.event_type ?? "—"}</span>
                  )} />
                  <EventSection title="งานที่กำลังดำเนินการ" items={eventData?.activeJobs ?? []} empty="ยังไม่มีงานที่กำลังดำเนินการ" render={(j) => (
                    <span>{j.order_no} · {j.status} · {j.partner}</span>
                  )} />
                  <EventSection title="งานค้างดำเนินการ" items={eventData?.pendingDocs ?? []} empty="ยังไม่มีงานค้าง" render={(d) => (
                    <span>{d.number} · {d.partner} · {d.amount}</span>
                  )} />
                  <EventSection title="งานที่รอการตัดสินใจ" items={eventData?.pendingDecisions ?? []} empty="ยังไม่มีงานที่รอการตัดสินใจ" render={(x) => (
                    <span>{x.proposed_text ?? "—"}</span>
                  )} />
                  <EventSection title="เหตุการณ์จากบริการที่เชื่อมต่อ" items={eventData?.serviceEvents ?? []} empty="ยังไม่มีเหตุการณ์จากบริการ" render={(ev) => (
                    <span>{ev.event_code} · {ev.event_type ?? "—"} · {ev.title ?? "—"}</span>
                  )} />
                  <div className="event-section">
                    <h3 className="event-section__title">การแจ้งเตือนตามการตั้งค่า</h3>
                    <p className="note">ระบบแจ้งเตือน (notifications) ยังไม่พร้อมใช้งาน — ไม่สร้างข้อมูลปลอม</p>
                  </div>
                </>
              )}
              {workspaceStatus === "ready" && (
                <div className="note" style={{ marginTop: 12 }}>พิมพ์คำสั่ง แนบไฟล์ หรือเปิดเครื่องมือด้านข้าง</div>
              )}
            </div>
          ) : null}
          </>
          )}
        </div>

        {/* ONE COMPOSER — ตำแหน่งเดิมด้านล่างเสมอ ทั้งตอนไม่มี entity และมี entity
            (ซ่อนเมื่อเปิดบทสนทนาภายนอก: session ของลูกค้าแยกจากแชทกับ AI) */}
        {!activeThread && (
        <div className="compose-dock">
          <div className="compose-status" aria-live="polite">
            {sending ? (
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
        <form
          className="compose"
          onSubmit={(e) => {
            e.preventDefault();
            setAttachOpen(false);
            void sendDraft();
          }}
        >
          <textarea
            aria-label="คำสั่ง"
            placeholder="พิมพ์คำสั่งกับ DNA OS…"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && e.nativeEvent.keyCode !== 229) {
                e.preventDefault();
                if (!sending && !uploading && draft.trim()) e.currentTarget.form?.requestSubmit();
              }
            }}
            disabled={sending}
          />
          <div className="row compose-tools">
            {/* + = เพิ่มสิ่งที่เกี่ยวกับข้อความนี้เท่านั้น (ไฟล์/รูป) — เมนูรวมระบบย้ายไป /plugins */}
            <div className="attach-wrap">
              <button
                type="button"
                aria-label="เพิ่มสิ่งที่เกี่ยวกับการสนทนานี้"
                aria-expanded={attachOpen}
                data-tooltip="แนบไฟล์และรูปภาพ"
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
              <Mic />
            </button>
            <button className="send" type="submit" aria-label="ส่งคำสั่ง" data-tooltip="ส่งข้อความ" disabled={sending}>
              <ArrowUp />
            </button>
          </div>
        </form>
        </div>
        )}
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

function DocumentResultView({ title, html }: { title: string; html: string }) {
  const model: BusinessDisplayModel = {
    id: "chat-document",
    title,
    domain: "เอกสาร",
    blocks: [{ kind: "document", id: "doc", title, html }],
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
      // summary = field จาก canonical finance source · rows = canonical rows —
      // BusinessDisplayRenderer = BusinessDisplayRenderer → DataTable ของระบบ (ไม่มี table ใหม่)
      const model: BusinessDisplayModel = {
        id: "chat-finance",
        title: result.title,
        domain: "การเงิน",
        blocks: [
          {
            kind: "fields",
            id: "sum",
            title: "สรุป (canonical finance source)",
            fields: result.summary.map((s) => ({ kind: "field" as const, id: s.id, label: s.label, value: s.value })),
          },
          {
            kind: "table",
            id: "rows",
            title: "เอกสารในเดือนนี้ (แถวจริงจาก canonical)",
            columns: result.table.columns,
            rows: result.table.rows,
          },
        ],
      };
      return (
        <div className="result-block">
          <BusinessDisplayRenderer model={model} />
          {result.notes.length > 0 && (
            <div className="result-notes">
              <RichText text={result.notes.join("\n\n")} />
            </div>
          )}
        </div>
      );
    }
    case "document":
      return <DocumentResultView title={result.title} html={result.html} />;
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
          {result.html && <DocumentResultView title="ตัวอย่างเอกสาร" html={result.html} />}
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
