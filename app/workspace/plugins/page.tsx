import { getAuthedUser, resolveActorProfileId, ADMIN_TIER, SUPER_ADMIN_ONLY, type AppRole } from "@/core/auth/session";
import { supabaseServiceRole } from "@/services/supabase/queries";
import { getAccountOwningConnector, getOwnedPlatformAccount, listOwnedPlatformAccounts, verifiedGmailIdentity } from "@/engines/connect/platformAccounts";
import { listConnectors } from "@/gateway/connectors";
import { CAPABILITIES, TOOLS } from "@/plugins/capabilities";
import { PluginsScreen, type AccountAiStatus, type PluginCard } from "./PluginsScreen";

/**
 * /workspace/plugins — หน้า "ปลั๊กอิน" (2026-11-29)
 *
 * ที่มาของหน้านี้: reference 3 หน้า (รายการ / รายละเอียด / สิทธิ์) ที่ owner
 * เก็บโครงสร้างมาจากหน้าปลั๊กอินของ Claude. รอยต่อกับโค้ดเดิม:
 *   - รายการปลั๊กอิน = plugins/capabilities.ts (TOOLS — ตัวเดียวกับที่
 *     plugins/executor.ts ใช้ตัดสินว่าเรียกเครื่องมือได้หรือไม่)
 *   - สถานะการเชื่อมต่อจริง = public.connectors หลังตรวจเจ้าของจาก Connect
 *     (ตารางเดียวกับหน้า /admin/connectors — ไม่มีที่เก็บสถานะที่สอง)
 *   - สิทธิ์ต่อเครื่องมือ = /api/admin/plugins/permissions (ใหม่)
 *
 * ทุกบัญชีที่ยืนยันแล้วเปิดรายละเอียดของตัวเองได้ ส่วนการจัดการนโยบายอิงบทบาทจากโปรไฟล์โดยตรง.
 * หน้านี้ไม่เขียน DB เอง — การเปลี่ยนสถานะการเชื่อมต่อยังทำที่ /admin/connectors
 * เท่านั้น (ลิงก์จากหน้านี้) เพื่อไม่ให้มีสองเส้นทางที่เขียน connectors.
 */
export const dynamic = "force-dynamic";

async function readAccountAiStatus(
  db: NonNullable<ReturnType<typeof supabaseServiceRole>>,
  ownerId: string,
): Promise<AccountAiStatus> {
  try {
    // Next and Edge share a last-event row. Only return evidence owned by this profile.
    const { data, error } = await db.from("system_health_status")
      .select("last_check_at,event_status:detail->>status")
      .eq("service_key", "dna_os_ai_gateway")
      .eq("check_kind", "ai_invocation")
      .eq("detail->>ownerId", ownerId)
      .maybeSingle();
    if (error) return { state: "unavailable" };
    if (!data) return { state: "no_evidence" };
    const state = data.event_status;
    if (state !== "requested" && state !== "completed" && state !== "failed" && state !== "denied") {
      return { state: "unavailable" };
    }
    const checkedAt = data.last_check_at;
    return { state, checkedAt: typeof checkedAt === "string" && Number.isFinite(Date.parse(checkedAt)) ? checkedAt : undefined };
  } catch {
    return { state: "unavailable" };
  }
}

/**
 * `?plugin=<id>` — เปิดหน้าต่างเชื่อมต่อของบริการนั้นโดยตรง (เลือกการ์ดให้แล้ว)
 * ใช้โดย Workspace เมื่อผู้ใช้ต้องดำเนินการเชื่อมต่อจริง ไม่มีหน้าจอ/แบบฟอร์มใหม่
 */
