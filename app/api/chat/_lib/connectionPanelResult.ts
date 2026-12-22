/**
 * connectionPanelResult — คำถามเรื่อง "เชื่อมต่อ / ตั้งค่า / วิธีใช้บริการ" ใน
 * Workspace ตอบด้วยองค์ประกอบของหน้าจอเดิม /workspace/plugins เท่านั้น
 *
 * ต้นทาง (ไม่สร้างชุดข้อมูลใหม่):
 *   - plugins/capabilities.ts                      → TOOLS + CAPABILITIES (รายการเดียวกับหน้า)
 *   - app/workspace/plugins/connectionGuides.ts    → WORK_GUIDES + PLATFORM_CONNECTION_USE
 *     (ข้อความขั้นตอน/ลิงก์ชุดเดียวกับที่หน้า /workspace/plugins แสดงจริง)
 *
 * ผลลัพธ์คือ facts ของบริการ + ขั้นตอน/ลิงก์เดิม + ลิงก์เปิดหน้าต่างเชื่อมต่อจริง
 * (`/workspace/plugins?plugin=<id>`) ซึ่งเป็นที่เดียวที่มีแบบฟอร์มยืนยันตัวตน
 * การบันทึกค่า และสถานะการเชื่อมต่อของบัญชี — ที่นี่ไม่สร้างฟอร์ม ไม่แตะ API
 * ไม่แตะ authentication และไม่คืน credential ใด ๆ
 */

import { CAPABILITIES, TOOLS } from "@/plugins/capabilities";
import { PLATFORM_CONNECTION_USE, WORK_GUIDES } from "@/app/workspace/plugins/connectionGuides";
import type { DisplayBlock } from "@/presentation/business-display/businessDisplayModel";

// ── คำถามเชิงวิธีใช้/เชื่อมต่อ/ตั้งค่า (เกณฑ์เดิมของ Workspace) ──────────────

const HELP_RE =
  /วิธี(?:การ)?ใช้(?:งาน)?|วิธีเชื่อมต่อ|วิธีตั้งค่า|ขั้นตอนการเชื่อมต่อ|การเชื่อมต่อ|การตั้งค่า|ตั้งค่าบริการ|เชื่อมต่อบัญชี|ใช้งาน(?:อย่างไร|ยังไง|แบบไหน)|เชื่อมต่อ(?:อย่างไร|ยังไง)|ตั้งค่า(?:อย่างไร|ยังไง)|ตั้งค่า|เชื่อมต่อ|credential|api[\s_-]?key|โทเคน|token/i;

const ASK_RE = /(อย่างไร|ยังไง|แบบไหน|วิธี|ขั้นตอน|ต้องทำ|ทำไง|help|ตั้งค่า|เชื่อมต่อ|ได้ไหม|ได้มั้ย)/i;

/** เมนู/บริการที่หน้าจอ /workspace/plugins ไม่แสดง (ตัวกรองเดิมของหน้านั้น) */
const HIDDEN_FAMILIES = new Set(["database", "cloud", "development", "automation"]);

/** ป้ายประเภท (ตัวเดียวกับที่หน้าต่างเชื่อมต่อแสดงในช่อง "ประเภท") */
const HANDLER_LABEL: Record<string, string> = {
  mcp: "ตัวเชื่อมต่อ (MCP)",
  driver: "driver",
  api: "API",
  supabase: "ฐานข้อมูล",
  url_scheme: "URL Scheme",
};

const MAX_SERVICES = 3;
const ASCII_WORD = /[a-z0-9]/i;

interface PanelEntry {
  id: string;
  name: string;
  familyLabel: string | null;
  handlerLabel: string | null;
  registryStatus: string | null;
  steps: string[];
  links: { label: string; href: string }[];
  /** คีย์ที่ใช้เทียบกับข้อความผู้ใช้ (id/ชื่อ/ชื่อหัวข้อในหน้าต่าง) */
  keys: string[];
}

