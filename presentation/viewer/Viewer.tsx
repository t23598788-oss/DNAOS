"use client";

// presentation/viewer — Viewer (canonical VIEWER primitive, Phase 3)
//
// Built only from what UI_PRESENTATION_BOUNDARY_PLAN.md §8 proved exists:
//
//   image     → <img> hand-written in ListColumn (avatar) and login (logo) → kind="image"
//   document  → components/documents/DocumentPreview.tsx renders `iframe.srcdoc = html`
//               where the HTML was produced by engines/documents/engine. This primitive
//               renders the SAME way (srcdoc) แต่รับ HTML ที่ generate เสร็จแล้วเป็น data —
//               ไม่ import engine จึงไม่ทำให้ engine boundary หลุดเข้ามาใน presentation/
//               ต่างจากต้นทางจุดเดียว: กรอบมาจาก container ของ primitive ไม่ได้อยู่บน iframe
//
//   DOCUMENT-RENDERER-V1 (owner, 2026-12-05): เอกสาร A4 หลายหน้า
//     - โหมดกระดาษจริง: ผู้เรียกส่ง documentPageWidth/Height (px ของหนึ่งแผ่น) +
//       documentSheets (จำนวนแผ่น) มาเอง — presentation ไม่ import engines/documents
//       (A4_PAGE / countA4Sheets ยังเป็นความจริงชุดเดียวที่ engines/documents/a4-master)
//     - ย่อทั้งฉบับให้พอดีความกว้างกรอบด้วย ResizeObserver กลไกเดียวกับ DocumentPreview
//       (scale = min(1, กรอบ / ความกว้างกระดาษ)) แล้วเว้นความสูงตามจำนวนแผ่น → ไม่ตัดเนื้อหา
//     - documentHeight (ค่าเริ่มต้น 1100) ยังใช้กับ HTML Preview ที่ไม่ใช่กระดาษ A4 ตามเดิม
//     - iframe ของเอกสารถูก sandbox แบบไม่มี allow-scripts / allow-same-origin
//       (แม่แบบ A4 ไม่มี script) — การเปิดเต็ม/พิมพ์ยังใช้ blob window แยกต่างหากเหมือนเดิม
//   text      → hand-written <pre> in api-explorer / workspace / traces → kind="text"
//   loading   → DocumentPreview's own "กำลังโหลด…" string → `loading`
//   error     → DocumentPreview has none today; the requirement is recorded as a
//               real gap in §8 → `error` (rendered here, nothing else invented)
//   zoom      → Canvas owns `viewport.zoom` + `%` display (Canvas.tsx:76,173,255) and
//               core/workspace/types.ts exports `Viewport`; the same idea arrives here
//               as an optional numeric `zoom` the caller owns.
//   empty     → presentation/feedback/EmptyState (reused)
//
// kind="pdf" (workspace document library, 2026-12-08): the stored PDF is shown
// INLINE in an iframe of the calling page — never a new browser tab, and never a
// re-render of the document. The bytes shown are the issued artifact itself, so
// the A4 layout and the numbers stay exactly as they were issued.

import { useEffect, useRef, useState, type ReactNode } from "react";
import { AlertTriangle, FileQuestion } from "lucide-react";
import EmptyState from "@/presentation/feedback/EmptyState";

export type ViewerKind = "image" | "text" | "document" | "pdf";

export interface ViewerProps {
  kind: ViewerKind;
  /** kind="image" — URL ที่ผู้เรียก resolve มาแล้ว */
  src?: string;
  alt?: string;
  /** kind="text" */
  text?: string;
  /** kind="document" — HTML ที่ engine สร้างเสร็จแล้ว (primitive ไม่รู้จัก engine) */
  html?: string;
  /** kind="pdf" — URL ของไฟล์ (ยังไม่มี implementation) */
  pdfUrl?: string;
  /** ความสูงของ iframe เมื่อ kind="document" — ค่าเริ่มต้น 1100 ตรงกับ DocumentPreview ต้นทาง */
  documentHeight?: number;
  /**
   * kind="document" — โหมดกระดาษจริง (A4): ความกว้างของหนึ่งแผ่น (px)
   * ผู้เรียกเป็นเจ้าของค่า (เช่น A4_PAGE.width ของ engines/documents/a4-master)
   * ส่งคู่กับ documentPageHeight เพื่อเปิดโหมดย่อพอดีความกว้างกรอบ
   */
  documentPageWidth?: number;
  /** kind="document" — ความสูงของหนึ่งแผ่น (px) เช่น A4_PAGE.height */
  documentPageHeight?: number;
  /** kind="document" — จำนวนแผ่นใน HTML (เช่น countA4Sheets(html)) ใช้คำนวณความสูงรวม */
  documentSheets?: number;
  /** ตัวคูณขนาดที่ผู้เรียกเป็นเจ้าของ (หลักฐาน: Canvas viewport.zoom) */
  zoom?: number;
  loading?: boolean;
  loadingMessage?: string;
  error?: string | null;
  emptyMessage?: string;
  /** แถบเครื่องมือด้านบน (zoom control / ปุ่มดาวน์โหลด ฯลฯ) — ผู้เรียกเป็นเจ้าของ */
  toolbar?: ReactNode;
  className?: string;
}

