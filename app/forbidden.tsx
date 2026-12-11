import Link from "next/link";

/**
 * 403 — ผู้ใช้ล็อกอินอยู่แต่ไม่มีสิทธิ์ในหน้านี้
 *
 * ตัวไฟล์นี้ถูกเรียกโดย `forbidden()` ใน core/auth/requireAuthPage.ts เท่านั้น
 * (ไม่ใช่ `unauthorized()` และไม่ใช่ redirect("/login")) เพราะสองอย่างนั้น
 * คนละความหมาย: ไม่มี session → login, มี session แต่สิทธิ์ไม่พอ → 403
 * ห้ามมีปุ่ม logout หรือปุ่มไป /login ที่นี่ — session ยังใช้ได้และต้องใช้ได้
 * ต่อ ผู้ใช้แค่เปิดหน้านี้ไม่ได้
 */
export default function Forbidden() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "grid",
        placeItems: "center",
        padding: "48px 24px",
        background: "#faf9f7",
        color: "#202020",
        fontFamily: "system-ui, -apple-system, 'Segoe UI', sans-serif",
      }}
    >
      <div style={{ maxWidth: 460, width: "100%" }}>
        <p style={{ margin: 0, fontSize: 13, letterSpacing: ".04em", color: "#8a857c" }}>403</p>
        <h1 style={{ margin: "6px 0 10px", fontSize: 22, fontWeight: 500 }}>
          บัญชีนี้ไม่มีสิทธิ์ในหน้านี้
        </h1>
        <p style={{ margin: "0 0 20px", fontSize: 14, lineHeight: 1.6, color: "#62605b" }}>
          คุณยังอยู่ในระบบตามปกติ — หน้านี้เป็นของเจ้าของระบบหรือผู้ดูแลเท่านั้น
          หน้าจอ Workspace, ปลั๊กอิน, โปรไฟล์ และการตั้งค่าของบัญชีคุณยังเปิดได้
        </p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link
            href="/workspace"
            style={{
              display: "inline-block",
              padding: "9px 14px",
              borderRadius: 8,
              background: "#202020",
              color: "#fff",
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            กลับ Workspace ของฉัน
          </Link>
          <Link
            href="/account/change-password"
            style={{
              display: "inline-block",
              padding: "9px 14px",
              borderRadius: 8,
              border: "1px solid #dcd7cd",
              color: "#202020",
              fontSize: 13,
              textDecoration: "none",
            }}
          >
            การตั้งค่าบัญชี
          </Link>
        </div>
      </div>
    </main>
  );
}
