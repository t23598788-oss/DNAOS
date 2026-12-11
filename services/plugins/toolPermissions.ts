/**
 * Tool permission policies — I/O boundary (services) สำหรับตาราง
 * public.tool_permission_policies (migration 20261129000001).
 *
 * ชั้นนี้แตะ DB เท่านั้น: ไม่ตัดสินใจ ไม่มี default ในตัวเอง — การแปลง
 * requireConfirm → สถานะตั้งต้น และการตัดสิน allowed/blocked อยู่ใน
 * core/plugins/toolPermissionPolicy.ts (pure) เพื่อให้ plugins เรียกใช้ได้
 * โดยไม่ต้องผ่าน services.
 *
 * อ่านไม่สำเร็จ = คืน map ว่าง (ไม่ throw) เพื่อให้ผู้เรียกใช้ค่า default เดิมของ
 * registry — พฤติกรรมเดิมของระบบต้องไม่เปลี่ยนเพราะตารางใหม่ยังไม่ถูก apply.
 * เขียนไม่สำเร็จ = คืน error ให้ API รายงานตามจริง ไม่กลืน.
 */
import { supabaseAdmin } from "@/services/supabase/queries";
import type { ToolPermission } from "@/core/plugins/toolPermissionPolicy";

const TABLE = "tool_permission_policies";

interface ToolPermissionRow {
  tool_id: string;
  permission: ToolPermission;
  updated_by: string | null;
  updated_at: string;
}

export interface ToolPermissionOverride {
  permission: ToolPermission;
  updated_by: string | null;
  updated_at: string;
}

// executeCapability() อ่านทุกครั้งก่อนเรียกเครื่องมือ — cache สั้นเท่ากับ
// connector loader (60s → ที่นี่ 30s) เพื่อไม่ให้ทุก tool call ต้องยิง DB.
// การเขียนใด ๆ ล้าง cache ทันที จึงไม่มีการอ่านค่าที่เก่ากว่าการตัดสินใจล่าสุด.
const CACHE_TTL_MS = 30_000;
let _cache: Map<string, ToolPermissionOverride> | null = null;
let _cacheExpiry = 0;

/** สิทธิ์ที่มนุษย์ตั้งไว้แล้ว (tool_id → override). อ่านพลาด = map ว่าง. */
export async function listToolPermissionOverrides(): Promise<Map<string, ToolPermissionOverride>> {
  if (_cache && Date.now() < _cacheExpiry) return _cache;

  const { data, error } = await supabaseAdmin()
    .from(TABLE)
    .select("tool_id, permission, updated_by, updated_at");

  if (error) {
    console.log("[tool-permissions] read failed — defaults apply", { code: error.code, message: error.message });
    return new Map();
  }

  const overrides = new Map(
    ((data ?? []) as ToolPermissionRow[]).map((row) => [
      row.tool_id,
      { permission: row.permission, updated_by: row.updated_by, updated_at: row.updated_at },
    ])
  );
  _cache = overrides;
  _cacheExpiry = Date.now() + CACHE_TTL_MS;
  return overrides;
}

export async function setToolPermissionOverride(
  toolId: string,
  permission: ToolPermission,
  updatedBy: string | null
): Promise<{ ok: true } | { ok: false; error: string }> {
  const { error } = await supabaseAdmin()
    .from(TABLE)
    .upsert(
      { tool_id: toolId, permission, updated_by: updatedBy, updated_at: new Date().toISOString() },
      { onConflict: "tool_id" }
    );

  if (error) {
    console.log("[tool-permissions] write failed", { toolId, code: error.code, message: error.message });
    return { ok: false, error: error.message };
  }

  // ตัด cache ทันที: การตัดสินใจของมนุษย์ต้องมีผลกับการเรียกครั้งถัดไป
  _cache = null;
  _cacheExpiry = 0;
  return { ok: true };
}
