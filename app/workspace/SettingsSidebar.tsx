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
  Bell, ChevronRight, FileText, KeyRound, Landmark, Settings,
  ShieldCheck, Store, UserRound, X,
} from "lucide-react";

interface SettingsSection {
  id: string;
  label: string;
  description: string;
  icon: React.ElementType;
  route: string;
}

/** โปรไฟล์บัญชีที่ WorkspaceFrame ส่งลงมา (DNA-000240: ชนิดนี้ถูกอ้างโดย
 *  WorkspaceFrame เดิมอยู่แล้ว แต่ไฟล์ใน branch นี้ยังไม่ export — เพิ่มเฉพาะ
 *  ชนิดและ prop ที่จำเป็น ไม่เปลี่ยนเนื้อหา/เส้นทางเดิมของ sidebar) */
export interface WorkspaceAccountProfile {
  email: string;
  emailConfirmed?: boolean;
  displayName: string | null;
  displayNameUnavailable: boolean;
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
  // "ปลั๊กอิน" ไม่ซ้ำในแผงตั้งค่า — Workspace แสดง PluginContainer อยู่แล้ว
];

/**
 * PLATFORM_SECTIONS — หน้าจอระดับแพลตฟอร์ม (เดิมต้องเป็น ADMIN_TIER)
 *
 * 2026-12-03 (owner directive): UI ชุดเดียวกันทุกบัญชี — ไม่แบ่งเมนูตาม
 * role ขององค์กร และไม่ซ่อนเมนูเพื่อกันสิทธิ์ (การซ่อนใน UI ไม่ใช่การรักษา
 * ความปลอดภัย). สิทธิ์จริงถูกตรวจที่ backend ของ endpoint/หน้าที่เรียกใช้:
 * ไม่มี session → 401 (→ login ที่เดียว), มี session แต่สิทธิ์ไม่พอ → 403
 * (Guard กลาง requireAuthPage → forbidden() ตอบ 403 โดยไม่เตะกลับไป /login)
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

export function SettingsSidebar({ onClose, profile }: { onClose: () => void; profile?: WorkspaceAccountProfile | null }) {
  const router = useRouter();
  // รายการเดียวกันทุกบัญชี — ไม่แบ่งชุดเมนูตาม role ใน UI
  // สิทธิ์จริงของแต่ละหน้าตรวจที่ backend ของ endpoint นั้น (401/403)
  const sections = [...SECTIONS, ...PLATFORM_SECTIONS];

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
