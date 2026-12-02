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
    label: "โปรไฟล์และข้อมูลส่วนตัว",
    description: "บัญชีผู้ใช้และข้อมูลติดต่อของทีม",
    icon: UserRound,
    route: "/admin/users",
  },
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
    id: "plugins",
    label: "การจัดการ Plugin และบริการ",
    description: "เลือกเครื่องมือและบริการที่ต้องการใช้",
    icon: Plug,
    route: "/workspace/plugins",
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

export function SettingsSidebar({ onClose }: { onClose: () => void }) {
  const router = useRouter();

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
          {SECTIONS.map((s) => (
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
