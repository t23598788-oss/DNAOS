/**
 * SYSTEM INFO RESULT — คำถาม "เกี่ยวกับ DNA OS เอง" (questionFrame topic = "system-info")
 *
 * เดิมอ่านทะเบียนหลังบ้าน (registry.load + capabilityRegistryAccess +
 * registry/existence.json) แล้วแสดงจำนวนโมดูล/ไดรเวอร์/อีเวนต์ ช่องว่างทางเทคนิค
 * และลิงก์ /api/v1/capabilities ซึ่งไม่ใช่คำตอบที่ผู้ใช้ธุรกิจต้องการ
 *
 * ตอนนี้ตอบด้วยข้อความเชิงธุรกิจชุดเดียวกับ systemGuideResult() (narrative +
 * ลิงก์หน้าจอตั้งค่าจริง) — ไม่มี reader ใหม่ ไม่มี AI และไม่แตะไฟล์ทะเบียน
 */
import type { ChatResult } from "./chatResultTypes";
import { systemGuideResult } from "./systemGuideResult";

export async function systemInfoResult(): Promise<ChatResult> {
  return systemGuideResult();
}
