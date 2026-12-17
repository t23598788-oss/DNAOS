/**
 * WORKSPACE TOOL REGISTRY — รายการเครื่องมือภายใน DNA OS (static, UI-only)
 *
 * แหล่งเดียวของรายการเครื่องมือที่เดิมอยู่ในกล่อง "+" ของ Workspace:
 *   - WorkspaceFrame ใช้สร้าง APPS/ACTIONS (เส้นทางเดิมของทุกเครื่องมือ ไม่เปลี่ยน)
 *   - หน้า /plugins ใช้จัดหมวดหมู่ให้ผู้ใช้เลือกเฉพาะสิ่งที่ต้องการใช้
 *
 * INTERFACE CONTRACT
 *   - โมดูลข้อมูลล้วน: ไม่มี credential, ไม่เรียก API, ไม่เขียน DB
 *   - `route` = หน้าเดิมของ DNA OS (สิทธิ์/การยืนยันตัวตนยังเป็นของหน้านั้น)
 *   - `external` = เปิดในเบราว์เซอร์ผ่าน openExternal (pattern เดิม)
 *   - `disabledNote` = ยังไม่มี backend จริง → แสดงว่ายังไม่เปิดใช้งาน (ห้ามทำปุ่มหลอก)
 *   - การย้ายเมนูไม่ทำให้ความสามารถหาย: ทุก entry ยังชี้ไปหน้าเดิม
 */

export type WorkspaceToolIcon =
  | "files"
  | "document"
  | "line"
  | "finance"
  | "equipment"
  | "jobs"
  | "partners"
  | "scan"
  | "relationships"
  | "transactions"
  | "debts"
  | "pits"
  | "infrastructure"
  | "gpu"
  | "plugins"
  | "history"
  | "clock"
  | "convert"
  | "print"
  | "download";

export type WorkspaceToolGroupId =
  | "contacts"
  | "documents"
  | "finance"
  | "operations"
  | "compute"
  | "unavailable";

export interface WorkspaceToolGroup {
  id: WorkspaceToolGroupId;
  label: string;
  description: string;
}

export interface WorkspaceTool {
  id: string;
  label: string;
  /** ประโยชน์สั้น ๆ — ใช้ในหน้า /plugins */
  purpose: string;
  icon: WorkspaceToolIcon;
  group: WorkspaceToolGroupId;
  /**
   * ที่แสดงรายการนี้:
   *   apps    = รางเครื่องมือของ Workspace (ทางเข้าเดิม ใช้ต่อ)
   *   actions = รายการคำสั่งเดิม (ถอนแถบคำสั่งใหญ่ออกจากหน้าจอหลักแล้ว — ไม่มีรายการใดใช้ค่านี้)
   *   plugins = แสดงเฉพาะใน Plugin Directory ภายนอก (/plugins) — เช่น แปลงไฟล์/พิมพ์/ดาวน์โหลด
   */
  surface: "apps" | "actions" | "plugins";
  route?: string;
  external?: string;
  disabledNote?: string;
}

export const WORKSPACE_TOOL_GROUPS: WorkspaceToolGroup[] = [
  { id: "contacts", label: "ลูกค้าและงาน", description: "ข้อมูลลูกค้า งานขาย และช่องทางสื่อสาร" },
  { id: "documents", label: "เอกสารและหลักฐาน", description: "ไฟล์ เอกสารธุรกรรม และประวัติการทำงาน" },
  { id: "finance", label: "การเงิน", description: "รายรับรายจ่าย ลูกหนี้ และต้นทุนดำเนินงาน" },
  { id: "operations", label: "ปฏิบัติการ", description: "เครื่องจักร วัสดุ และการอ่านเอกสารด้วย AI" },
  { id: "compute", label: "ระบบและประมวลผล", description: "ปลั๊กอิน ความตั้งค่า และทรัพยากรประมวลผล" },
  { id: "unavailable", label: "ยังไม่เปิดใช้งาน", description: "รายการที่ยังไม่มี backend จริง — แสดงไว้ตามจริง" },
];

/** RUNPOD console shortcut (owner 2026-08-03) — เปิดเบราว์เซอร์จริง ไม่ใช่ navigate webview */
const RUNPOD_CONSOLE_URL = "https://console.runpod.io/pods";

