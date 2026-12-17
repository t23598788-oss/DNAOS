import { createClient } from "@supabase/supabase-js";
import { clearConfigCache } from "@/core/config-loader";

// รายการเครื่องมือที่ผู้ใช้เลือกเปิดใช้ใน Workspace — เก็บใน app_configs
// (กลไกการตั้งค่าบัญชีเดิมของ DNA OS เดียวกับ core/config/company-settings.ts
// และ core/config/ide-settings.ts) โดยใช้ key แยกตามบัญชี:
//   workspace-tool-selection:<profile id ของผู้ใช้>
//
// เก็บเฉพาะ id ของเครื่องมือ (ไม่มีรหัสผ่าน ไม่มี token ไม่มีข้อมูล Login)
// และผู้ใช้หนึ่งคนอ่าน/เขียนได้เฉพาะ key ของตัวเองผ่าน API route ที่ derive
// key จาก session — ไม่รับ key จาก client

export const WORKSPACE_TOOL_SELECTION_PREFIX = "workspace-tool-selection:";

export function workspaceToolSelectionKey(ownerId: string): string {
  return `${WORKSPACE_TOOL_SELECTION_PREFIX}${ownerId}`;
}

function parseSelection(raw: unknown): string[] {
  if (typeof raw !== "string" || !raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === "string")
      : [];
  } catch {
    return [];
  }
}

/** อ่านรายการเครื่องมือของบัญชีนี้ (คืน [] เมื่อยังไม่เคยบันทึก/อ่านไม่ได้) */
export async function loadWorkspaceToolSelection(ownerId: string): Promise<string[]> {
  if (!ownerId) return [];

  // Anon client แบบเดียวกับ loadIdeSettings() — RLS ของ app_configs ให้อ่านได้
  // (ข้อมูลเป็นเพียง id ของเครื่องมือ ไม่ใช่ข้อมูลลับ/credential)
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
  const { data, error } = await db
    .from("app_configs")
    .select("data")
    .eq("title", workspaceToolSelectionKey(ownerId))
    .maybeSingle();

  if (error || !data) return [];
  return parseSelection(data.data);
}

/** บันทึกรายการเครื่องมือของบัญชีนี้ผ่าน client ที่ผูก JWT ของผู้ใช้จริง */
export async function saveWorkspaceToolSelection(
  accessToken: string,
  ownerId: string,
  toolIds: string[]
): Promise<void> {
  const db = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { headers: { Authorization: `Bearer ${accessToken}` } } }
  );

  const { error } = await db.from("app_configs").upsert(
    [{ title: workspaceToolSelectionKey(ownerId), data: JSON.stringify(toolIds) }],
    { onConflict: "title" }
  );
  if (error) throw new Error(error.message);
  clearConfigCache();
}
