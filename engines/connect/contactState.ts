/**
 * Channel contact lifecycle + the ONE send permission check (Node side).
 *
 * Authority lives in the database, not in this module:
 *   public.connect_external_accounts -> which OA and which owner
 *   public.line_events              -> the evidenced follow/unfollow history
 *   public.channel_send_permission  -> the allow/deny answer
 *
 * Both runtimes call the same SQL function (this module for Next/Node,
 * supabase/functions/_shared/contact-state.ts for Deno), so there is one rule,
 * not a copy per sender. Nothing here merges contacts by name/picture or
 * assigns an OA retroactively: an OA is only used when the caller named it or
 * the contact's own event log carries it.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export type ContactStatus = "ADDED" | "BLOCKED" | "UNBLOCKED" | "UNKNOWN";

export interface LineSendAccount {
  externalAccountId: string;
  label: string | null;
  ownerUserId: string | null;
}

export interface SendPermission {
  allowed: boolean;
  reason: string;
  contactStatus: ContactStatus;
  accountStatus: "ACTIVE" | "NOT_CONNECTED" | "UNKNOWN";
  ownerUserId: string | null;
  accountLabel: string | null;
  lastEventAt: string | null;
  lastEventType: string | null;
  lastIsUnblocked: boolean | null;
}

export interface ContactLifecycleEntry {
  lineEventId: string;
  eventType: "follow" | "unfollow";
  eventAt: string;
  externalAccountId: string | null;
  isUnblocked: boolean;
  lineName: string | null;
}

const BLOCKED_RESULT = (reason: string): SendPermission => ({
  allowed: false,
  reason,
  contactStatus: "UNKNOWN",
  accountStatus: "UNKNOWN",
  ownerUserId: null,
  accountLabel: null,
  lastEventAt: null,
  lastEventType: null,
  lastIsUnblocked: null,
});

function mapPermission(row: Record<string, unknown>): SendPermission {
  const status = String(row.contact_status ?? "UNKNOWN");
  return {
    allowed: row.allowed === true,
    reason: String(row.reason ?? "UNKNOWN"),
    contactStatus:
      status === "ADDED" || status === "BLOCKED" || status === "UNBLOCKED"
        ? status
        : "UNKNOWN",
    accountStatus:
      row.account_status === "ACTIVE"
        ? "ACTIVE"
        : row.account_status === "NOT_CONNECTED"
          ? "NOT_CONNECTED"
          : "UNKNOWN",
    ownerUserId: (row.owner_user_id as string) ?? null,
    accountLabel: (row.account_label as string) ?? null,
    lastEventAt: (row.last_event_at as string) ?? null,
    lastEventType: (row.last_event_type as string) ?? null,
    lastIsUnblocked:
      typeof row.last_is_unblocked === "boolean" ? row.last_is_unblocked : null,
  };
}

async function getLineAccount(
  db: SupabaseClient,
  externalAccountId: string,
): Promise<LineSendAccount | null> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select("external_account_id, label, owner_user_id, config")
    .eq("provider", "line")
    .eq("external_account_id", externalAccountId)
    .maybeSingle();
  if (error || !data) return null;
  const config = (data.config ?? {}) as Record<string, unknown>;
  return {
    externalAccountId: String(data.external_account_id),
    label: (data.label as string) ?? null,
    ownerUserId:
      (data.owner_user_id as string) ??
      (typeof config.connection_owner_user_id === "string"
        ? config.connection_owner_user_id
        : null),
  };
}

/**
 * The OAs this owner actually controls. Ownership is resolved exactly like
 * public.channel_send_permission: the account row's owner_user_id, or the
 * connection_owner_user_id kept in config when the column is still null
 * (legacy Connect rows). A mismatch is dropped, not trusted.
 */
export async function listOwnedLineAccounts(
  db: SupabaseClient,
  ownerUserId: string,
): Promise<LineSendAccount[]> {
  if (!ownerUserId) return [];

  const { data, error } = await db
    .from("connect_external_accounts")
    .select("external_account_id, label, owner_user_id, config")
    .eq("provider", "line")
    .or(
      `owner_user_id.eq.${ownerUserId},config->>connection_owner_user_id.eq.${ownerUserId}`,
    );

  if (error || !data) return [];

  return data
    .filter((row) => {
      const config = (row.config ?? {}) as Record<string, unknown>;
      return (
        row.owner_user_id === ownerUserId ||
        config.connection_owner_user_id === ownerUserId
      );
    })
    .map((row) => {
      const config = (row.config ?? {}) as Record<string, unknown>;
      return {
        externalAccountId: String(row.external_account_id),
        label: (row.label as string) ?? null,
        ownerUserId:
          (row.owner_user_id as string) ??
          (typeof config.connection_owner_user_id === "string"
            ? config.connection_owner_user_id
            : null),
      };
    });
}

/**
 * OAs owned by this user that also carry inbound evidence for this contact.
 * Both the dedicated channel_destination column and extracted.channel_destination
 * count: old rows only have the jsonb key, new rows write both. No evidence =
 * no send (fail closed), so a contact is never attached to an OA by guesswork.
 */