export const WORKSPACE_TOOLS: WorkspaceTool[] = [
  // ── ลูกค้าและงาน ─────────────────────────────────────────────────────────
  { id: "line", label: "LINE", purpose: "ติดตามบทสนทนาลูกค้าบน LINE", icon: "line", group: "contacts", surface: "apps", route: "/admin/line-customers" },
  { id: "jobs", label: "งาน", purpose: "งานที่เปิดอยู่และกำหนดการ", icon: "jobs", group: "contacts", surface: "apps", route: "/admin/jobs" },
  { id: "partners", label: "รายชื่อ", purpose: "ข้อมูลลูกค้าและคู่ค้า", icon: "partners", group: "contacts", surface: "apps", route: "/admin/partners" },
  { id: "business-intelligence", label: "ข้อมูลนิติบุคคล", purpose: "ค้นหา ตรวจสอบ และติดตามข้อมูลบริษัทจากทะเบียนสาธารณะ", icon: "partners", group: "contacts", surface: "apps", route: "/workspace/business-intelligence" },
  { id: "relationships", label: "ความสัมพันธ์", purpose: "ไทม์ไลน์การติดต่อกับลูกค้า", icon: "relationships", group: "contacts", surface: "apps", route: "/admin/relationships" },

  // ── เอกสารและหลักฐาน ────────────────────────────────────────────────────
  { id: "storage", label: "ไฟล์", purpose: "พื้นที่เก็บไฟล์แนบของธุรกิจ", icon: "files", group: "documents", surface: "apps", route: "/admin/storage" },
  { id: "create-document", label: "เอกสาร", purpose: "สร้างเอกสารธุรกิจจากแบบฟอร์ม", icon: "document", group: "documents", surface: "apps", route: "/admin/create-document" },
  { id: "transactions", label: "รายการเอกสาร", purpose: "รวมเอกสารธุรกรรมทั้งหมด", icon: "transactions", group: "documents", surface: "apps", route: "/admin/transactions" },
  // ประวัติเหตุการณ์/หลักฐาน — ย้ายไป Plugin Directory ภายนอก (ไม่ลบความสามารถ)
  { id: "event-inbox", label: "ประวัติเหตุการณ์และหลักฐาน", purpose: "เหตุการณ์และหลักฐานการทำงานย้อนหลัง", icon: "history", group: "documents", surface: "plugins", route: "/admin/event-inbox" },

  // ── การเงิน ──────────────────────────────────────────────────────────────
  { id: "finance", label: "การเงิน", purpose: "ภาพรวมรายรับรายจ่าย", icon: "finance", group: "finance", surface: "apps", route: "/admin/finance" },
  { id: "debt-tracking", label: "ลูกหนี้", purpose: "ติดตามยอดค้างชำระ", icon: "debts", group: "finance", surface: "apps", route: "/account/debt-tracking" },
  { id: "infrastructure", label: "ค่าใช้จ่าย", purpose: "ต้นทุนโครงสร้างพื้นฐานและค่าดำเนินงาน", icon: "infrastructure", group: "finance", surface: "apps", route: "/admin/infrastructure" },

  // ── ปฏิบัติการ ───────────────────────────────────────────────────────────
  { id: "equipment", label: "เครื่องจักรและซ่อมบำรุง", purpose: "ทะเบียนเครื่องจักรและประวัติซ่อม", icon: "equipment", group: "operations", surface: "apps", route: "/admin/equipment" },
  { id: "pits", label: "บ่อวัสดุ", purpose: "แปลงวัสดุและปริมาณคงเหลือ", icon: "pits", group: "operations", surface: "apps", route: "/admin/pits" },
  { id: "receipts", label: "สแกน / AI", purpose: "อ่านใบเสร็จและเอกสารด้วย AI", icon: "scan", group: "operations", surface: "apps", route: "/admin/receipts" },

  // ── ระบบและประมวลผล ─────────────────────────────────────────────────────
  { id: "plugins", label: "ปลั๊กอิน", purpose: "รายการเครื่องมือและสิทธิ์รายเครื่องมือ", icon: "plugins", group: "compute", surface: "apps", route: "/workspace/plugins" },
  { id: "cloud-gpu", label: "Cloud GPU", purpose: "เปิดคอนโซล GPU ภายนอก", icon: "gpu", group: "compute", surface: "apps", external: RUNPOD_CONSOLE_URL },
  // ประวัติการใช้งานและปริมาณทรัพยากรของแต่ละบัญชี (ไอคอนนาฬิกา) — UI + interface contract
  { id: "usage-history", label: "ประวัติการใช้งาน", purpose: "วันเวลา บริการ ปริมาณ API/ข้อมูล/Tokens และค่าใช้จ่ายต่อบัญชี", icon: "clock", group: "compute", surface: "apps", route: "/workspace/usage" },

  // ── ยังไม่เปิดใช้งาน (คงไว้ตามจริง ไม่ลบ) ───────────────────────────────
  // สามรายการนี้ย้ายไป Plugin Directory ภายนอกเท่านั้น — ไม่พัฒนาความสามารถใหม่
  { id: "convert", label: "แปลงไฟล์", purpose: "แปลงรูปแบบไฟล์เอกสาร", icon: "convert", group: "unavailable", surface: "plugins", disabledNote: "ยังไม่มี backend แปลงไฟล์" },
  { id: "print", label: "พิมพ์", purpose: "พิมพ์เอกสารจากหน้าเอกสาร", icon: "print", group: "unavailable", surface: "plugins", disabledNote: "ใช้ในหน้าเอกสาร (ปุ่ม พิมพ์ / ส่งออก PDF)" },
  { id: "download", label: "ดาวน์โหลด", purpose: "ดาวน์โหลดเอกสารรวม", icon: "download", group: "unavailable", surface: "plugins", disabledNote: "ยังไม่มี backend ดาวน์โหลดรวม" },
];
