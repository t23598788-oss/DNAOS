"use client";

import Link from "next/link";
import { Building2, ChevronRight, FolderOpen, Plug, Settings, X } from "lucide-react";

export interface WorkspaceAccountProfile {
  avatarPath?: string | null;
  email: string;
  emailConfirmed?: boolean;
  displayName: string | null;
  displayNameUnavailable: boolean;
}

/**
 * SettingsSidebar — หน้าตั้งค่าของ Workspace เดียว
 *
 * เก็บเฉพาะสิ่งที่ต้องกรอก/เชื่อมต่อจริง:
 *   - ข้อมูลธุรกิจ (ฟอร์มเดิม /account/settings)
 *   - การเชื่อมต่อระบบภายนอกผ่าน Connector กลาง (เส้นทางเดิม /admin/connectors)
 *
 * ไม่มีตัวเลือก Engine/เครื่องมือทีละตัว และไม่มีหน้าควบคุมโครงสร้างพื้นฐาน
 */
export function SettingsSidebar({ onClose }: {
  onClose: () => void;
  profile?: WorkspaceAccountProfile | null;
}) {
  return (
    <aside className="workspace-sidebar settings-sidebar" aria-label="การตั้งค่าและจัดการ">
      <div className="sb-head">
        <div className="sb-title">การตั้งค่า</div>
        <button type="button" className="sb-close" onClick={onClose} aria-label="พับการตั้งค่า" data-tooltip="ปิดการตั้งค่า" data-tooltip-pos="bottom">
          <X />
        </button>
      </div>

      <div className="sb-body">
        <p className="settings-hint">
          กรอกข้อมูลธุรกิจและเชื่อมต่อระบบภายนอกผ่าน Connector กลาง
        </p>
        <ul className="settings-list">
          <li>
            <Link className="settings-item" href="/account/settings">
              <span className="settings-icon" aria-hidden="true"><Building2 /></span>
              <span className="settings-text">
                <span className="settings-label">บัญชีและข้อมูลนิติบุคคล</span>
                <span className="settings-desc">ตัวตนบัญชีและ Company Legal Identity จากแหล่งทางการ</span>
              </span>
              <ChevronRight className="settings-chevron" aria-hidden="true" />
            </Link>
          </li>
          <li>
            <Link className="settings-item" href="/workspace/account">
              <span className="settings-icon" aria-hidden="true"><FolderOpen /></span>
              <span className="settings-text">
                <span className="settings-label">คลังเอกสาร</span>
                <span className="settings-desc">เอกสารของบัญชีนี้ แยกตามประเภทเอกสารเดิมของ DNA OS</span>
              </span>
              <ChevronRight className="settings-chevron" aria-hidden="true" />
            </Link>
          </li>

        </ul>
      </div>

      <div className="sb-foot-note">
        <Settings aria-hidden="true" />
        <span>DNA OS · พื้นที่ทำงานเดียวสำหรับทุกอาชีพ</span>
      </div>
    </aside>
  );
}