export async function getOwnedLineAccountsForContact(
  db: SupabaseClient,
  input: { ownerUserId: string; contactUserId: string },
): Promise<string[]> {
  const owned = await listOwnedLineAccounts(db, input.ownerUserId);
  if (!owned.length || !input.contactUserId) return [];

  const { data, error } = await db
    .from("line_events")
    .select("channel_destination, extracted")
    .eq("line_user_id", input.contactUserId)
    .eq("direction", "in")
    .limit(200);

  if (error || !data) return [];

  const destinations = new Set(
    data
      .map(
        (row) =>
          (row.channel_destination as string | null) ??
          ((row.extracted as Record<string, unknown> | null)
            ?.channel_destination as string | undefined) ??
          null,
      )
      .filter(
        (value): value is string => typeof value === "string" && value.length > 0,
      ),
  );

  return owned
    .map((account) => account.externalAccountId)
    .filter((id) => destinations.has(id));
}

/**
 * Which OA is this send really going out from?
 * 1. explicit account id from the caller (workspace/admin path),
 * 2. the contact's latest inbound event that actually recorded an OA,
 * 3. the single connected LINE OA, when there is exactly one.
 * No evidence and more than one OA -> null (fail closed, no guessing).
 */
export async function resolveLineAccountForSend(
  db: SupabaseClient,
  input: { externalAccountId?: string | null; contactUserId?: string | null },
): Promise<LineSendAccount | null> {
  if (input.externalAccountId) {
    return getLineAccount(db, input.externalAccountId);
  }

  if (input.contactUserId) {
    const { data } = await db
      .from("line_events")
      .select("channel_destination, extracted")
      .eq("line_user_id", input.contactUserId)
      .order("event_timestamp", { ascending: false })
      .limit(20);

    const destination = (data ?? [])
      .map((row) =>
        (row.channel_destination as string | null) ??
        ((row.extracted as Record<string, unknown> | null)?.channel_destination as
          | string
          | undefined) ??
        null,
      )
      .find((value): value is string => typeof value === "string" && value.length > 0);

    if (destination) return getLineAccount(db, destination);
  }

  const { data } = await db
    .from("connect_external_accounts")
    .select("external_account_id")
    .eq("provider", "line")
    .limit(2);

  if (!data || data.length !== 1) return null;
  return getLineAccount(db, String(data[0].external_account_id));
}

/** Ask the single permission authority. Fails closed if it cannot answer. */
export async function getChannelSendPermission(
  db: SupabaseClient,
  input: {
    provider?: string;
    externalAccountId: string;
    contactUserId?: string | null;
  },
): Promise<SendPermission> {
  const { data, error } = await db.rpc("channel_send_permission", {
    p_provider: input.provider ?? "line",
    p_external_account_id: input.externalAccountId,
    p_contact_user_id: input.contactUserId ?? null,
  });

  if (error || !data || typeof data !== "object") {
    return BLOCKED_RESULT("SEND_GATE_UNAVAILABLE");
  }
  return mapPermission(data as Record<string, unknown>);
}

/** Resolve the OA first, then ask the same permission authority. */
export async function getLineSendPermission(
  db: SupabaseClient,
  input: { externalAccountId?: string | null; contactUserId?: string | null },
): Promise<{ account: LineSendAccount | null; permission: SendPermission }> {
  const account = await resolveLineAccountForSend(db, input);
  if (!account) {
    return { account: null, permission: BLOCKED_RESULT("OA_NOT_CONNECTED") };
  }
  const permission = await getChannelSendPermission(db, {
    provider: "line",
    externalAccountId: account.externalAccountId,
    contactUserId: input.contactUserId ?? null,
  });
  return { account, permission };
}

export async function getContactLifecycleHistory(
  db: SupabaseClient,
  input: {
    contactUserId: string;
    externalAccountId?: string | null;
    provider?: string;
  },
): Promise<ContactLifecycleEntry[]> {
  const { data, error } = await db.rpc("channel_contact_lifecycle_history", {
    p_provider: input.provider ?? "line",
    p_contact_user_id: input.contactUserId,
    p_external_account_id: input.externalAccountId ?? null,
  });
  if (error || !Array.isArray(data)) return [];
  return data.map((row) => {
    const r = row as Record<string, unknown>;
    return {
      lineEventId: String(r.line_event_id),
      eventType: r.event_type === "unfollow" ? "unfollow" : "follow",
      eventAt: String(r.event_at),
      externalAccountId: (r.external_account_id as string) ?? null,
      isUnblocked: r.is_unblocked === true,
      lineName: (r.line_name as string) ?? null,
    };
  });
}

/** UI label required by the owner: เพิ่มเพื่อน / บล็อก / ปลดบล็อก / ไม่ทราบสถานะ */
export function contactStatusLabel(status: ContactStatus): string {
  switch (status) {
    case "ADDED":
      return "เพิ่มเพื่อน";
    case "BLOCKED":
      return "บล็อก";
    case "UNBLOCKED":
      return "ปลดบล็อก";
    default:
      return "ยังไม่ทราบสถานะ";
  }
}
