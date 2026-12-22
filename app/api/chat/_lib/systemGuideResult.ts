/**
 * SYSTEM GUIDE RESULT — คำถาม "DNA OS คือระบบอะไร / ระบบทำอะไรได้บ้าง / ตั้งค่าที่ไหน"
 *
 * คำตอบเป็นภาษาธุรกิจล้วน (owner directive 2026-12-11): อธิบายว่าระบบทำอะไร
 * และพาไปหน้าจอตั้งค่าจริงใน Workspace — ไม่แสดงจำนวนโมดูล/ไดรเวอร์/อีเวนต์
 * ไม่แสดงความสามารถที่ยังไม่มี (Voice/PLC/MQTT) และไม่ลิงก์ API ภายใน
 * (/api/v1/capabilities หรือ registry/existence.json) เพราะนั่นคือข้อมูลหลังบ้าน
 *
 * ไม่แตะ registry/ หรือ registry/existence.json — ข้อความนี้คือข้อมูลผลิตภัณฑ์
 * และลิงก์ชี้หน้าจอที่มีอยู่จริง (/workspace/plugins) เท่านั้น
 */
import type { ChatResult } from "./chatResultTypes";

const PARAGRAPHS = [
  "DNA OS คือระบบจัดการธุรกิจขององค์กรคุณ — รวมงานขาย การเงิน เอกสาร โลจิสติกส์ สต๊อก และการสื่อสารกับลูกค้าไว้ในหน้าจอเดียว",
  "ใช้งานผ่าน Workspace: พิมพ์สั่งงานในช่องแชท หรือเลือกจากแถบเมนูด้านซ้ายเพื่อดูงาน คู่ค้า เอกสาร และการเงินของบัญชีคุณ",
  "เชื่อมต่อ LINE, Email และผู้ช่วย AI ที่ธุรกิจคุณใช้อยู่ได้จากหน้าตั้งค่าการเชื่อมต่อ — ข้อมูลจะแสดงตามสิทธิ์ของบัญชีที่เข้าสู่ระบบเท่านั้น",
  "เริ่มใช้งาน: เปิดหน้าตั้งค่าการเชื่อมต่อ แล้วกดแถบเมนูด้านซ้ายเพื่อเชื่อมต่อแพลตฟอร์มต่าง ๆ ได้ทันที",
];

const LINKS = [
  { label: "ไปที่หน้าตั้งค่าการเชื่อมต่อ", href: "/workspace/plugins" },
  { label: "เปิด Workspace", href: "/workspace" },
];

/** ข้อความล้วน (ใช้เมื่อผลลัพธ์ต้องเป็น text เช่น ผ่าน AI transport หรือ voice) */
export const SYSTEM_GUIDE_TEXT = [
  ...PARAGRAPHS,
  ...LINKS.map((link) => `${link.label}: ${link.href}`),
].join("\n\n");

export function systemGuideResult(): ChatResult {
  return {
    type: "narrative",
    title: "DNA OS คือระบบอะไร",
    paragraphs: [...PARAGRAPHS],
    links: [...LINKS],
  };
}
