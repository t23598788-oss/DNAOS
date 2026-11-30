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
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session";
import { isToolPermission, type ToolPermission } from "@/core/plugins/toolPermissionPolicy";
import { listCapabilityCatalog } from "@/plugins/capability-manager";
import {
  listToolPermissionOverrides,
  setToolPermissionOverride,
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

export async function POST(request: Request) {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) return auth;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const { tool, permission } = (body ?? {}) as { tool?: unknown; permission?: unknown };

  // เครื่องมือต้องมีอยู่จริงใน registry — ห้ามบันทึกสิทธิ์ให้ id ที่ไม่มีใครเรียกใช้
  if (typeof tool !== "string") {
    return NextResponse.json({ error: "unknown_tool" }, { status: 400 });
  }
  if (!listCapabilityCatalog().some((entry) => entry.action === tool)) {
    return NextResponse.json({ error: "unknown_tool" }, { status: 400 });
  }
  if (!isToolPermission(permission)) {
    return NextResponse.json({ error: "invalid_permission" }, { status: 400 });
  }

  // P0 IDENTITY: updated_by stores the stable canonical profile id — never the
  // email (a change of email must not orphan the authorization record) and
  // never the transient session id.
  const actorProfileId = resolveActorProfileId(auth);
  const result = await setToolPermissionOverride(tool, permission, actorProfileId);
  if (!result.ok) {
    return NextResponse.json({ error: "write_failed", detail: result.error }, { status: 500 });
  }

  console.log("[TRACE-TOOL-PERMISSION]", { tool, permission, by: actorProfileId });
  return NextResponse.json({ ok: true, tool, permission });
}
