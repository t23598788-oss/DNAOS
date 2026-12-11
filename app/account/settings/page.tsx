import Link from "next/link"
import { requireAuthPage } from "@/core/auth/requireAuthPage"
import { ADMIN_TIER, type AppRole } from "@/core/auth/session"

/**
 * /account/settings — การตั้งค่าของบัญชีผู้ใช้เอง
 *
 * 2026-12-03 (owner directive): ผู้ใช้ที่ล็อกอินแล้วต้องเปิดการตั้งค่าและ
 * โปรไฟล์ของตัวเองได้ โดยไม่ต้องเป็น admin/employee. หน้านี้ใช้
 * requireAuthPage() แบบ ANY_AUTHENTICATED (ค่าเริ่มต้น) และอ่านข้อมูลจาก
 * session เดิมเท่านั้น (getAuthedUser ผ่าน requireAuthPage) — ไม่มีระบบ
 * auth ที่สอง ไม่มีตารางใหม่ ไม่มีการเพิ่มสิทธิ์
 *
 * หน้านี้เป็น read-only summary ของ session จริง: การแก้ค่าจริงยังอยู่ที่
 * หน้าเดิม (เปลี่ยนรหัสผ่าน, /admin/settings สำหรับผู้ดูแล) ตามสิทธิ์ของ
 * หน้านั้น ๆ
 */

const ROLE_LABEL: Record<AppRole, string> = {
  super_admin: "เจ้าของระบบ (สูงสุด)",
  admin: "ผู้ดูแลระบบ",
  employee: "พนักงาน",
  partner: "พาร์ทเนอร์",
  customer: "ลูกค้า",
  ai_service: "บริการ AI",
}

export default async function AccountSettingsPage() {
  const user = await requireAuthPage("/account/settings")
  const isPlatformAdmin = ADMIN_TIER.includes(user.role)

  const rows: Array<{ label: string; value: string }> = [
    { label: "อีเมล", value: user.email },
    { label: "บทบาท", value: ROLE_LABEL[user.role] ?? user.role },
    {
      label: "ยืนยันอีเมล",
      value: user.emailConfirmed === false ? "ยังไม่ยืนยัน" : "ยืนยันแล้ว",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-100 to-stone-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-xl px-8 py-10">
          <div className="mb-6">
            <div className="text-[10px] font-bold tracking-[0.2em] text-stone-400 uppercase mb-3">
              DNA OS
            </div>
            <h1 className="text-2xl font-bold text-stone-900 leading-tight">
              การตั้งค่าบัญชี
            </h1>
            <p className="mt-2 text-xs text-stone-400">
              ข้อมูลจาก session ที่กำลังใช้งานอยู่ — ไม่ต้องเข้าสู่ระบบซ้ำ
            </p>
          </div>

          <dl className="divide-y divide-stone-100 border-y border-stone-100">
            {rows.map((row) => (
              <div key={row.label} className="flex items-baseline justify-between gap-4 py-3">
                <dt className="text-xs text-stone-500">{row.label}</dt>
                <dd className="text-sm text-stone-900 text-right break-all">{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 flex flex-col gap-2">
            <Link
              href="/account/change-password"
              className="rounded-lg bg-stone-900 px-4 py-2.5 text-center text-sm text-white"
            >
              เปลี่ยนรหัสผ่าน
            </Link>
            <Link
              href="/workspace/plugins"
              className="rounded-lg border border-stone-200 px-4 py-2.5 text-center text-sm text-stone-900"
            >
              ปลั๊กอินของฉัน
            </Link>
            <Link
              href="/workspace"
              className="rounded-lg border border-stone-200 px-4 py-2.5 text-center text-sm text-stone-900"
            >
              กลับ Workspace
            </Link>
            {isPlatformAdmin && (
              <Link
                href="/admin/settings"
                className="rounded-lg border border-stone-200 px-4 py-2.5 text-center text-sm text-stone-600"
              >
                การตั้งค่าแพลตฟอร์ม (ผู้ดูแลระบบ)
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
