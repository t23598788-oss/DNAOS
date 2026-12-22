/**
 * USAGE REGISTRY — INTERFACE CONTRACT (UI-only, 2026-12-02)
 *
 * ทะเบียนวัดปริมาณการใช้ทรัพยากรของแต่ละบัญชี — ไม่ใช่ระบบติดตามพฤติกรรม
 * และไม่ใช่ Billing Engine ในรอบนี้: ไฟล์นี้เป็น "สัญญาข้อมูล" ให้ UI แสดง
 * และให้ตัวเก็บ traffic ในอนาคตส่งข้อมูลเข้ามาในรูปเดียวกัน
 *
 * หลักการความเป็นส่วนตัว (บังคับ):
 *   - บันทึกเฉพาะ "ปริมาณ" — ไม่บันทึกเนื้อหาการสนทนา รูปภาพ เอกสาร
 *     หรือกิจกรรมชีวิตส่วนบุคคล
 *   - ไม่มีฟิลด์ข้อความอิสระ/เนื้อหาไฟล์ในสัญญานี้โดยเจตนา
 *   - ตัวเลขทั้งหมดเป็นค่าที่วัดจริงเมื่อมีตัวเก็บข้อมูล; UI ไม่สร้างค่าปลอม
 */

export type UsageServiceCategory =
  | "ai"
  | "document"
  | "messaging"
  | "storage"
  | "compute"
  | "api"
  | "other";

export const USAGE_CATEGORY_LABEL: Record<UsageServiceCategory, string> = {
  ai: "AI / โมเดลภาษา",
  document: "เอกสาร",
  messaging: "ข้อความ / แจ้งเตือน",
  storage: "พื้นที่เก็บข้อมูล",
  compute: "ประมวลผล",
  api: "API ภายใน",
  other: "อื่น ๆ",
};

/** ตัววัดเดี่ยวหนึ่งค่าที่ UI แสดง (บัญชีนี้เท่านั้น; null = วัดไม่ได้) */
export interface UsageMetric {
  label: string;
  value: number | null;
  unit: string;
  source: string;
}

/** ภาพรวมการใช้ของบัญชีจาก accountUsage reader */
export interface UsageSnapshot {
  records: UsageRecord[];
  metrics: UsageMetric[];
  meterAvailable: boolean;
}

/** รวมค่าที่วัดได้จริง (null/undefined ถือว่าไม่มีการวัด ไม่ใช่ศูนย์ปลอม) */
export function sumMeasurements(values: readonly (number | null | undefined)[]): number | null {
  const measured = values.filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  if (measured.length === 0) return null;
  const total = measured.reduce((sum, value) => sum + value, 0);
  return Number.isFinite(total) ? total : null;
}

/** หนึ่งแถวในทะเบียนวัดค่าใช้จ่าย — มีเฉพาะตัวชี้วัดปริมาณ */
export interface UsageRecord {
  id: string;
  /** วันและเวลาใช้งาน (ISO 8601) */
  occurredAt: string;
  /** บัญชี/องค์กรที่ใช้งาน — ตัวเลขของบัญชีนั้นเท่านั้น */
  accountId: string;
  /** ประเภทบริการที่เรียกใช้ */
  category: UsageServiceCategory;
  serviceLabel: string;
  /** จำนวน API requests */
  requests: number;
  /** ปริมาณข้อมูลรับ (bytes) */
  bytesIn: number;
  /** ปริมาณข้อมูลส่ง (bytes) */
  bytesOut: number;
  /** ระยะเวลาประมวลผล (ms) */
  durationMs: number;
  /** ปริมาณ Token (null = บริการนี้ไม่ใช้ token) */
  tokens: number | null;
  /** Compute ที่ใช้ (seconds, null = ไม่ใช้ compute) */
  computeSeconds: number | null;
  /** หน่วยบริการที่ใช้คิดราคา เช่น "request" / "1K tokens" / "GB-month" */
  unit: string;
  /** ค่าใช้จ่ายตามหน่วยบริการ (บาท) */
  unitCostThb: number;
  costThb: number;
  currency: "THB";
  /** ฟิลด์ตัววัดเสริมจาก meter log (accountUsage reader) — ค่าที่ไม่ได้วัดเป็น null เสมอ */
  source?: string;
  quantity?: number | null;
  databaseReads?: number | null;
  databaseWrites?: number | null;
  externalCalls?: number | null;
  /** มิติที่วัดไม่ได้ในแถว meter (แยกจากฟิลด์หลักของ UI ซึ่งต้องเป็นตัวเลข) */
  unmeasured?: {
    requests?: number | null;
    bytesIn?: number | null;
    bytesOut?: number | null;
    durationMs?: number | null;
    costThb?: number | null;
  };
}

