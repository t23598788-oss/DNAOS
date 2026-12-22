"use client";

/**
 * Tooltip มาตรฐานกลางของ Workspace (owner 2026-12-02)
 *
 * ชุดเดียวใช้กับไอคอนทุกตำแหน่ง — วิธีใช้: ใส่ `data-tooltip="คำอธิบาย"`
 * บนปุ่ม/ลิงก์ไอคอน (และ `data-tooltip-pos="top|bottom|left|right"` ถ้าต้องการ
 * กำหนดด้าน) แล้ว mount `<TooltipLayer />` หนึ่งครั้งต่อหน้า
 *
 *   - แสดงเมื่อ hover และเมื่อ Keyboard focus (:focus) — ไม่ต้องใช้ title ของเบราว์เซอร์
 *   - อ่านคำอธิบายจาก attribute ตอนเปิด จึงไม่ต้องส่ง state ผ่านปุ่มแต่ละตัว
 *   - วาดผ่าน portal ที่ document.body → ไม่ถูก overflow/transform ของ Sidebar
 *     หรือกรอบเครื่องมือตัด และไม่ดัน layout ของปุ่มอื่น
 *   - pointer-events:none + ซ่อนทันทีเมื่อเมาส์ออก/เลื่อนจอ/Esc
 *
 * UI เท่านั้น — ไม่เรียก API และไม่แตะข้อมูล/สิทธิ์
 */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";

export const TOOLTIP_CSS = `
.dna-tip{position:fixed;z-index:2147483000;pointer-events:none;
  max-width:min(280px,calc(100vw - 16px));padding:4px 9px;
  background:#202020;color:#ffffff;border:1px solid #202020;border-radius:6px;
  font-family:var(--dna-font-base,'Sarabun',Tahoma,system-ui,sans-serif);
  font-size:11.5px;font-weight:500;line-height:1.5;letter-spacing:.1px;
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  box-shadow:0 4px 14px rgba(32,32,32,.22);animation:dna-tip-in .12s ease-out}
@keyframes dna-tip-in{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.dna-tip{animation:none}}
`;

type Placement = "top" | "bottom" | "left" | "right";
type Tip = { text: string; x: number; y: number; placement: Placement; plain: boolean };

/** ระยะห่างจากขอบปุ่ม — กะทัดรัด ไม่ทับปุ่มที่อยู่ติดกัน */
const GAP = 7;

/**
 * คำนวณตำแหน่งจากกรอบจริงของปุ่ม แล้วพลิกด้านอัตโนมัติเมื่อชิดขอบจอ
 * (approxWidth ใช้กันไม่ให้ tooltip ล้นขอบแนวนอน — ข้อความสั้น ไม่ต้องวัดจริง)
 */
function computeTip(el: HTMLElement, text: string): Tip {
  const r = el.getBoundingClientRect();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const pref = (el.getAttribute("data-tooltip-pos") as Placement | null) ?? "top";
  const width = Math.min(280, Math.max(56, text.length * 6.6 + 18));

  const placement: Placement =
    pref === "top" && r.top < 40 ? "bottom"
    : pref === "bottom" && r.bottom > vh - 40 ? "top"
    : pref === "right" && r.right + GAP + width > vw - 8 ? "left"
    : pref === "left" && r.left - GAP - width < 8 ? "right"
    : pref;

  if (placement === "top" || placement === "bottom") {
    const half = width / 2 + 8;
    const x = Math.min(Math.max(r.left + r.width / 2, half), Math.max(half, vw - half));
    const y = placement === "top" ? r.top - GAP : r.bottom + GAP;
    return { text, x, y, placement, plain: el.matches("#dna-frame > button.corner.right") };
  }

  const x = placement === "right" ? r.right + GAP : r.left - GAP;
  const y = Math.min(Math.max(r.top + r.height / 2, 20), vh - 20);
  return { text, x, y, placement, plain: el.matches("#dna-frame > button.corner.right") };
}

function tipStyle(tip: Tip): CSSProperties {
  const base: CSSProperties = { left: tip.x, top: tip.y, ...(tip.plain ? { boxShadow: "none", animation: "none" } : {}) };
  if (tip.placement === "top") return { ...base, transform: "translate(-50%,-100%)" };
  if (tip.placement === "bottom") return { ...base, transform: "translate(-50%,0)" };
  if (tip.placement === "right") return { ...base, transform: "translate(0,-50%)" };
  return { ...base, transform: "translate(-100%,-50%)" };
}

export function TooltipLayer() {
  const [tip, setTip] = useState<Tip | null>(null);
  const timer = useRef<number | null>(null);
  const active = useRef<Element | null>(null);

  useEffect(() => {
    const clearTimer = () => {
      if (timer.current !== null) {
        window.clearTimeout(timer.current);
        timer.current = null;
      }
    };
    const hide = () => {
      clearTimer();
      active.current = null;
      setTip(null);
    };
    const showNow = (el: Element) => {
      const text = el.getAttribute("data-tooltip");
      if (!text) return;
      clearTimer();
      active.current = el;
      setTip(computeTip(el as HTMLElement, text));
    };
    const schedule = (el: Element) => {
      if (!el.getAttribute("data-tooltip")) return;
      if (active.current === el && timer.current === null) return;
      clearTimer();
      active.current = el;
      timer.current = window.setTimeout(() => {
        timer.current = null;
        if (el.isConnected) showNow(el);
      }, 90);
    };
    const closestTip = (target: EventTarget | null) =>
      target instanceof Element ? target.closest("[data-tooltip]") : null;

    const onPointerOver = (e: PointerEvent) => {
      const el = closestTip(e.target);
      if (el) schedule(el);
    };
    const onPointerOut = (e: PointerEvent) => {
      const el = active.current;
      if (!el) return;
      const to = e.relatedTarget;
      if (to instanceof Node && el.contains(to)) return;
      if (to instanceof Element && to.closest("[data-tooltip]") === el) return;
      hide();
    };
    const onFocusIn = (e: FocusEvent) => {
      const el = closestTip(e.target);
      if (el) showNow(el);
    };
    const onFocusOut = (e: FocusEvent) => {
      if (active.current && e.target === active.current) hide();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") hide();
    };

    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    document.addEventListener("keydown", onKeyDown);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      clearTimer();
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", onFocusOut, true);
      document.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, []);

  return (
    <>
      <style>{TOOLTIP_CSS}</style>
      {tip ? createPortal(
        <div className="dna-tip" role="tooltip" style={tipStyle(tip)}>
          {tip.text}
        </div>,
        document.body,
      ) : null}
    </>
  );
}
