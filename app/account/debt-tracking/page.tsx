import DebtTrackingManager from "@/components/documents/DebtTrackingManager"

// /account/debt-tracking — เปิดหน้าจอติดตามหนี้เดิม (DebtTrackingManager) ผ่าน
// บัญชีปัจจุบัน โดยไม่เข้า /admin และไม่เปลี่ยน role ของบัญชี ข้อมูลถูกกรอง
// ตามความเป็นสมาชิกองค์กรของ session (อ่าน/เขียนตาม scope เดิม)
export default function AccountDebtTrackingPage() {
  return <DebtTrackingManager />
}