/** รายการบริการชุดเดียวกับ directory ของหน้า /workspace/plugins */
function panelCatalog(): PanelEntry[] {
  const entries = new Map<string, PanelEntry>();
  for (const tool of TOOLS) {
    if (HIDDEN_FAMILIES.has(tool.capability)) continue;
    const guide = WORK_GUIDES[tool.id];
    entries.set(tool.id, {
      id: tool.id,
      name: guide?.title ?? tool.name,
      familyLabel: CAPABILITIES[tool.capability]?.label ?? tool.capability,
      handlerLabel: HANDLER_LABEL[tool.handler] ?? tool.handler,
      registryStatus: tool.status,
      steps: guide?.steps.map((step) => `${step.title} — ${step.text}`) ?? PLATFORM_CONNECTION_USE[tool.id]?.steps ?? [],
      links: guide?.links ?? [],
      keys: [tool.id, tool.name, guide?.title].filter((key): key is string => Boolean(key)),
    });
  }
  // รายการ "ระบบงาน DNA OS" ของหน้าเดียวกัน (ไม่มีใน TOOLS)
  for (const [id, guide] of Object.entries(WORK_GUIDES)) {
    if (entries.has(id)) continue;
    entries.set(id, {
      id,
      name: guide.title,
      familyLabel: null,
      handlerLabel: null,
      registryStatus: null,
      steps: guide.steps.map((step) => `${step.title} — ${step.text}`),
      links: guide.links,
      keys: [id, guide.title],
    });
  }
  return [...entries.values()];
}

function keyMatches(hay: string, key: string): boolean {
  const needle = key.trim().toLowerCase();
  if (needle.length < 2) return false;
  if (!ASCII_WORD.test(needle)) return hay.includes(needle); // ภาษาไทยไม่มีขอบเขตคำ
  const escaped = needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`, "i").test(hay);
}

/**
 * blocks ของบริการที่ผู้ใช้ถามถึง — ว่าง = ไม่ใช่คำถามเชื่อมต่อ/ตั้งค่า หรือไม่พบ
 * บริการในรายการของหน้าจอเดิม (ปล่อยให้เส้นทางคำตอบเดิมทำงาน)
 */
export function connectionPanelBlocks(message: string): DisplayBlock[] {
  const text = message.trim();
  if (!text) return [];
  if (!HELP_RE.test(text) || !ASK_RE.test(text)) return [];
  // ไม่แย่งเส้นทาง timeline/ประวัติของคู่ค้า
  if (/ประวัติ|ไทม์ไลน์/.test(text)) return [];

  const hay = text.toLowerCase();
  const matched = panelCatalog()
    .map((entry) => {
      const hit = entry.keys
        .filter((key) => keyMatches(hay, key))
        .sort((left, right) => right.length - left.length)[0];
      return { entry, hit: hit ?? null };
    })
    .filter((row): row is { entry: PanelEntry; hit: string } => row.hit !== null)
    .sort((left, right) => right.hit.length - left.hit.length)
    .slice(0, MAX_SERVICES)
    .map((row) => row.entry);

  const blocks: DisplayBlock[] = [];
  for (const entry of matched) {
    const openTarget = `/workspace/plugins?plugin=${encodeURIComponent(entry.id)}`;
    const facts = [
      { id: `${entry.id}-name`, label: "บริการ", value: entry.name },
      ...(entry.familyLabel ? [{ id: `${entry.id}-family`, label: "หมวด", value: entry.familyLabel }] : []),
      ...(entry.handlerLabel ? [{ id: `${entry.id}-handler`, label: "ประเภท", value: entry.handlerLabel }] : []),
      ...(entry.registryStatus
        ? [{ id: `${entry.id}-registry`, label: "สถานะในทะเบียนปลั๊กอิน", value: entry.registryStatus }]
        : []),
      { id: `${entry.id}-window`, label: "หน้าต่างเชื่อมต่อ", value: openTarget },
    ];
    blocks.push({
      kind: "fields",
      id: `conn-${entry.id}`,
      title: entry.name,
      fields: facts.map((fact) => ({ kind: "field" as const, ...fact })),
    });

    if (entry.steps.length > 0) {
      blocks.push({
        kind: "lines",
        id: `conn-${entry.id}-steps`,
        title: "ขั้นตอนในหน้าต่างเชื่อมต่อ",
        items: entry.steps.map((step, index) => ({
          kind: "text" as const,
          id: `conn-${entry.id}-step-${index}`,
          text: step,
        })),
      });
    }

    blocks.push({
      kind: "references",
      id: `conn-${entry.id}-links`,
      title: "เปิดของจริง",
      items: [
        {
          kind: "reference" as const,
          id: `conn-${entry.id}-open`,
          label: `เปิดหน้าต่างเชื่อมต่อ ${entry.name}`,
          target: openTarget,
        },
        ...entry.links.map((link, index) => ({
          kind: "reference" as const,
          id: `conn-${entry.id}-link-${index}`,
          label: link.label,
          target: link.href,
        })),
      ],
    });
  }
  return blocks;
}
