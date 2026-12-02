import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthedUser } from "@/core/auth/session";
import { LOCAL_UI_REVIEW_HEADER } from "@/core/auth/devReviewAccess";
import { WorkspaceFrame } from "../WorkspaceFrame";
import { OrgContextProvider } from "../OrgContextProvider";
import { ToolPanel } from "../ToolPanel";
import { UsageScreen } from "./UsageScreen";

/**
 * /workspace/usage — ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี
 *
 * UI + Interface Contract เท่านั้น (owner 2026-12-02): ไม่มีตัวเก็บ traffic,
 * ไม่มี Billing Engine, ไม่บันทึกเนื้อหาสนทนา/ไฟล์ และไม่แตะ backend เดิม
 *
 * สิทธิ์ระดับหน้า: ใช้ session เดิม (getAuthedUser) + local review predicate
 * เดียวกับ app/workspace/page.tsx — ไม่สร้างระบบ auth ที่สอง
 */
export const dynamic = "force-dynamic";

export default async function UsagePage() {
  const user = await getAuthedUser();

  if (!user) {
    const requestHeaders = await headers();
    const isLocalReview =
      process.env.NODE_ENV !== "production" &&
      requestHeaders.get(LOCAL_UI_REVIEW_HEADER) === "1";

    if (!isLocalReview) redirect("/login?next=/workspace/usage");

    return (
      <OrgContextProvider>
        <WorkspaceFrame>
          <ToolPanel
            title="ประวัติการใช้งานและปริมาณทรัพยากร"
            subtitle="ทะเบียนวัดปริมาณการใช้ต่อบัญชี — ใช้ดูและคิดค่าใช้จ่ายตามหน่วยบริการ ไม่ใช่การติดตามพฤติกรรมส่วนบุคคล"
          >
            <UsageScreen accountId="" />
          </ToolPanel>
        </WorkspaceFrame>
      </OrgContextProvider>
    );
  }

  return (
    <OrgContextProvider>
      <WorkspaceFrame>
        <ToolPanel
          title="ประวัติการใช้งานและปริมาณทรัพยากร"
          subtitle={`ทะเบียนวัดปริมาณการใช้ต่อบัญชี ${user.id} — ใช้ดูและคิดค่าใช้จ่ายตามหน่วยบริการ ไม่ใช่การติดตามพฤติกรรมส่วนบุคคล`}
        >
          <UsageScreen accountId={user.id} />
        </ToolPanel>
      </WorkspaceFrame>
    </OrgContextProvider>
  );
}
