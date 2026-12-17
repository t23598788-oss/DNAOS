import type { Metadata } from "next";
import { getAuthedUser, resolveActorProfileId } from "@/core/auth/session";
import { loadWorkspaceToolSelection } from "@/core/config/workspace-tool-settings";
import { BusinessDirectory } from "./BusinessDirectory";

/**
 * /plugins — DNA OS Business & Economic Plugin Directory (สาธารณะ)
 *
 * หน้าสาธารณะแบบอ่านอย่างเดียว: ไม่มี auth guard, ไม่เรียก API/DB สำหรับผู้ใช้ทั่วไป
 * เส้นทางนี้ไม่อยู่ใน PROTECTED_PAGE_PREFIXES ของ middleware จึงเปิดให้บุคคลทั่วไป
 * สำรวจรายการบริการได้ตามเงื่อนไขของแต่ละแพลตฟอร์ม (ไม่แตะ auth เดิม)
 *
 * รายการเครื่องมือที่ผู้ใช้เลือกเปิดใช้เป็น "การตั้งค่าบัญชี" เก็บใน app_configs
 * (กลไกเดิมของ DNA OS) — อ่านผ่าน session เดิมเมื่อ login แล้วเท่านั้น
 * ผู้เยี่ยมชมทั่วไปยังใช้หน้าเดิมได้โดยไม่ต้อง login
 */
export const metadata: Metadata = {
  title: "Plugin Directory — DNA OS",
  description:
    "สารบบบริการธุรกิจและเศรษฐกิจไทย/ต่างประเทศที่มีช่องทางเชื่อมต่อทางการ: การค้า การตลาด งาน ชุมชน การเงิน โลจิสติกส์ และข้อมูลเศรษฐกิจ",
};

export default async function PluginsDirectoryPage() {
  const user = await getAuthedUser();

  let initialSelected: string[] = [];
  if (user) {
    try {
      initialSelected = await loadWorkspaceToolSelection(resolveActorProfileId(user));
    } catch {
      initialSelected = [];
    }
  }

  return (
    <BusinessDirectory
      accountKey={user?.email ?? null}
      initialSelected={initialSelected}
    />
  );
}