export default async function WorkspacePluginsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const requested = params.plugin;
  const initialPluginId = (Array.isArray(requested) ? requested[0] : requested) ?? null;

  const session = await getAuthedUser();
  const user = session?.emailConfirmed === true && session.canonicalProfileId === session.id ? session : null;
  const canEdit = Boolean(user);
  const db = user ? supabaseServiceRole() : null;
  const accountProviders = ["line", "kodchat", "facebook", "tiktok", "gmail"] as const;
  type AccountProvider = (typeof accountProviders)[number];
  const unavailable = new Set<string>(user && !db ? accountProviders : []);
  const connectorByProvider = new Map<string, NonNullable<PluginCard["connector"]>>();
  const registered = new Set<string>();
  const verifiedIdentity = new Set<string>();
  let lineWebhookReceived = false;
  let canManage = false;
  let aiStatus: AccountAiStatus = { state: user ? "unavailable" : "sign_in_required" };

  if (user && db) {
    const connectorDb = db;
    const ownerId = resolveActorProfileId(user);
    const profile = await db.from("profiles").select("role").eq("id", ownerId).maybeSingle()
      .then((result) => result.error ? null : result.data, () => null);
    canManage = ADMIN_TIER.includes(profile?.role as AppRole);

    async function readConnection(provider: AccountProvider) {
      try {
        if (provider === "line") {
          const accounts = await listOwnedPlatformAccounts(connectorDb, ownerId, provider);
          if (!accounts.length) return;
          registered.add(provider);
          const { data, error } = await connectorDb.from("line_events")
            .select("id")
            .in("channel_destination", accounts.map((account) => account.externalAccountId))
            .eq("extracted->>owner_user_id", ownerId)
            .not("line_webhook_event_id", "is", null)
            .not("event_timestamp", "is", null)
            .limit(1)
            .maybeSingle();
          if (error) {
            unavailable.add(provider);
            return;
          }
          lineWebhookReceived = Boolean(data);
          return;
        }
        const own = await getOwnedPlatformAccount(connectorDb, ownerId, provider);
        if (!own) return;
        registered.add(provider);
        const slug = own.connectorSlug;
        const account = slug ? await getAccountOwningConnector(connectorDb, slug) : null;
        if (!slug || account?.ownerUserId !== ownerId || account.provider !== provider) {
          unavailable.add(provider);
          return;
        }
        if (verifiedGmailIdentity(account)) verifiedIdentity.add(provider);
        const allConnectors = await listConnectors();
        const data = allConnectors.find((c) => c.slug === slug) ?? null;
        if (!data) {
          unavailable.add(provider);
          return;
        }
        connectorByProvider.set(provider, {
          status: data.status,
          enabled: data.enabled,
          authType: data.auth_type,
          lastError: data.last_error ?? null,
        });
      } catch {
        unavailable.add(provider);
        console.warn("[workspace/plugins] Connection status unavailable", provider);
      }
    }

    const [latestAiStatus] = await Promise.all([
      readAccountAiStatus(connectorDb, ownerId),
      ...accountProviders.map(readConnection),
    ]);
    aiStatus = latestAiStatus;
  }

  const plugins: PluginCard[] = TOOLS.map((tool) => {
    return {
      id: tool.id,
      name: tool.name,
      family: tool.capability,
      familyLabel: CAPABILITIES[tool.capability].label,
      handler: tool.handler,
      endpoint: canEdit ? (tool.mcp_server ?? tool.driver_app ?? null) : null,
      registryStatus: tool.status,
      registered: registered.has(tool.id),
      identityVerified: verifiedIdentity.has(tool.id),
      connectionStatusUnavailable: unavailable.has(tool.id),
      lineWebhookReceived: tool.id === "line" ? lineWebhookReceived : undefined,
      connector: connectorByProvider.get(tool.id) ?? null,
    };
  });

  console.log("[TRACE-WORKSPACE-PLUGINS]", { plugins: plugins.length, connectors: connectorByProvider.size });

  return (
    <PluginsScreen
      plugins={plugins}
      aiStatus={aiStatus}
      canEdit={canEdit}
      canManage={canManage}
      canManageAi={Boolean(user && SUPER_ADMIN_ONLY.includes(user.role))}
      initialPluginId={initialPluginId}
    />
  );
}
