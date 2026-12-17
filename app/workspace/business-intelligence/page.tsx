import { redirect } from "next/navigation";
import { getAuthedUser } from "@/core/auth/session";
import { WorkspaceFrame } from "../WorkspaceFrame";
import { OrgContextProvider } from "../OrgContextProvider";
import { ToolPanel } from "../ToolPanel";
import { BusinessIntelligenceScreen } from "./BusinessIntelligenceScreen";

/**
 * /workspace/business-intelligence — ค้นหา ตรวจสอบ และติดตามข้อมูลนิติบุคคล
 * ใช้ session เดิม (getAuthedUser) และ API กลางของ Business Data Intelligence
 */
export const dynamic = "force-dynamic";

export default async function BusinessIntelligencePage() {
  const user = await getAuthedUser();
  if (!user) redirect("/login?next=/workspace/business-intelligence");

  if (user.emailConfirmed !== true || user.canonicalProfileId !== user.id) {
    return (
      <OrgContextProvider>
        <WorkspaceFrame>
          <ToolPanel
            title="ข้อมูลนิติบุคคล"
            subtitle="ต้องยืนยันอีเมลและบัญชีก่อนใช้งานข้อมูลนิติบุคคล"
          >
            <p role="alert" style={{ margin: 0, fontSize: 13, lineHeight: 1.6, color: "#626262" }}>
              บัญชีนี้ยังไม่ผ่านการยืนยันอีเมลหรือยังผูกข้อมูลบัญชีไม่ครบ กรุณายืนยันตัวตนให้เสร็จก่อนเปิดดูข้อมูลนิติบุคคล
            </p>
          </ToolPanel>
        </WorkspaceFrame>
      </OrgContextProvider>
    );
  }

  return (
    <OrgContextProvider>
      <WorkspaceFrame>
        <ToolPanel
          title="ข้อมูลนิติบุคคล"
          subtitle="ค้นหา ตรวจสอบข้อมูลจากทะเบียนสาธารณะ เชื่อมกับธุรกิจของบัญชี และติดตามการเปลี่ยนแปลงพร้อมหลักฐาน"
        >
          <BusinessIntelligenceScreen />
        </ToolPanel>
      </WorkspaceFrame>
    </OrgContextProvider>
  );
}
