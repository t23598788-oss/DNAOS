"use client";

/**
 * BusinessSidebar — ฝั่งขวาของ Workspace เดียว
 *
 * รวมข้อมูลฝั่งเจ้าของธุรกิจไว้ที่เดียว โดยอ่านจาก API เดิม (/api/admin/pulse)
 * และเชื่อมไปหน้าธุรกิจเดิมทุกเส้นทาง (ไม่สร้างระบบ/หน้าใหม่):
 * ทรัพยากร · ราคาขาย · เวลารับงาน · เอกสาร · การเงิน ·
 * กิจกรรม · การขนส่ง
 *
 * ไม่มีข้อมูลตัวอย่าง: ไม่มี session/สิทธิ์ = แสดงสถานะตามจริง
 */

import { useCallback, useEffect, useState } from "react";
import {
  Activity, Boxes, Building2, ChevronRight, FileText, RefreshCw,
  Truck, Wallet, X, Clock, Tag,
} from "lucide-react";
import Link from "next/link";

type PulseMetrics = { todayRevenue: number; activeJobs: number; pendingDocs: number };
type ReadState = "loading" | "unauthorized" | "forbidden" | "error" | "ready";

const SECTIONS = [
  { label: "ข้อมูลนิติบุคคล", desc: "ค้นหา ตรวจสอบ และติดตามข้อมูลบริษัทจากทะเบียนสาธารณะ", href: "/workspace/business-intelligence", icon: Building2 },
  { label: "ทรัพยากร", desc: "สินค้า วัสดุ และราคาทุน", href: "/admin/pits", icon: Boxes },
  { label: "ข้อมูลสินค้าและราคา", desc: "กรอกข้อมูลสินค้าและราคาของแต่ละรายการให้ครบ GNEVS จะใช้ข้อมูลเหล่านี้ร่วมกับเหตุการณ์ที่บันทึกไว้ เพื่อประสานงานกับระบบหลังบ้านที่เชื่อมต่อ", href: "/admin/quotation-queue", icon: Tag },
  { label: "ระบบจัดคิวงานอัตโนมัติ", desc: "งานที่รับและกำหนดการ", href: "/admin/jobs", icon: Clock },
  { label: "เอกสาร", desc: "ระบบออกเอกสารอัตโนมัติ · ใบเสนอราคา ใบส่งของ และใบเสร็จ", href: "/admin/documents", icon: FileText },
  { label: "ระบบติดตามการชำระเงินอัตโนมัติ", desc: "รายรับ รายจ่าย และภาษี", href: "/admin/finance", icon: Wallet },
  { label: "กิจกรรม", desc: "เหตุการณ์และงานที่รอตัดสินใจ", href: "/admin/event-inbox", icon: Activity },
  { label: "ระบบจับคู่ขนส่งอัตโนมัติ", desc: "งานขนส่งและผู้รับเหมา", href: "/admin/jobs", icon: Truck },
] as const;

function thb(n: number) {
  return n.toLocaleString("th-TH", { maximumFractionDigits: 0 });
}

export function BusinessSidebar({ onClose }: { onClose: () => void }) {
  const [state, setState] = useState<ReadState>("loading");
  const [metrics, setMetrics] = useState<PulseMetrics | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/admin/pulse", { cache: "no-store", signal });
      if (res.status === 401) { setState("unauthorized"); return; }
      if (res.status === 403) { setState("forbidden"); return; }
      if (!res.ok) { setState("error"); return; }
      const data = await res.json().catch(() => null);
      const m = data?.metrics;
      setMetrics({
        todayRevenue: Number(m?.todayRevenue) || 0,
        activeJobs: Number(m?.activeJobs) || 0,
        pendingDocs: Number(m?.pendingDocs) || 0,
      });
      setState("ready");
    } catch (error) {
      if ((error as Error)?.name === "AbortError") return;
      setState("error");
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);

  return (
    <aside className="workspace-sidebar business-sidebar" aria-label="ข้อมูลธุรกิจของเจ้าของ">
      <div className="sb-head">
        <div>
          <div className="sb-title">ธุรกิจของฉัน</div>
        </div>
        <button type="button" className="sb-close" onClick={onClose} aria-label="ปิดข้อมูลธุรกิจ" data-tooltip="ปิด" data-tooltip-pos="bottom">
          <X />
        </button>
      </div>

      <div className="sb-body">
        {state === "loading" && <p role="status" className="biz-note">กำลังโหลดข้อมูลธุรกิจ…</p>}
        {state === "unauthorized" && <p className="biz-note">เข้าสู่ระบบเพื่อดูข้อมูลธุรกิจของบัญชีนี้</p>}
        {state === "error" && (
          <div className="biz-error">
            <p role="alert" className="biz-note">โหลดข้อมูลธุรกิจไม่สำเร็จ</p>
            <button type="button" className="biz-retry" onClick={() => void load()}>
              <RefreshCw size={13} aria-hidden="true" /> ลองอีกครั้ง
            </button>
          </div>
        )}

        {state === "ready" && metrics && (
          <dl className="biz-metrics" aria-label="ภาพรวมวันนี้">
            <div>
              <dt>งานที่กำลังทำ</dt>
              <dd>{thb(metrics.activeJobs)}</dd>
            </div>
            <div>
              <dt>งานค้างดำเนินการ</dt>
              <dd>{thb(metrics.pendingDocs)}</dd>
            </div>
            <div>
              <dt>รายรับวันนี้</dt>
              <dd>฿{thb(metrics.todayRevenue)}</dd>
            </div>
          </dl>
        )}

        <ul className="settings-list">
          {SECTIONS.map((s) => {
            const Icon = s.icon;
            return (
              <li key={s.label}>
                <Link className="settings-item" href={s.href}>
                  <span className="settings-icon" aria-hidden="true"><Icon /></span>
                  <span className="settings-text">
                    <span className="settings-label">{s.label}</span>
                    <span className="settings-desc">{s.desc}</span>
                  </span>
                  <ChevronRight className="settings-chevron" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </aside>
  );
}