export interface UsageColumn {
  key: keyof UsageRecord | "occurredAt";
  label: string;
  hint: string;
  align?: "left" | "right";
}

/** คอลัมน์ตามข้อกำหนด Interface Contract — ใช้ทั้งตารางและคำอธิบาย */
export const USAGE_COLUMNS: UsageColumn[] = [
  { key: "occurredAt", label: "วันและเวลาใช้งาน", hint: "เวลาที่เกิดการใช้จริง (ISO)" },
  { key: "serviceLabel", label: "ประเภทบริการ", hint: "บริการ/เครื่องมือที่ถูกเรียก" },
  { key: "requests", label: "API Requests", hint: "จำนวนคำขอที่เรียกใช้", align: "right" },
  { key: "bytesIn", label: "ข้อมูลรับ", hint: "ปริมาณข้อมูลขาเข้า (ไม่เก็บเนื้อหา)", align: "right" },
  { key: "bytesOut", label: "ข้อมูลส่ง", hint: "ปริมาณข้อมูลขาออก (ไม่เก็บเนื้อหา)", align: "right" },
  { key: "durationMs", label: "ระยะเวลาประมวลผล", hint: "เวลาที่ใช้ประมวลผลต่อรายการ", align: "right" },
  { key: "tokens", label: "Tokens", hint: "ปริมาณ token ของโมเดล (ถ้ามี)", align: "right" },
  { key: "computeSeconds", label: "Compute", hint: "วินาทีของทรัพยากรประมวลผล (ถ้ามี)", align: "right" },
  { key: "unit", label: "หน่วยบริการ", hint: "หน่วยที่ใช้คิดค่าใช้จ่าย" },
  { key: "costThb", label: "ค่าใช้จ่าย", hint: "ค่าใช้จ่ายตามหน่วยบริการ (บาท)", align: "right" },
];

/** ข้อห้ามของทะเบียนนี้ — ใช้แสดงในหน้าจอและเป็นเอกสารกำกับผู้พัฒนาตัวเก็บข้อมูล */
export const USAGE_PRIVACY_RULES: string[] = [
  "ไม่บันทึกเนื้อหาการสนทนา ข้อความ หรือ prompt ลงในทะเบียน",
  "ไม่บันทึกรูปภาพ เอกสาร หรือไฟล์แนบ — เก็บเฉพาะจำนวน/ขนาดเป็นตัวเลข",
  "ไม่บันทึกกิจกรรมชีวิตส่วนบุคคลหรือข้อมูลระบุตัวบุคคลเกินกว่า accountId",
  "ทะเบียนนี้วัดปริมาณการใช้ทรัพยากรเท่านั้น ไม่ได้ติดตามพฤติกรรมของมนุษย์",
];

export function emptyUsage(accountId: string): UsageRecord[] {
  // ไม่มีตัวเก็บ traffic ในรอบนี้ — UI แสดงสถานะว่างตามจริง
  void accountId;
  return [];
}

export function summarizeUsage(records: UsageRecord[]) {
  return records.reduce(
    (sum, r) => ({
      requests: sum.requests + r.requests,
      bytesIn: sum.bytesIn + r.bytesIn,
      bytesOut: sum.bytesOut + r.bytesOut,
      durationMs: sum.durationMs + r.durationMs,
      tokens: sum.tokens + (r.tokens ?? 0),
      computeSeconds: sum.computeSeconds + (r.computeSeconds ?? 0),
      costThb: sum.costThb + r.costThb,
    }),
    { requests: 0, bytesIn: 0, bytesOut: 0, durationMs: 0, tokens: 0, computeSeconds: 0, costThb: 0 },
  );
}

// ── ตัวจัดรูปแบบ (แสดงผลเท่านั้น) ─────────────────────────────────────────
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)));
  const value = bytes / 1024 ** i;
  return `${value.toFixed(i === 0 ? 0 : value >= 10 ? 0 : 1)} ${units[i]}`;
}

export function formatDuration(ms: number): string {
  if (!Number.isFinite(ms) || ms <= 0) return "0 ms";
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(ms < 10_000 ? 1 : 0)} s`;
}

export function formatThb(value: number): string {
  return new Intl.NumberFormat("th-TH", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value);
}

export function formatTokens(tokens: number | null): string {
  if (tokens === null) return "—";
  return new Intl.NumberFormat("th-TH").format(tokens);
}

export function formatCompute(seconds: number | null): string {
  if (seconds === null) return "—";
  return `${new Intl.NumberFormat("th-TH", { maximumFractionDigits: 1 }).format(seconds)} s`;
}
