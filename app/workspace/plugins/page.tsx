import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getAuthedUser, ADMIN_TIER } from "@/core/auth/session";
import { LOCAL_UI_REVIEW_HEADER } from "@/core/auth/devReviewAccess";
import { loadConnectors } from "@/core/connector-loader";
import { supabaseAdmin } from "@/services/supabase/queries";
import { CAPABILITIES, TOOLS } from "@/plugins/capabilities";
import { PluginsScreen, type PluginCard } from "./PluginsScreen";

/**
 * /workspace/plugins — หน้า "ปลั๊กอิน" (2026-11-29)
 *
 * ที่มาของหน้านี้: reference 3 หน้า (รายการ / รายละเอียด / สิทธิ์) ที่ owner
 * เก็บโครงสร้างมาจากหน้าปลั๊กอินของ Claude. รอยต่อกับโค้ดเดิม:
 *   - รายการปลั๊กอิน = plugins/capabilities.ts (TOOLS — ตัวเดียวกับที่
 *     plugins/executor.ts ใช้ตัดสินว่าเรียกเครื่องมือได้หรือไม่)
 *   - สถานะการเชื่อมต่อจริง = public.connectors ผ่าน core/connector-loader.ts
 *     (ตารางเดียวกับหน้า /admin/connectors — ไม่มีที่เก็บสถานะที่สอง)
 *   - สิทธิ์ต่อเครื่องมือ = /api/admin/plugins/permissions (ใหม่)
 *
 * สิทธิ์ระดับหน้า: ADMIN_TIER ตามหน้าจอธุรกิจเดิม (ไม่สร้าง auth ใหม่).
 * หน้านี้ไม่เขียน DB เอง — การเปลี่ยนสถานะการเชื่อมต่อยังทำที่ /admin/connectors
 * เท่านั้น (ลิงก์จากหน้านี้) เพื่อไม่ให้มีสองเส้นทางที่เขียน connectors.
 */
export const dynamic = "force-dynamic";

export default async function WorkspacePluginsPage() {
  // สิทธิ์เดียวกับหน้าจอธุรกิจเดิม (ADMIN_TIER) — แต่ใช้ pattern เดียวกับ
  // app/workspace/page.tsx เพื่อให้เปิดตรวจบนเครื่องตัวเองได้ (owner approval
  // 2026-09-24: prefix /workspace) โดยไม่เพิ่มระบบ auth ที่สอง: header ถูก strip
  // โดย middleware และติดให้เฉพาะ NODE_ENV !== production + host loopback + path
  // ตรง prefix เท่านั้น · โหมดตรวจ = อ่านอย่างเดียว (canEdit=false) เพราะการอ่าน
  // connectors/permissions ผ่าน service client
  const user = await getAuthedUser();
  let canEdit = true;
  // P0 IDENTITY: being signed in is NOT the same as being a platform admin.
  // Any authenticated human may open this screen and read the tool policy; only
  // ADMIN_TIER may CHANGE it, because the policy is platform-owned and affects
  // every account. Previously a customer/org-owner was redirected to
  // /login?error=forbidden — i.e. the only way to reach their own tools was to
  // be granted a platform role, which this task explicitly forbids.
  let canManage = false;

  if (!user) {
    const requestHeaders = await headers();
    const isLocalReview =
      process.env.NODE_ENV !== "production" &&
      requestHeaders.get(LOCAL_UI_REVIEW_HEADER) === "1";

    if (!isLocalReview) redirect("/login?next=/workspace/plugins");
    canEdit = false;
    console.log("[TRACE-WORKSPACE-PLUGINS] local UI review (no session, read-only, no permissions data)");
  } else {
    canManage = ADMIN_TIER.includes(user.role);
  }

  // โหมดตรวจ UI (ไม่มี session) ห้ามอ่าน public.connectors ผ่าน service role:
  // สถานะการเชื่อมต่อคือข้อมูลธุรกิจจริง — โหมดนี้แสดงเฉพาะแค็ตตาล็อกจาก registry
  // (ไม่มี mock และไม่เดาสถานะว่า "ยังไม่เชื่อมต่อ")
  const connectors = canEdit ? await loadConnectors(supabaseAdmin()) : [];
  const bySlug = new Map(connectors.map((c) => [c.slug, c]));

  const plugins: PluginCard[] = TOOLS.map((tool) => {
    const connector = bySlug.get(tool.id) ?? null;
    return {
      id: tool.id,
      name: tool.name,
      family: tool.capability,
      familyLabel: CAPABILITIES[tool.capability].label,
      handler: tool.handler,
      endpoint: tool.mcp_server ?? tool.driver_app ?? null,
      registryStatus: tool.status,
      connector: connector
        ? {
            status: connector.status,
            enabled: connector.enabled,
            authType: connector.auth_type,
            lastError: connector.last_error ?? null,
          }
        : null,
    };
  });

  console.log("[TRACE-WORKSPACE-PLUGINS]", { plugins: plugins.length, connectors: connectors.length });

  return <PluginsScreen plugins={plugins} canEdit={canEdit} canManage={canManage} />;
}
