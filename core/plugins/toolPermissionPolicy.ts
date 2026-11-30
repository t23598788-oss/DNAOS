/**
 * Tool permission policy — the ONE 3-state gate between a capability action and
 * its execution (คั่นกลางระหว่าง "ความสามารถ" กับ "การเรียกใช้จริง").
 *
 * ที่มาของตัวเลข 3 สถานะ: หน้า permissions ของปลั๊กอิน (reference: plugin detail →
 * permissions) มีสามตัวเลือกต่อเครื่องมือ — อนุญาตเสมอ / ต้องได้รับการอนุมัติ /
 * ถูกบล็อก. ของเดิมใน DNA OS มีแค่ 2 สถานะ (requireConfirm: boolean อยู่ใน
 * plugins/capability-manager.ts registry) ซึ่งแยก read/write ได้แต่ "ห้ามใช้"
 * ไม่มีอยู่จริง — ไฟล์นี้จึงเป็นส่วนที่ต้องเติม ไม่ใช่รีไรต์ของเดิม:
 *
 *   - defaultToolPermission() แปลง requireConfirm เดิมเป็นสถานะตั้งต้น
 *     (read → always_allow, write → requires_approval) → พฤติกรรมเดิมไม่เปลี่ยน
 *   - decideToolExecution() เป็นฟังก์ชันบริสุทธิ์ที่ capability-manager เรียก
 *     ก่อน execute ทุกครั้ง; ไม่มี I/O ไม่มี state
 *
 * กฎชั้น (registry/dependency-graph.json): core ห้าม import plugins/services —
 * ไฟล์นี้จึงมีแต่ type + ฟังก์ชันบริสุทธิ์ และถูก import จากทั้งสองชั้น.
 */

export type ToolPermission = "always_allow" | "requires_approval" | "blocked";

export const TOOL_PERMISSIONS: readonly ToolPermission[] = [
  "always_allow",
  "requires_approval",
  "blocked",
];

export function isToolPermission(value: unknown): value is ToolPermission {
  return typeof value === "string" && (TOOL_PERMISSIONS as readonly string[]).includes(value);
}

/**
 * สถานะตั้งต้นเมื่อมนุษย์ยังไม่เคยตั้งสิทธิ์ของเครื่องมือนั้น.
 * ค่าเริ่มต้น = พฤติกรรมเดิมของ registry ทุกบรรทัด: เครื่องมือที่ต้องยืนยัน
 * (write) เริ่มที่ "ต้องได้รับการอนุมัติ", เครื่องมืออ่านเริ่มที่ "อนุญาตเสมอ".
 * ไม่มีการขยายสิทธิ์โดยปริยาย — ตัวที่ยังไม่เคยตัดสินใจไม่ถูกเปิดกว้างเพิ่ม.
 */
export function defaultToolPermission(requireConfirm: boolean): ToolPermission {
  return requireConfirm ? "requires_approval" : "always_allow";
}

export interface ToolExecutionDecision {
  /** true = เรียกใช้ได้เลยด้วยสิทธิ์ปัจจุบัน */
  allowed: boolean;
  /** true = ต้องมี confirmed=true จากมนุษย์ก่อน (Rule 72) */
  requiresConfirmation: boolean;
  /** true = ห้ามเรียกใช้ไม่ว่าจะ confirmed หรือไม่ */
  blocked: boolean;
}

export function decideToolExecution(
  permission: ToolPermission,
  confirmed: boolean
): ToolExecutionDecision {
  if (permission === "blocked") {
    return { allowed: false, requiresConfirmation: false, blocked: true };
  }
  if (permission === "requires_approval" && !confirmed) {
    return { allowed: false, requiresConfirmation: true, blocked: false };
  }
  return { allowed: true, requiresConfirmation: false, blocked: false };
}
