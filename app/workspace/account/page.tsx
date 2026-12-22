/** Workspace account page (Next.js page wrapping the account data surface). */

import { getAuthedUser } from "@/core/auth/session";
import { DocumentLibrary } from "./DocumentLibrary";

export const dynamic = "force-dynamic";

export default async function WorkspaceAccountPage() {
  const user = await getAuthedUser();

  return (
    <main style={{ padding: 24, fontFamily: "inherit", color: "#202020" }}>
      <h1 style={{ fontSize: 20, margin: "0 0 4px" }}>คลังเอกสาร</h1>
      <p style={{ fontSize: 13, color: "#626262", margin: "0 0 16px" }}>
        เอกสารทั้งหมดของบัญชีที่ล็อกอินอยู่ แยกตามประเภทเอกสารเดิมของ DNA OS
      </p>
      {user ? (
        <DocumentLibrary />
      ) : (
        <p style={{ fontSize: 13, color: "#9b2b2b" }}>
          ยังไม่ได้เข้าสู่ระบบ — กรุณาเข้าสู่ระบบก่อนเปิดคลังเอกสาร
        </p>
      )}
    </main>
  );
}
