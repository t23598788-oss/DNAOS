"use client";

/**
 * BusinessDisplayRenderer — ตัวแสดงผลเดียวของ BusinessDisplayModel
 *
 * PRESENTATION-ALIGNMENT (2026-12-09): เดิม renderer รองรับแค่ fields / table /
 * document ส่วน block อื่นที่ display model ประกาศไว้แล้ว (lines, tree, diff,
 * problems, search, references, conversation) คืน null → ข้อมูลจริงที่ถูกแปลง
 * เป็น block เหล่านั้นหายไปทั้งก้อนที่จอ. ตอนนี้ทุก block kind ถูกแสดงด้วย
 * primitive เดิมของระบบเท่านั้น:
 *   fields       → panels/Inspector (variant="panel")
 *   table        → table/DataTable
 *   document     → viewer/Viewer (kind="document")
 *   media        → viewer/Viewer (kind="image" | "pdf") — รูปโปรไฟล์ LINE รูปแชท เอกสาร
 *   map          → viewer/MapView
 *   timeline     → panels/PartnerTimeline (PartnerSummaryCard + PartnerTimelineList)
 *   conversation → ข้อความต้นฉบับตามลำดับเวลา (id = messages.id)
 *   lines/tree/diff/problems/search/references → แถวข้อมูลเดิม ไม่มีการ์ด/หน้าจอใหม่
 *
 * ไม่มี renderer ใหม่ ไม่มีข้อมูลจำลอง: ทุกค่าและรหัสอ้างอิงมาจาก display model
 * ที่ผู้เรียกสร้างจากแถวต้นทาง (ref = id ของแถว/ไฟล์นั้น)
 */

import Inspector, { type InspectorField } from "@/presentation/panels/Inspector";
import DataTable from "@/presentation/table/DataTable";
import Viewer from "@/presentation/viewer/Viewer";
import MapView from "@/presentation/viewer/MapView";
import { PartnerSummaryCard, PartnerTimelineList } from "@/presentation/panels/PartnerTimeline";
import EmptyState from "@/presentation/feedback/EmptyState";
import { AlertTriangle } from "lucide-react";
import type { BusinessDisplayModel, DisplayBlock, DisplayItem, MediaBlockItem, Tone } from "./businessDisplayModel";

const TONE_TEXT: Record<Tone, string> = {
  default: "text-stone-700",
  success: "text-emerald-600",
  warning: "text-amber-600",
  danger: "text-rose-600",
  muted: "text-stone-400",
};

const TONE_CHIP: Record<Tone, string> = {
  default: "bg-stone-100 text-stone-600",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-rose-50 text-rose-700",
  muted: "bg-stone-50 text-stone-400",
};

/** รหัสอ้างอิงต้นทาง — แสดงคู่กับข้อมูลทุกครั้งเพื่อให้ตรวจสอบย้อนกลับได้ */
function Ref({ value }: { value?: string }) {
  if (!value) return null;
  return (
    <code className="font-mono text-[10px] text-stone-400 truncate" title={value}>
      {value}
    </code>
  );
}

function BlockHeader({ title, hint }: { title?: string; hint?: string }) {
  if (!title && !hint) return null;
  return (
    <div className="flex flex-wrap items-baseline gap-2 border-b border-[#E9E1D6] px-2 py-1.5">
      {title && (
        <span className="text-[11px] font-semibold uppercase tracking-wide text-stone-500">{title}</span>
      )}
      {hint && <span className="text-[10px] text-stone-400">{hint}</span>}
    </div>
  );
}