function Missing({ message }: { message: string }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-10 px-4">
      <FileQuestion className="w-6 h-6 text-stone-300 mb-3" />
      <p className="text-xs text-stone-400">{message}</p>
    </div>
  );
}

export default function Viewer({
  kind,
  src,
  alt = "",
  text,
  html,
  pdfUrl,
  documentHeight = 1100,
  documentPageWidth,
  documentPageHeight,
  documentSheets,
  zoom,
  loading = false,
  loadingMessage = "กำลังโหลด…",
  error = null,
  emptyMessage = "ยังไม่มีข้อมูลที่จะแสดง",
  toolbar,
  className = "",
}: ViewerProps) {
  const scale = zoom && zoom > 0 ? { transform: `scale(${zoom})`, transformOrigin: "top left" } : undefined;

  // โหมดกระดาษจริง (A4) — เปิดเมื่อผู้เรียกส่งขนาดแผ่นมาครบทั้งคู่
  const pageWidth = documentPageWidth ?? 0;
  const pageHeight = documentPageHeight ?? 0;
  const pageMode = kind === "document" && Boolean(html) && pageWidth > 0 && pageHeight > 0;
  const sheetHeight = pageHeight * Math.max(1, documentSheets ?? 1);

  const frameWrapRef = useRef<HTMLDivElement>(null);
  const [fitScale, setFitScale] = useState(0);

  // กลไกเดียวกับ components/documents/DocumentPreview.tsx:
  // วัดความกว้างจริงของ container ด้วย ResizeObserver ไม่ใช่ความกว้างหน้าจอ
  useEffect(() => {
    if (!pageMode) return;
    const wrap = frameWrapRef.current;
    if (!wrap) return;
    const measure = () => {
      const width = wrap.clientWidth;
      if (width > 0) setFitScale(Math.min(1, width / pageWidth));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    return () => observer.disconnect();
  }, [pageMode, pageWidth, html]);

  let body: ReactNode;

  if (loading) {
    body = <div className="py-10 px-4 text-center text-xs text-stone-400">{loadingMessage}</div>;
  } else if (error) {
    body = (
      <div className="flex flex-col items-center justify-center text-center gap-2 py-10 px-4">
        <AlertTriangle className="w-5 h-5 text-amber-500" />
        <p className="text-xs text-stone-500">{error}</p>
      </div>
    );
  } else if (kind === "pdf") {
    body = pdfUrl ? (
      <iframe
        title={alt || "pdf"}
        src={pdfUrl}
        className="w-full bg-white"
        style={{ height: documentHeight, border: 0, ...(scale ?? {}) }}
      />
    ) : (
      <Missing message="ไม่พบไฟล์ PDF ของเอกสารนี้" />
    );
  } else if (kind === "image") {
    body = src ? (
      // eslint-disable-next-line @next/next/no-img-element -- รูปแบบเดียวกับ ListColumn/login ที่ใช้ <img> อยู่แล้ว
      <img src={src} alt={alt} style={scale} className="max-w-none" />
    ) : (
      <EmptyState message={emptyMessage} />
    );
  } else if (kind === "text") {
    body = text ? (
      <pre
        style={scale}
        className="text-xs text-stone-700 whitespace-pre-wrap break-words p-3 bg-stone-50 rounded-lg"
      >
        {text}
      </pre>
    ) : (
      <EmptyState message={emptyMessage} />
    );
  } else if (!html) {
    body = <EmptyState message={emptyMessage} />;
  } else if (pageMode) {
    // เอกสาร A4: iframe ตรึงที่ขนาดกระดาษจริงแล้วย่อด้วย transform ให้พอดีกรอบ
    // ความสูงของกล่องนอก = ความสูงกระดาษทั้งฉบับ × scale → เนื้อหาไม่ถูกตัด
    body = (
      <div
        ref={frameWrapRef}
        className="relative w-full"
        style={{ height: Math.round(sheetHeight * fitScale) }}
      >
        <iframe
          title={alt || "document"}
          srcDoc={html}
          scrolling="no"
          // ไม่มี allow-scripts / allow-same-origin: เอกสารในกรอบรันสคริปต์หรือ
          // เข้าถึง origin ของแอปไม่ได้ · ปุ่ม "เปิดเต็ม / พิมพ์" แยกไป blob window
          sandbox=""
          className="bg-white"
          style={{
            width: pageWidth,
            height: sheetHeight,
            border: 0,
            position: "absolute",
            top: 0,
            left: 0,
            transform: `scale(${fitScale || 0})`,
            transformOrigin: "top left",
          }}
        />
      </div>
    );
  } else {
    body = (
      <iframe
        title={alt || "document"}
        srcDoc={html}
        // HTML Preview ที่ไม่ใช่กระดาษ A4 ยังใช้ documentHeight ตามเดิม
        // sandbox เดียวกัน: ไม่มี allow-scripts / allow-same-origin
        sandbox=""
        className="w-full bg-white"
        style={{ height: documentHeight, border: 0, ...(scale ?? {}) }}
      />
    );
  }

  return (
    <div className={"flex flex-col bg-white border border-stone-200 rounded-xl overflow-hidden " + className}>
      {toolbar && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-b border-stone-100 flex-shrink-0">
          {toolbar}
        </div>
      )}
      <div className="overflow-auto">{body}</div>
    </div>
  );
}
