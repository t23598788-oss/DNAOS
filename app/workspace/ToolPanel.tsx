"use client";

/**
 * ToolPanel — กรอบมาตรฐานของ "พื้นที่แสดงผลเครื่องมือ" (Plugin) ที่เปิดภายใน Workspace
 *
 * หลักการเดียวกับทุกเครื่องมือ (owner 2026-12-02):
 *   - ปุ่มกากบาท (X) มุมขวาบน = ปิดเฉพาะเครื่องมือนี้ กลับสู่ Workspace หลัก
 *     (router.push("/workspace") — ไม่ reload, ไม่ออกจากระบบ, session คงอยู่)
 *   - มาตรฐานสีชุดเดียว: พื้นหลัก #FFFFFF · พื้นที่ข้อมูล #F7F7F5 ·
 *     ตัวอักษรหลัก #202020 · รอง #626262 · เส้นขอบ #D4D4D4
 *   - หัวเรื่องกลืนเป็นพื้นเดียวกับ Workspace (ไม่มีกรอบ/เส้นคั่นซ้อนอีกชั้น)
 *     พื้นที่ข้อมูลเป็นตัวเลื่อนได้ตัวเดียว — หัวเรื่อง + ปุ่ม X อยู่กับที่เสมอ
 *
 * UI/CSS เท่านั้น — ไม่เรียก API และไม่แตะข้อมูล/สิทธิ์
 */
import type { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";

/** มาตรฐานสี + กรอบของพื้นที่เครื่องมือ (ใช้ร่วมกับ ToolCloseButton) */
export const TOOL_SURFACE_CSS = `
.tool-surface{--ts-paper:#ffffff;--ts-data:#f7f7f5;--ts-ink:#202020;--ts-muted:#626262;--ts-line:#d4d4d4;
  display:flex;flex-direction:column;flex:1 1 auto;min-height:0;height:100%;
  background:transparent;color:var(--ts-ink);
  font-family:var(--dna-font-base,'Sarabun',Tahoma,system-ui,sans-serif);
  border:0;border-radius:0}
/* หัวเรื่อง = พื้นเดียวกับ Workspace ไม่มีพื้น/เส้นขอบของตัวเอง */
.tool-surface__bar{display:flex;align-items:center;gap:12px;padding:0 0 10px;flex:0 0 auto;background:transparent;border-bottom:0}
.tool-surface__titles{min-width:0}
.tool-surface__title{margin:0;font-size:16px;font-weight:700;line-height:1.35;color:var(--ts-ink);letter-spacing:0}
.tool-surface__sub{margin:1px 0 0;font-size:12px;line-height:1.45;color:var(--ts-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* พื้นที่ข้อมูลตัวเดียวที่เลื่อนได้ — หัวเรื่องและปุ่ม X ไม่เลื่อนตาม */
.tool-surface__body{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;background:transparent}
.tool-surface__close,#dna-frame .tool-surface__close{--ts-line:#d4d4d4;--ts-data:#f7f7f5;--ts-ink:#202020;--ts-muted:#626262;
  margin-left:auto;flex:0 0 34px;width:34px;height:34px;min-height:34px;padding:0;
  display:inline-flex;align-items:center;justify-content:center;cursor:pointer;
  border:1px solid var(--ts-line);border-radius:9px;background:var(--ts-data);color:var(--ts-muted);
  font:inherit;transition:background .15s ease,color .15s ease,border-color .15s ease}
.tool-surface__close svg{width:15px;height:15px}
.tool-surface__close:hover,.tool-surface__close:focus-visible{background:#ececea;border-color:#b9b9b9;color:var(--ts-ink)}
.tool-surface__close:focus-visible{outline:2px solid var(--ts-ink);outline-offset:2px}
`;

/**
 * ปุ่มปิดเครื่องมือ — ใช้กับพื้นที่เครื่องมือที่ไม่ได้อยู่ในกรอบ ToolPanel
 * (เช่นหน้าที่มี header ของตัวเอง) แต่ต้องมีพฤติกรรม/สีเดียวกัน
 */
export function ToolCloseButton({
  label = "ปิดเครื่องมือและกลับสู่ Workspace",
  onClose,
}: {
  label?: string;
  /** ถ้าไม่ส่ง: ปิดเครื่องมือ = กลับ Workspace หลัก (ไม่ reload, session คงอยู่) */
  onClose?: () => void;
}) {
  const router = useRouter();
  return (
    <>
      <style>{TOOL_SURFACE_CSS}</style>
      <button
        type="button"
        className="tool-surface__close"
        onClick={() => (onClose ? onClose() : router.push("/workspace"))}
        aria-label={label}
        data-tooltip="ปิดเครื่องมือ"
        data-tooltip-pos="bottom"
      >
        <X />
      </button>
    </>
  );
}

export function ToolPanel({
  title,
  subtitle,
  children,
  closeLabel,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  closeLabel?: string;
}) {
  const router = useRouter();
  return (
    <section className="tool-surface" aria-label={title}>
      <style>{TOOL_SURFACE_CSS}</style>
      <header className="tool-surface__bar">
        <div className="tool-surface__titles">
          <h1 className="tool-surface__title">{title}</h1>
          {subtitle ? <p className="tool-surface__sub">{subtitle}</p> : null}
        </div>
        <button
          type="button"
          className="tool-surface__close"
          onClick={() => router.push("/workspace")}
          aria-label={closeLabel ?? "ปิดเครื่องมือและกลับสู่ Workspace"}
          data-tooltip="ปิดเครื่องมือ"
          data-tooltip-pos="bottom"
        >
          <X />
        </button>
      </header>
      <div className="tool-surface__body">{children}</div>
    </section>
  );
}
