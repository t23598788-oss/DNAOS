// Deno half of the channel contact lifecycle / send gate.
//
// The rule itself is NOT reimplemented here: both runtimes call the same SQL
// functions (public.channel_send_permission, public.channel_contact_state_apply)
// so a blocked contact is blocked identically at the webhook, the debt cron,
// the admin paths and the workspace. This file only resolves which OA a send
// belongs to, using the same evidence-first order as the Node side:
// explicit OA -> the contact's latest event that recorded an OA -> the single
// connected LINE OA. No evidence + multiple OAs = fail closed.

export type ContactStatus = "ADDED" | "BLOCKED" | "UNBLOCKED" | "UNKNOWN"

export interface LineSendAccount {
  externalAccountId: string
  label: string | null
  ownerUserId: string | null
}

export interface SendPermission {
  allowed: boolean
  reason: string
  contactStatus: ContactStatus
  accountStatus: "ACTIVE" | "NOT_CONNECTED" | "UNKNOWN"
  ownerUserId: string | null
  accountLabel: string | null
  lastEventAt: string | null
  lastEventType: string | null
  lastIsUnblocked: boolean | null
}

function blocked(reason: string): SendPermission {
  return {
    allowed: false,
    reason,
    contactStatus: "UNKNOWN",
    accountStatus: "UNKNOWN",
    ownerUserId: null,
    accountLabel: null,
    lastEventAt: null,
    lastEventType: null,
    lastIsUnblocked: null,
  }
}

function mapPermission(row: Record<string, unknown>): SendPermission {
  const status = String(row.contact_status ?? "UNKNOWN")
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
  }
}

async function getLineAccount(supabase: any, externalAccountId: string): Promise<LineSendAccount | null> {
  const { data, error } = await supabase
    .from("connect_external_accounts")
    .select("external_account_id, label, owner_user_id, config")
    .eq("provider", "line")
    .eq("external_account_id", externalAccountId)
    .maybeSingle()

  if (error || !data) return null
  const config = (data.config ?? {}) as Record<string, unknown>
  return {
    externalAccountId: String(data.external_account_id),
    label: (data.label as string) ?? null,
    ownerUserId:
      (data.owner_user_id as string) ??
      (typeof config.connection_owner_user_id === "string"
        ? config.connection_owner_user_id
        : null),
  }
}

export async function resolveLineAccountForSend(
  supabase: any,
  input: { externalAccountId?: string | null; contactUserId?: string | null },
): Promise<LineSendAccount | null> {
  if (input.externalAccountId) return getLineAccount(supabase, input.externalAccountId)

  if (input.contactUserId) {
    const { data } = await supabase
      .from("line_events")
      .select("channel_destination, extracted")
      .eq("line_user_id", input.contactUserId)
      .order("event_timestamp", { ascending: false })
      .limit(20)

    const destination = (data ?? [])
      .map((row: any) =>
        row.channel_destination ??
        (row.extracted?.channel_destination as string | undefined) ??
        null
      )
      .find((value: unknown) => typeof value === "string" && value.length > 0)

    if (destination) return getLineAccount(supabase, destination)
  }

  const { data } = await supabase
    .from("connect_external_accounts")
    .select("external_account_id")
    .eq("provider", "line")
    .limit(2)

  if (!data || data.length !== 1) return null
  return getLineAccount(supabase, String(data[0].external_account_id))
}

export async function getChannelSendPermission(
  supabase: any,
  input: { provider?: string; externalAccountId: string; contactUserId?: string | null },
): Promise<SendPermission> {
  const { data, error } = await supabase.rpc("channel_send_permission", {
    p_provider: input.provider ?? "line",
    p_external_account_id: input.externalAccountId,
    p_contact_user_id: input.contactUserId ?? null,
  })

  if (error || !data || typeof data !== "object") {
    return blocked("SEND_GATE_UNAVAILABLE")
  }
  return mapPermission(data as Record<string, unknown>)
}

export async function getLineSendPermission(
  supabase: any,
  input: { externalAccountId?: string | null; contactUserId?: string | null },
): Promise<{ account: LineSendAccount | null; permission: SendPermission }> {
  const account = await resolveLineAccountForSend(supabase, input)
  if (!account) return { account: null, permission: blocked("OA_NOT_CONNECTED") }

  const permission = await getChannelSendPermission(supabase, {
    provider: "line",
    externalAccountId: account.externalAccountId,
    contactUserId: input.contactUserId ?? null,
  })
  return { account, permission }
}

/**
 * Record one evidenced lifecycle event. Called only from the follow/unfollow
 * handlers, after the raw event is already saved. Returns applied=false with
 * a reason when the OA/owner is not evidenced or the event is stale.
 */
export async function applyContactState(
  supabase: any,
  input: {
    provider?: string
    externalAccountId: string | null
    contactUserId: string | null
    eventType: "follow" | "unfollow"
    isUnblocked: boolean
    eventAt: string
    lineEventId?: string | null
  },
): Promise<Record<string, unknown>> {
  if (!input.externalAccountId || !input.contactUserId) {
    return { applied: false, reason: "OA_OR_CONTACT_NOT_EVIDENCED" }
  }

  const { data, error } = await supabase.rpc("channel_contact_state_apply", {
    p_provider: input.provider ?? "line",
    p_external_account_id: input.externalAccountId,
    p_contact_user_id: input.contactUserId,
    p_event_type: input.eventType,
    p_is_unblocked: input.isUnblocked,
    p_event_at: input.eventAt,
    p_event_id: input.lineEventId ?? null,
  })

  if (error || !data) return { applied: false, reason: "STATE_WRITE_FAILED" }
  return data as Record<string, unknown>
}

export function contactStatusLabel(status: ContactStatus): string {
  switch (status) {
    case "ADDED":
      return "เพิ่มเพื่อน"
    case "BLOCKED":
      return "บล็อก"
    case "UNBLOCKED":
      return "ปลดบล็อก"
    default:
      return "ยังไม่ทราบสถานะ"
  }
}
