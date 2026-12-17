import AdminRolesPage from "@/app/admin/roles/page"

// /account/roles — เปิดหน้าจอ Role Mapping เดิมผ่านบัญชีปัจจุบัน
// โดยไม่เข้า /admin layout และไม่เปลี่ยน role ข้อมูลถูกกรองที่ backend ของ API
export default function AccountRolesPage() {
  return <AdminRolesPage />
}
