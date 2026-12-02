"use client";

/**
 * SettingsSidebar — Sidebar ด้านขวาของ Workspace (UI-only)
 *
 * แทนปุ่มจุดสามจุดเดิมด้วยเฟือง Settings · เปิดแถบจัดการด้านขวา 8 หมวด
 * ทุกหมวดชี้ไปยังหน้าเดิมของ DNA OS (สิทธิ์/การยืนยันตัวตนยังเป็นของหน้านั้น
 * ตามเดิม) — ไม่มีฟอร์ม/backend ใหม่ในไฟล์นี้
 */
import { useRouter } from "next/navigation";
import {
  Bell, ChevronRight, FileText, KeyRound, Landmark, Plug, Settings,
  ShieldCheck, Store, UserRound, X,
} from "lucide-react";

interface SettingsSection {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  route: string;
}

const SECTIONS: SettingsSection[] = [
  {
    id: "profile",
    label: "โปรไฟล์และบัญชีของฉัน",
    description: "อีเมล บทบาท และสถานะบัญชีของคุณ",
    icon: UserRound,
    route: "/account/settings",
  },
  {
    id: "password",
    label: "ความปลอดภัยและรหัสผ่าน",
    description: "เปลี่ยนรหัสผ่านและเซสชันของบัญชี",
    icon: ShieldCheck,
    route: "/account/change-password",
  },
  {
    id: "plugins",
    label: "การจัดการ Plugin และบริการ",
    description: "เลือกเครื่องมือและบริการที่ต้องการใช้",
    icon: Plug,
    route: "/workspace/plugins",
  },
];

/**
 * PLATFORM_SECTIONS — หน้าจอที่ต้องเป็นผู้ดูแลระบบ (ADMIN_TIER) เท่านั้น
 *
 * 2026-12-03 (owner directive): บัญชีที่ล็อกอินแล้วต้องเปิด "การตั้งค่าของ
 * ตัวเอง" ได้โดยไม่ต้องเป็น admin/employee ⇒ รายการเหล่านี้จึงแสดงเฉพาะ
 * เมื่อ canManagePlatform = true และเมื่อ clicked ในหน้าที่ไม่ได้รับสิทธิ์
 * Guard กลาง (requireAuthPage → forbidden()) ตอบ 403 โดยไม่เตะกลับไป /login
 */
const PLATFORM_SECTIONS: SettingsSection[] = [
  {
    id: "identity",
    label: "การยืนยันตัวตน",
    description: "การเชื่อมต่อและ credential ของบริการ",
    icon: ShieldCheck,
    route: "/admin/settings#connections-credentials",
  },
  {
    id: "permissions",
    label: "การกำหนดสิทธิ์",
    description: "บทบาทและสิทธิ์การเข้าถึงของแต่ละคน",
    icon: KeyRound,
    route: "/admin/roles",
  },
  {
    id: "business",
    label: "ข้อมูลร้านค้าและธุรกิจ",
    description: "ข้อมูลองค์กร การเชื่อมต่อ และตัวแปรระบบ",
    icon: Store,
    route: "/admin/settings",
  },
  {
    id: "bank",
    label: "ข้อมูลบัญชีธนาคาร",
    description: "บัญชีรับเงินและการจ่ายเงิน",
    icon: Landmark,
    route: "/admin/payouts",
  },
  {
    id: "documents",
    label: "การตั้งค่าเอกสาร",
    description: "เอกสารธุรกรรม รูปแบบ และการพิมพ์",
    icon: FileText,
    route: "/admin/documents",
  },
  {
    id: "notifications",
    label: "การตั้งค่าการแจ้งเตือน",
    description: "ช่องทางและข้อความแจ้งเตือน",
    icon: Bell,
    route: "/admin/notifications",
  },
];

export function SettingsSidebar({
  onClose,
  canManagePlatform = false,
}: {
  onClose: () => void;
  /** มีสิทธิ์ ADMIN_TIER — แสดงรายการตั้งค่าของแพลตฟอร์ม (/admin/*) ด้วย */
  canManagePlatform?: boolean;
}) {
  const router = useRouter();
  const sections = canManagePlatform ? [...SECTIONS, ...PLATFORM_SECTIONS] : SECTIONS;

  return (
    <aside className="workspace-sidebar settings-sidebar" aria-label="การตั้งค่าและจัดการ">
      <div className="sb-head">
        <div>
          <div className="sb-title">การตั้งค่า</div>
          <div className="sb-sub">จัดการบัญชี ธุรกิจ และบริการ</div>
        </div>
        <button type="button" className="sb-close" onClick={onClose} aria-label="พับการตั้งค่า" data-tooltip="ปิดการตั้งค่า" data-tooltip-pos="bottom">
          <X />
        </button>
      </div>

      <div className="sb-body">
        <ul className="settings-list">
          {sections.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="settings-item"
                onClick={() => {
                  onClose();
                  router.push(s.route);
                }}
              >
                <span className="settings-icon" aria-hidden="true"><s.icon /></span>
                <span className="settings-text">
                  <span className="settings-label">{s.label}</span>
                  <span className="settings-desc">{s.description}</span>
                </span>
                <ChevronRight className="settings-chevron" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <p className="note inbox-foot">
          แต่ละหมวดเปิดหน้าเดิมของ DNA OS — การแก้ไขข้อมูลยังใช้สิทธิ์ของหน้านั้นตามเดิม
        </p>
      </div>

      <div className="sb-foot-note">
        <Settings aria-hidden="true" />
        <span>DNA OS · พื้นที่ทำงานเดียวสำหรับทุกอาชีพ</span>
      </div>
    </aside>
  );
}
