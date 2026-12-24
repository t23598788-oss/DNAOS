"use client";

/**
 * BusinessSidebar — ฝั่งขวาของ Workspace เดียว
 *
 * แสดงรายการบริการธุรกิจภายใน (7 รายการ) พร้อมไอคอนและเส้นทางเดิม
 * ไม่ดึงข้อมูลธุรกิจอัตโนมัติ — ข้อมูลแต่ละบริการโหลดเมื่อเข้าสู่บริการนั้น
 */

import { X, ChevronRight, Boxes, Tag, Clock, FileText, Wallet, Activity, Truck } from "lucide-react";
import Link from "next/link";

const SECTIONS = [
  { label: "ทรัพยากร", desc: "สินค้า วัสดุ และราคาทุน", href: "/admin/pits", icon: Boxes },
  { label: "ข้อมูลสินค้าและราคา", desc: "กรอกข้อมูลสินค้าและราคาของแต่ละรายการให้ครบ GNEVS จะใช้ข้อมูลเหล่านี้ร่วมกับเหตุการณ์ที่บันทึกไว้ เพื่อประสานงานกับระบบหลังบ้านที่เชื่อมต่อ", href: "/admin/quotation-queue", icon: Tag },
  { label: "ระบบจัดคิวงานอัตโนมัติ", desc: "งานที่รับและกำหนดการ", href: "/admin/jobs", icon: Clock },
  { label: "เอกสาร", desc: "ระบบออกเอกสารอัตโนมัติ · ใบเสนอราคา ใบส่งของ และใบเสร็จ", href: "/admin/documents", icon: FileText },
  { label: "ระบบติดตามการชำระเงินอัตโนมัติ", desc: "รายรับ รายจ่าย และภาษี", href: "/admin/finance", icon: Wallet },
  { label: "กิจกรรม", desc: "เหตุการณ์และงานที่รอตัดสินใจ", href: "/admin/event-inbox", icon: Activity },
  { label: "ระบบจับคู่ขนส่งอัตโนมัติ", desc: "งานขนส่งและผู้รับเหมา", href: "/admin/jobs", icon: Truck },
] as const;

export function BusinessSidebar({ onClose }: { onClose: () => void }) {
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
