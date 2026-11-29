import { getAuthedUser } from "@/core/auth/session";
import { WorkspaceFrame } from "./WorkspaceFrame";

// BUSINESS WORKSPACE — หน้าจอใช้งานจริงเพียงหน้าจอเดียวของ DNA OS (owner, 2026-09-22)
// (ประวัติเดิม: thin redirect → SLICE-1 authority data → SLICE-2 jobs rewire — ดู git log)
//
// REPLACE BUSINESS UI SHELL (owner reference: dna-workspace-frame v2, 2026-09-25)
//   - เปลี่ยน "โครงหน้าจอและวิธีเลือกเมนู" ตาม reference ใหม่: เมนูซ่อนที่ขอบจอ
//     (edge drawer) · icon ความสามารถ map ไป route เดิม · กลางจอ = บอร์ดแชทโล่ง
//   - ไม่เปลี่ยนสิทธิ์/auth: getAuthedUser + review-branch predicate เดิมทุกบรรทัด;
//     ทุก route ที่เมนูเปิดยังมี server guard ของตัวเอง (ห้ามแตะ auth/canonical/
//     migration/permissions — ไม่มีในไฟล์นี้)
//   - shell ไม่มีข้อมูล mock: ข้อมูลจริงอยู่หลัง route เดิมที่กดเปิดเท่านั้น
//   - ONE NAVIGATION (2026-10-06): BusinessWorkspace shell ถูกลบ — หน้า = WorkspaceFrame
//     เท่านั้น · TOOL_BINDINGS ยังอยู่ (source ให้ auth/provider tests อ่าน) ไม่ active render
export default async function WorkspacePage() {
  const user = await getAuthedUser();

  if (!user) {
    // PUBLIC ACCESS (owner request 2026-11-29): หน้า /workspace เปิดให้ผู้ใช้ทั่วไป
    // เข้าได้โดยไม่บังคับ login · แสดง WorkspaceFrame ในโหมด previewOnly (ไม่ดึง
    // ข้อมูลธุรกิจใดๆ) · ทุก route ที่เมนูเปิดยังมี server guard ของตัวเองเหมือนเดิม
    // (ห้ามแตะ auth/canonical/migration/permissions)
    return <WorkspaceFrame previewOnly />;
  }

  console.log("[TRACE-WORKSPACE]", { role: user.role, shell: "workspace-frame" });
  return <WorkspaceFrame />;
}
