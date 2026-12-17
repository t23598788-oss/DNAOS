import type { PartnerSummary, PartnerTimelineEntry } from "@/core/shared/types";

export type Tone = "default" | "success" | "warning" | "danger" | "muted";

export interface TextLine {
  kind: "text";
  id: string;
  text: string;
  tone?: Tone;
  mono?: boolean;
}

export interface FieldRow {
  kind: "field";
  id: string;
  label: string;
  value: string;
  tone?: Tone;
  /** ค่าเดิม → ค่าใหม่ (ใช้กับ diff ได้) */
  before?: string;
  after?: string;
}

export interface TreeItem {
  kind: "tree";
  id: string;
  label: string;
  depth: number;
  expandable?: boolean;
  expanded?: boolean;
  selected?: boolean;
  badge?: number;
  tone?: Tone;
  /** เส้นทางอ้างอิงของรายการ (ใช้เป็น reference/link) */
  ref?: string;
}

export interface GroupItem {
  kind: "group";
  id: string;
  label: string;
  count?: number;
  expanded?: boolean;
  tone?: Tone;
}

export interface SeparatorItem {
  kind: "separator";
  id: string;
  label?: string;
}

export interface BadgeItem {
  kind: "badge";
  id: string;
  label: string;
  tone?: Tone;
}

export interface ProblemItem {
  kind: "problem";
  id: string;
  severity: "error" | "warning" | "info";
  message: string;
  source: string;
  /** ตำแหน่งอ้างอิง (path/บรรทัด/คอลัมน์) — ใช้เปิดของจริงในอนาคต */
  location?: string;
}

export interface DiffItem {
  kind: "diff";
  id: string;
  label: string;
  before: string;
  after: string;
  state: "changed" | "missing" | "added";
}

export interface SearchHitItem {
  kind: "search";
  id: string;
  source: string;
  line: number;
  text: string;
  /** ช่วงที่ match (start,length) — display model เป็นเจ้าของ ไม่ใช่ renderer */
  match?: { start: number; length: number };
}

export interface ReferenceItem {
  kind: "reference";
  id: string;
  label: string;
  target: string;
  tone?: Tone;
}

export type DisplayItem =
  | TextLine
  | FieldRow
  | TreeItem
  | GroupItem
  | SeparatorItem
  | BadgeItem
  | ProblemItem
  | DiffItem
  | SearchHitItem
  | ReferenceItem;

export interface MediaBlockItem {
  kind: "media";
  id: string;
  media: "image" | "pdf";
  name: string;
  /** URL ที่ผู้เรียก resolve มาแล้ว — ไม่มี src = แสดงชื่อไฟล์พร้อมรหัสอ้างอิงเท่านั้น */
  src?: string;
  mime?: string;
  size?: number;
  caption?: string;
  /** รหัสต้นทางของไฟล์ (messages.id / document_artifacts.storage_path) */
  ref?: string;
}

export interface MapMarkerItem {
  kind: "map";
  id: string;
  label: string;
  /** 0–100 (% ของกรอบ) — คำนวณมาจากชั้นบริการ ไม่ใช่ lat/lng ดิบ */
  x: number;
  y: number;
  tone?: "default" | "success" | "warning" | "danger";
  /** รหัสต้นทางของจุด (line_events.id) */
  ref?: string;
  /** พิกัดจริงจากแถวต้นทาง (lat/lng) — แสดงคู่กับจุดเพื่อตรวจย้อนกลับได้ */
  lat?: number;
  lng?: number;
}

export type DisplayBlock =
  | { kind: "lines"; id: string; title?: string; items: DisplayItem[] }
  | { kind: "tree"; id: string; title?: string; items: TreeItem[] }
  | { kind: "fields"; id: string; title?: string; fields: FieldRow[]; groupLabel?: string }
  | { kind: "table"; id: string; title?: string; columns: { key: string; label: string }[]; rows: string[][] }
  | { kind: "diff"; id: string; title?: string; items: DiffItem[] }
  | { kind: "problems"; id: string; title?: string; items: ProblemItem[] }
  | { kind: "search"; id: string; title?: string; items: SearchHitItem[] }
  | { kind: "references"; id: string; title?: string; items: ReferenceItem[] }
  | {
      kind: "document";
      id: string;
      title?: string;
      html: string;
      /** โหมดกระดาษจริง A4 — ผู้เรียกส่งขนาดแผ่น/จำนวนแผ่นจาก renderer เดิม (Viewer pageMode) */
      documentPageWidth?: number;
      documentPageHeight?: number;
      documentSheets?: number;
    }
  | {
      kind: "conversation";
      id: string;
      title?: string;
      /**
       * ข้อความต้นฉบับตามลำดับเวลา — id คือรหัสต้นทางของข้อความนั้น
       * (messages.id) ไม่ใช่ id ที่ display model สร้างขึ้น, avatarRef ชี้ไปยัง
       * media block item ของรูปโปรไฟล์ และ mediaRef ชี้ไปยังรูป/ไฟล์ของข้อความ
       */
      messages: {
        id: string;
        role: "user" | "assistant";
        text: string;
        at?: string;
        sender?: string;
        /** ช่องทางที่แถวต้นทางระบุ (เช่น LINE) — ไม่ได้อนุมานจากตัวข้อความ */
        channel?: string;
        avatarRef?: string;
        mediaRef?: string;
      }[];
    }
  /**
   * MEDIA — รูปภาพ/ไฟล์ที่แสดงผ่าน Viewer เดิม (kind="image" | "pdf").
   * src คือ URL ที่ผู้เรียก resolve มาแล้ว (Viewer ไม่ fetch เอง) และ ref คือ
   * รหัสต้นทางของไฟล์ (messages.id / document_artifacts.storage_path)
   */
  | { kind: "media"; id: string; title?: string; items: MediaBlockItem[] }
  /**
   * MAP — จุดพิกัดที่ผู้เรียกคำนวณ x/y มาแล้ว แสดงผ่าน MapView เดิม
   * (presentation ไม่รู้ lat/lng, ไม่ผูกผู้ให้บริการแผนที่)
   */
  | { kind: "map"; id: string; title?: string; markers: MapMarkerItem[] }
  /**
   * TIMELINE — เหตุการณ์/เอกสารของบุคคลหรือคู่ค้ารายเดียวกัน เรียงตามเวลา
   * แสดงผ่าน PartnerSummaryCard + PartnerTimelineList เดิม (ไม่ใช่ renderer ใหม่)
   */
  | { kind: "timeline"; id: string; title?: string; summary: PartnerSummary | null; items: PartnerTimelineEntry[] };

export interface BusinessDisplayModel {
  id: string;
  title: string;
  /** ชนิดงานที่ display model นี้แทน (จาก Business Domain) */
  domain: string;
  blocks: DisplayBlock[];
}