/** DisplayItem ทุกชนิด (ใช้ทั้งใน lines และ block ที่มี item ย่อย) */
function Item({ item }: { item: DisplayItem }) {
  switch (item.kind) {
    case "text":
      return (
        <p className={"text-xs " + (item.mono ? "font-mono " : "") + TONE_TEXT[item.tone ?? "default"]}>
          {item.text}
        </p>
      );

    case "field": {
      const changed = item.before !== undefined || item.after !== undefined;
      return (
        <div className="flex items-baseline justify-between gap-3 py-1">
          <span className="flex-shrink-0 text-[11px] text-stone-400">{item.label}</span>
          <span className={"text-right text-xs " + TONE_TEXT[item.tone ?? "default"]}>
            {changed ? (
              <>
                <span className="text-stone-400">{item.before ?? "—"}</span>
                <span className="px-1 text-stone-400">→</span>
                {item.after ?? "—"}
              </>
            ) : (
              item.value
            )}
          </span>
        </div>
      );
    }

    case "tree":
      return (
        <div style={{ paddingLeft: 4 + item.depth * 14 }} className="flex items-center gap-1.5 py-0.5">
          <span className="w-3 flex-shrink-0 text-[10px] text-stone-400">
            {item.expandable ? (item.expanded ? "▾" : "▸") : ""}
          </span>
          <span
            className={
              "text-xs " +
              TONE_TEXT[item.tone ?? "default"] +
              (item.expandable ? " font-semibold" : "") +
              (item.selected ? " underline" : "")
            }
          >
            {item.label}
          </span>
          {item.badge !== undefined && (
            <span className="rounded bg-stone-100 px-1 text-[10px] text-stone-500">{item.badge}</span>
          )}
          <Ref value={item.ref} />
        </div>
      );

    case "group":
      return (
        <p className="pt-2 text-[11px] font-semibold text-stone-500">
          {item.label}
          {item.count !== undefined && <span className="ml-1 text-stone-400">({item.count})</span>}
        </p>
      );

    case "separator":
      return (
        <div className="my-1.5 flex items-center gap-2">
          <div className="h-px flex-1 bg-[#F0EBE5]" />
          {item.label && <span className="text-[10px] text-stone-400">{item.label}</span>}
          <div className="h-px flex-1 bg-[#F0EBE5]" />
        </div>
      );

    case "badge":
      return (
        <span className={"inline-block rounded px-1.5 py-0.5 text-[10px] font-semibold " + TONE_CHIP[item.tone ?? "default"]}>
          {item.label}
        </span>
      );

    case "problem":
      return (
        <div className="flex items-start gap-2 py-1">
          <AlertTriangle
            className={
              "mt-0.5 h-3.5 w-3.5 flex-shrink-0 " +
              (item.severity === "error" ? "text-rose-500" : item.severity === "warning" ? "text-amber-500" : "text-stone-400")
            }
          />
          <div className="min-w-0">
            <p className="text-xs text-stone-700">{item.message}</p>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] text-stone-400">{item.source}</span>
              <Ref value={item.location} />
            </div>
          </div>
        </div>
      );

    case "diff":
      return (
        <div className="flex flex-wrap items-baseline gap-2 py-1">
          <span className="text-xs text-stone-700">{item.label}</span>
          <span className="text-[11px] text-stone-400">{item.before}</span>
          <span className="text-[11px] text-stone-400">→</span>
          <span
            className={
              "text-[11px] " +
              (item.state === "added" ? "text-emerald-600" : item.state === "missing" ? "text-rose-600" : "text-amber-600")
            }
          >
            {item.after}
          </span>
        </div>
      );

    case "search": {
      const match = item.match;
      return (
        <div className="py-1">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[11px] text-stone-500">{item.source}</span>
            <span className="font-mono text-[10px] text-stone-400">line {item.line}</span>
          </div>
          <p className="font-mono text-[11px] text-stone-700">
            {match ? (
              <>
                {item.text.slice(0, match.start)}
                <mark className="bg-amber-100 text-stone-800">{item.text.slice(match.start, match.start + match.length)}</mark>
                {item.text.slice(match.start + match.length)}
              </>
            ) : (
              item.text
            )}
          </p>
        </div>
      );
    }

    case "reference":
      return (
        <div className="flex items-baseline justify-between gap-2 py-1">
          <a
            href={item.target}
            className={"truncate text-xs hover:underline " + TONE_TEXT[item.tone ?? "default"]}
          >
            {item.label}
          </a>
          <Ref value={item.target} />
        </div>
      );

    default:
      return null;
  }
}

