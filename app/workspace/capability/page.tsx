import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session";
import { LOCAL_UI_REVIEW_HEADER } from "@/core/auth/devReviewAccess";
import { CAPABILITY_MATERIALS } from "./_lib/contract";
import { MaterialsCapabilityHost } from "./MaterialsHost";
import { WorkspaceFrame } from "../WorkspaceFrame";
import { OrgContextProvider } from "../OrgContextProvider";
import { ToolPanel } from "../ToolPanel";

/**
 * /workspace/capability — Unified Workspace Runtime STEP 1 (owner directive 2026-10-15)
 *
 * จุดเชื่อมแรกของการ "เปิดความสามารถหนึ่งอย่างภายใน DNA OS" (คำสั่ง ง.3 ข้อ 6):
 *   - ตารางข้อมูลวัสดุ/บ่อ (ที่มีจริงแล้ว) → BizTable + GET /api/admin/pits เดิมเท่านั้น
 *    (ไม่สร้าง API/ตาราง/canonical writer ใหม่ — อ่านผ่านเส้นทางเดิม)
 *   - สิทธิ์ข้อมูล: GET /api/admin/pits ยังเป็น ADMIN_TIER เหมือนเดิมทุกบรรทัด
 *   - ปิด/กลับสู่หน้าจอหลัก: ปุ่มใน MaterialsCapabilityHost → /workspace
 *
 * การแยกสถานะ (2026-12-03): เดิมใช้ requireAuthPage(ADMIN_TIER) ทำให้บัญชีที่
 * "ล็อกอินแล้วแต่สิทธิ์ไม่ถึง" ถูก redirect ไป /login?error=forbidden — คือบังคับ
 * ให้ล็อกอินซ้ำทั้งที่ session ยังใช้ได้ และทำให้ผู้ใช้เข้าใจผิดว่า session หลุด.
 * ตอนนี้แยกสองกรณีตามความจริง: ไม่มี session → ไป /login · มี session แต่ไม่มีสิทธิ์
 * → แสดงสถานะ "ไม่มีสิทธิ์" ใน Workspace (ไม่เรียก API ข้อมูลเลย). ไม่มีการผ่อนสิทธิ์:
 * ตัวข้อมูลยังถูกกันด้วย ADMIN_TIER ที่ route เดิม.
 */
export const dynamic = "force-dynamic";

export default async function WorkspaceCapabilityPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getAuthedUser();

  if (!user) {
    const requestHeaders = await headers();
    const isLocalReview =
      process.env.NODE_ENV !== "production" &&
      requestHeaders.get(LOCAL_UI_REVIEW_HEADER) === "1";

    // โหมดตรวจ UI บนเครื่องตัวเอง (loopback + dev) ไม่มี session จริง — ไม่มีข้อมูลธุรกิจแสดง
    if (isLocalReview) {
      return (
        <OrgContextProvider>
          <WorkspaceFrame>
            <ToolPanel
              title="ความสามารถ: วัสดุ/บ่อ"
              subtitle="โหมดตรวจ UI (ยังไม่ล็อกอิน) — หน้านี้ไม่แสดงข้อมูลธุรกิจ"
            >
              <p style={{ fontSize: 13, color: "#626262", margin: 0 }}>
                ข้อมูลวัสดุ/บ่ออ่านจาก GET /api/admin/pits ซึ่งต้องมี session ผู้ดูแล
                — โหมดตรวจ UI นี้จึงไม่แสดงข้อมูลใด ๆ (ไม่สร้างข้อมูลปลอม)
              </p>
            </ToolPanel>
          </WorkspaceFrame>
        </OrgContextProvider>
      );
    }

    redirect("/login?next=/workspace/capability");
  }

  const sp = await searchParams;
  const one = (v: string | string[] | undefined): string | null =>
    typeof v === "string" ? v : typeof v === "object" && v[0] ? (v[0] as string) : null;
  const capability = one(sp.capability) ?? one(sp.materialSurface) ?? CAPABILITY_MATERIALS;

  if (capability !== CAPABILITY_MATERIALS) notFound();

  if (!ADMIN_TIER.includes(user.role)) {
    console.log("[TRACE-WORKSPACE-CAPABILITY] forbidden (signed in, role not allowed)", { role: user.role, capability });
    return (
      <OrgContextProvider>
        <WorkspaceFrame>
          <ToolPanel
            title="ความสามารถ: วัสดุ/บ่อ"
            subtitle={`บัญชี ${user.id} เข้าสู่ระบบแล้ว แต่ไม่มีสิทธิ์เข้าถึงข้อมูลธุรกิจ`}
          >
            <div style={{ display: "grid", gap: 8, maxWidth: 620 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: "#202020" }}>
                เข้าสู่ระบบแล้ว แต่บัญชีนี้ยังไม่มีสิทธิ์เข้าถึงข้อมูลวัสดุ/บ่อ
              </p>
              <p style={{ margin: 0, fontSize: 13, color: "#626262", lineHeight: 1.55 }}>
                หน้านี้ต้องเป็นบัญชีระดับผู้ดูแลหรือพนักงานขององค์กร (ADMIN_TIER)
                ระบบจึงไม่ส่งคำขอไปยัง GET /api/admin/pits และไม่แสดงข้อมูลใด ๆ
                แทนที่จะแสดงข้อมูลปลอม — การล็อกอินใหม่ไม่ได้เพิ่มสิทธิ์ให้บัญชีนี้
              </p>
              <p style={{ margin: 0, fontSize: 11.5, color: "#626262" }}>
                สิทธิ์ที่ถูกต้องกำหนดที่ profiles.role ของบัญชี — การเปลี่ยนแปลงต้องทำโดยผู้ดูแลระบบ
              </p>
            </div>
          </ToolPanel>
        </WorkspaceFrame>
      </OrgContextProvider>
    );
  }

  console.log("[TRACE-WORKSPACE-CAPABILITY] pass", { role: user.role, capability, host: "capability-step1" });
  return <MaterialsCapabilityHost backHref="/workspace" />;
}
