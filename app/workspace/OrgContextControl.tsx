"use client";

/**
 * OrgContextControl — ปลายทางหน้าจอของท่อ tenant (socket S3)
 *
 * เดิมไฟล์นี้เป็น stub คืน null ("can be empty for the purpose of rendering the
 * workspace UI") ทำให้ /api/workspace/org-context แม้มีข้อมูลจริงก็ไม่มีใครเห็น
 * และ WorkspaceFrame ไม่เคย mount provider จริง — ท่อจึงขาดทั้งสองด้าน
 *
 * ตอนนี้เป็น control จริงที่อ่านจาก OrgContextProvider ตัวเดียว (ไม่มี state/ที่เก็บ
 * ที่สอง) และแสดงเฉพาะข้อมูลที่ route คืนมาจาก public.org_members จริง:
 *   - ยังโหลดไม่เสร็จ      → ไม่เรนเดอร์ (ไม่กระพริบ)
 *   - ไม่มี membership เลย → ข้อความบอกตรง ๆ (ไม่มี tenant เริ่มต้นโดยเดา)
 *   - มี membership        → ชื่อองค์กรที่เลือก + สลับได้ (POST ผ่าน provider)
 *
 * ไม่มีข้อมูล mock และไม่ตัดสินสิทธิ์เอง — decision อยู่ที่ core/auth/orgContext.ts
 */
import { useState } from "react";
import { useWorkspaceOrg } from "./OrgContextProvider";

const WRAP: React.CSSProperties = {
  border: "1px solid var(--glass-line, #e9e1d6)",
  borderRadius: 10,
  padding: "8px 10px",
  marginBottom: 10,
  background: "#fffdf9",
};

const LABEL: React.CSSProperties = {
  fontSize: 10.5,
  letterSpacing: ".04em",
  textTransform: "uppercase",
  color: "#6f6a62",
  marginBottom: 6,
};

const ROW: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  flexWrap: "wrap",
};

const ITEM = (active: boolean): React.CSSProperties => ({
  border: `1px solid ${active ? "#292724" : "#e9e1d6"}`,
  background: active ? "#f6f3ee" : "#fff",
  color: "#36332f",
  borderRadius: 8,
  padding: "5px 9px",
  fontSize: 12,
  fontWeight: active ? 600 : 400,
  cursor: "pointer",
});

export function OrgContextControl() {
  const { memberships, current, ready, switchTo } = useWorkspaceOrg();
  const [pending, setPending] = useState<string | null>(null);

  if (!ready) return null;

  if (memberships.length === 0) {
    return (
      <div style={WRAP}>
        <div style={LABEL}>องค์กร</div>
        {/* ไม่แยกแยะ 401 (โหมดตรวจ UI) ออกจาก "ไม่มี membership" — ทั้งสองกรณี
            คือ "เซสชันนี้ไม่มีองค์กรให้ใช้" จึงไม่กล่าวอ้างว่าไม่มีสิทธิ์ */}
        <p style={{ margin: 0, fontSize: 11.5, color: "#5f5a52" }}>
          ยังไม่มีข้อมูลองค์กรจากเซสชันนี้ — ต้องล็อกอินและเป็นสมาชิกองค์กรก่อนใช้ข้อมูลองค์กร
        </p>
      </div>
    );
  }

  return (
    <div style={WRAP}>
      <div style={LABEL}>องค์กร</div>
      {!current && (
        <p style={{ margin: "0 0 6px", fontSize: 11.5, color: "#a13a3a" }}>
          ยังไม่ได้เลือกองค์กร — workspace ไม่มี tenant เริ่มต้น
        </p>
      )}
      <div style={ROW}>
        {memberships.map((m) => (
          <button
            key={m.organizationId}
            type="button"
            style={ITEM(current?.organizationId === m.organizationId)}
            aria-pressed={current?.organizationId === m.organizationId}
            disabled={pending !== null}
            onClick={async () => {
              setPending(m.organizationId);
              await switchTo(m.organizationId);
              setPending(null);
            }}
          >
            {m.name || m.organizationId}
            <span style={{ marginLeft: 6, fontSize: 10, color: "#6f6a62" }}>{m.role}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