function MediaCard({ item }: { item: MediaBlockItem }) {
  return (
    <figure className="overflow-hidden rounded-lg border border-[#E9E1D6] bg-white">
      {item.media === "image" && item.src ? (
        <Viewer kind="image" src={item.src} alt={item.name} className="border-0 rounded-none" />
      ) : item.media === "pdf" && item.src ? (
        <Viewer kind="pdf" pdfUrl={item.src} alt={item.name} documentHeight={320} className="border-0 rounded-none" />
      ) : (
        <div className="px-3 py-4">
          <p className="text-xs text-stone-600">{item.name}</p>
          <p className="text-[10px] text-stone-400">
            {[item.mime, item.size ? Math.max(1, Math.round(item.size / 1024)) + " KB" : null]
              .filter(Boolean)
              .join(" · ") || "ไม่ทราบชนิดไฟล์"}
          </p>
        </div>
      )}
      <figcaption className="border-t border-[#F0EBE5] px-2 py-1">
        {item.caption && <p className="text-[11px] text-stone-600">{item.caption}</p>}
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="truncate text-[10px] text-stone-400">{item.name}</span>
          <Ref value={item.ref} />
        </div>
      </figcaption>
    </figure>
  );
}

function Block({ block }: { block: DisplayBlock }) {
  switch (block.kind) {
    case "fields": {
      // reuse primitive เดิม: panels/Inspector (variant="panel" = ไม่มีกรอบ/ปุ่มปิด)
      const fields: InspectorField[] = block.fields.map((f) => ({
        label: f.label,
        value:
          f.before !== undefined || f.after !== undefined
            ? `${f.before ?? "—"} → ${f.after ?? "—"}`
            : f.value,
        tone: !f.tone || f.tone === "muted" ? "default" : f.tone,
      }));
      return (
        <div className="h-[240px] overflow-hidden rounded-lg border border-[#E9E1D6]">
          <Inspector title={block.title ?? "Fields"} fields={fields} onClose={() => {}} variant="panel" />
        </div>
      );
    }

    case "table":
      return (
        <div className="overflow-hidden rounded-lg border border-[#E9E1D6]">
          <BlockHeader title={block.title} hint={block.rows.length ? block.rows.length + " แถว" : undefined} />
          <DataTable<string[]>
            columns={block.columns.map((c) => ({ key: c.key, label: c.label }))}
            rows={block.rows}
            rowKey={(_, i) => String(i)}
            renderCell={(row, column) => {
              const idx = block.columns.findIndex((c) => c.key === column.key);
              return row[idx] ?? "";
            }}
            emptyMessage="ยังไม่มีข้อมูล"
          />
        </div>
      );

    case "document":
      return (
        <div className="overflow-hidden rounded-lg border border-[#E9E1D6]">
          <BlockHeader title={block.title} />
          {block.documentPageWidth && block.documentPageHeight ? (
            <Viewer
              kind="document"
              html={block.html}
              documentPageWidth={block.documentPageWidth}
              documentPageHeight={block.documentPageHeight}
              documentSheets={block.documentSheets}
            />
          ) : (
            <Viewer kind="document" html={block.html} documentHeight={260} />
          )}
        </div>
      );

    case "media":
      return (
        <div className="px-2 py-2">
          <BlockHeader title={block.title} hint={block.items.length ? block.items.length + " ไฟล์" : undefined} />
          {block.items.length === 0 ? (
            <EmptyState message="ยังไม่มีรูปหรือไฟล์ของรายการนี้" />
          ) : (
            <div className="grid gap-2 pt-2 sm:grid-cols-2">
              {block.items.map((item) => (
                <MediaCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>
      );

    case "map":
      return (
        <div className="px-2 py-2">
          <BlockHeader title={block.title} hint={block.markers.length ? block.markers.length + " จุด" : undefined} />
          <div className="pt-2">
            <MapView
              title={block.title ?? "แผนที่"}
              markers={block.markers.map((m) => ({ id: m.id, label: m.label, x: m.x, y: m.y, tone: m.tone }))}
              onClose={() => {}}
            />
          </div>
          {block.markers.some((m) => m.ref) && (
            <ul className="mt-2 space-y-0.5">
              {block.markers.map((m) => (
                <li key={m.id} className="flex items-baseline justify-between gap-2">
                  <span className="truncate text-[10px] text-stone-500">
                    {m.label}
                    {m.lat !== undefined && m.lng !== undefined ? ` · ${m.lat}, ${m.lng}` : ""}
                  </span>
                  <Ref value={m.ref} />
                </li>
              ))}
            </ul>
          )}
        </div>
      );

    case "timeline":
      return (
        <div className="px-3 py-3">
          <BlockHeader title={block.title} hint={block.items.length ? block.items.length + " เหตุการณ์" : undefined} />
          <div className="pt-3">
            {block.summary && <PartnerSummaryCard summary={block.summary} />}
            <PartnerTimelineList items={block.items} />
          </div>
        </div>
      );

    case "conversation":
      return (
        <div className="px-3 py-2">
          <BlockHeader title={block.title} hint={block.messages.length ? block.messages.length + " ข้อความ" : undefined} />
          {block.messages.length === 0 ? (
            <EmptyState message="ยังไม่มีข้อความของบทสนทนานี้" />
          ) : (
            <ol className="space-y-2 pt-2">
              {block.messages.map((m) => (
                <li
                  key={m.id}
                  className={
                    "rounded-lg px-2.5 py-2 " +
                    (m.role === "assistant" ? "bg-[#F4F8FF] border border-[#DDE7F7]" : "bg-[#F7F7F5] border border-[#E9E1D6]")
                  }
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[10px] font-semibold text-stone-500">
                      {m.sender ?? (m.role === "assistant" ? "เรา" : "ผู้ติดต่อ")}
                      {m.channel && <span className="ml-1 font-normal text-stone-400">· {m.channel}</span>}
                    </span>
                    {m.at && <span className="text-[10px] text-stone-400">{m.at}</span>}
                  </div>
                  {m.text && <p className="mt-0.5 whitespace-pre-wrap break-words text-xs text-stone-700">{m.text}</p>}
                  <div className="mt-1 flex flex-wrap items-baseline gap-2">
                    {m.mediaRef && <span className="text-[10px] text-stone-500">ไฟล์แนบ · {m.mediaRef}</span>}
                    <Ref value={m.id} />
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      );

    case "lines":
      return (
        <div className="space-y-1 px-3 py-2">
          <BlockHeader title={block.title} />
          {block.items.length === 0 ? (
            <EmptyState message="ยังไม่มีรายการ" />
          ) : (
            block.items.map((item) => <Item key={item.id} item={item} />)
          )}
        </div>
      );

    case "tree":
      return (
        <div className="px-2 py-2">
          <BlockHeader title={block.title} hint={block.items.length ? block.items.length + " รายการ" : undefined} />
          <div className="pt-1">
            {block.items.length === 0 ? (
              <EmptyState message="ยังไม่มีรายการ" />
            ) : (
              block.items.map((item) => <Item key={item.id} item={item} />)
            )}
          </div>
        </div>
      );

    case "diff":
      return (
        <div className="px-3 py-2">
          <BlockHeader title={block.title} />
          {block.items.length === 0 ? (
            <EmptyState message="ไม่มีการเปลี่ยนแปลง" />
          ) : (
            block.items.map((item) => <Item key={item.id} item={item} />)
          )}
        </div>
      );

    case "problems":
      return (
        <div className="px-3 py-2">
          <BlockHeader title={block.title} hint={block.items.length ? block.items.length + " รายการ" : undefined} />
          {block.items.length === 0 ? (
            <EmptyState message="ไม่พบปัญหา" />
          ) : (
            block.items.map((item) => <Item key={item.id} item={item} />)
          )}
        </div>
      );

    case "search":
      return (
        <div className="px-3 py-2">
          <BlockHeader title={block.title} hint={block.items.length ? block.items.length + " ผลลัพธ์" : undefined} />
          {block.items.length === 0 ? (
            <EmptyState message="ไม่พบผลการค้นหา" />
          ) : (
            block.items.map((item) => <Item key={item.id} item={item} />)
          )}
        </div>
      );

    case "references":
      return (
        <div className="px-3 py-2">
          <BlockHeader title={block.title} />
          {block.items.length === 0 ? (
            <EmptyState message="ยังไม่มีรายการอ้างอิง" />
          ) : (
            block.items.map((item) => <Item key={item.id} item={item} />)
          )}
        </div>
      );

    default:
      return null;
  }
}

export function BusinessDisplayRenderer({ model }: { model: BusinessDisplayModel }) {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E9E1D6] bg-[#FDFBF8]">
      <div className="flex flex-wrap items-baseline gap-2 border-b border-[#E9E1D6] px-2.5 py-2">
        <span className="text-xs font-semibold text-stone-800">{model.title}</span>
        <span className="text-[10px] text-stone-400">{model.domain}</span>
      </div>
      <div className="divide-y divide-[#F0EBE5]">
        {model.blocks.map((block) => <Block key={block.id} block={block} />)}
      </div>
    </div>
  );
}
