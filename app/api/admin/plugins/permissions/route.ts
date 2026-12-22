// SYSTEM_ADMIN_SCOPE (2026-12 scope hardening): central/system data under
// registry ADMIN_TIER only. No tenant business rows are read here, so no
// tenant company filter applies; super_admin system tier must never be
// used as a business-data scope on other routes. Writes carry canonical
// actor via resolveActorProfileId where audit_logs.actor_user_id is written.
/**
 * GET/POST /api/admin/plugins/permissions — สิทธิ์ระดับเครื่องมือ (3 สถานะ)
 *
 * ที่มาของรอยต่อ (2026-11-29): หน้า permissions ของปลั๊กอิน (reference:
 * plugin detail → permissions) ต้องเก็บ "อนุญาตเสมอ / ต้องได้รับการอนุมัติ /
 * ถูกบล็อก" ต่อเครื่องมือ. ของเดิมใน DNA OS ไม่มีที่เก็บและไม่มีสถานะ blocked —
 * มีเพียง requireConfirm แบบ static ที่ต้อง deploy ใหม่ถึงจะเปลี่ยน.
 *
 * ประกอบจากของเดิมเท่านั้น (ไม่สร้าง registry คู่ขนาน):
 *   - รายการเครื่องมือ + ค่าเริ่มต้น = plugins/capability-manager.ts's
 *     listCapabilityCatalog() — ตัวเดียวกับที่ executeCapability() ใช้ตัดสินจริง
 *   - สิทธิ์ที่มนุษย์ตั้งไว้ = services/plugins/toolPermissions.ts
 *     (public.tool_permission_policies)
 *
 * GET  ไม่เขียนอะไรเลย — คืนสิทธิ์ที่ "กำลังมีผล" ต่อเครื่องมือทุกตัว
 * POST ตั้งสิทธิ์ของเครื่องมือเดียว (Rule 72: การตัดสินใจของมนุษย์เท่านั้นที่เขียนได้)
 *       body: { tool: CapabilityAction, permission: ToolPermission }
 */
import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";

import { type ToolPermission } from "@/core/plugins/toolPermissionPolicy";
import { listCapabilityCatalog } from "@/plugins/capability-manager";
import {
  listToolPermissionOverrides,
} from "@/services/plugins/toolPermissions";

// GET = read-only catalog of the platform tool policy. It is readable by any
// authenticated human (the workspace shows it to org members without granting
// them a platform role); POST stays ADMIN_TIER because a tool policy is
// PLATFORM-owned and applies to every account — an organization owner is not
// its owner and must not be able to widen/block tools for everyone else.
export async function GET() {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  const overrides = await listToolPermissionOverrides();
  const tools = listCapabilityCatalog().map((entry) => {
    const override = overrides.get(entry.action);
    const permission: ToolPermission = override?.permission ?? entry.default_permission;
    return {
      tool: entry.action,
      family: entry.action.split(".")[0],
      read_only: !entry.require_confirm,
      primary_server: entry.primary_server,
      fallback_server: entry.fallback_server,
      default_permission: entry.default_permission,
      permission,
      source: override ? "stored" : "default",
      updated_by: override?.updated_by ?? null,
      updated_at: override?.updated_at ?? null,
    };
  });

  return NextResponse.json({
    tools,
    summary: { total: tools.length, stored: overrides.size },
  });
}

// Platform policy writes are temporarily disabled.
export async function POST() {
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;

  return NextResponse.json(
    { error: "PLATFORM_POLICY_WRITE_DISABLED" },
    { status: 503 }
  );
}
