// Connect identity — Deno-side reader of the canonical model (capability C, 2026-09-23).
//
// Same contract as the Next-side resolver (engines/connect/identity.ts): the
// resolution itself lives in SQL (public.connect_identity_current), so both
// runtimes answer from ONE definition instead of duplicating logic. The Edge
// functions keep their own service-role client, so this is a direct read of the
// canonical read model — no provider-shaped table, no provider name in the API.
//
// Provider is a PARAMETER. LINE is simply the provider id this edge serves.
export interface ExternalIdentity {
  provider: string;
  externalSubjectId: string;
  companyId: string | null;
  companyName: string | null;
  companyTaxId: string | null;
  companyPhone: string | null;
  displayName: string | null;
  role: string | null;
  trustLevel: string | null;
}

// deno-lint-ignore no-explicit-any
type SupabaseLike = { from: (table: string) => any };

const COLUMNS =
  "provider, external_subject_id, company_id, company_name, company_tax_id, company_phone, display_name, role, trust_level";

// deno-lint-ignore no-explicit-any
function map(row: any): ExternalIdentity {
  return {
    provider: row.provider,
    externalSubjectId: row.external_subject_id,
    companyId: row.company_id ?? null,
    companyName: row.company_name ?? null,
    companyTaxId: row.company_tax_id ?? null,
    companyPhone: row.company_phone ?? null,
    displayName: row.display_name ?? null,
    role: row.role ?? null,
    trustLevel: row.trust_level ?? null,
  };
}

/** Resolve one provider subject — null when the canonical model has no row. */
export interface LineEventProvenance {
  lineEventId: string
  lineUserId: string | null
  /** บัญชี LINE ปลายทางที่รับเหตุการณ์ (channel_destination จาก webhook payload ผ่าน store.ts) */
  channelDestination: string | null
  /** เจ้าของบัญชีจาก connect_external_accounts.owner_user_id / config.connection_owner_user_id
   * ที่ store.ts บันทึกลง extracted.owner_user_id แล้ว — อ่านซ้ำ ไม่เดา ไม่กำหนดใหม่ */
  ownerUserId: string | null
}

/** อ่าน provenance ของเหตุการณ์ LINE ที่บันทึกแล้ว — คืน null ทุกฟิลด์เมื่อไม่มีแถว/พิสูจน์ไม่ได้ */
export async function resolveLineEventProvenance(
  supabase: SupabaseLike,
  lineEventId: string | null | undefined,
): Promise<LineEventProvenance> {
  const empty: LineEventProvenance = { lineEventId: lineEventId ?? "", lineUserId: null, channelDestination: null, ownerUserId: null }
  if (!lineEventId) return empty
  const { data } = await supabase
    .from("line_events")
    .select("line_user_id, channel_destination, extracted")
    .eq("id", lineEventId)
    .maybeSingle()
  if (!data) return empty
  const extracted = (data.extracted ?? {}) as Record<string, unknown>
  const owner = extracted.owner_user_id
  return {
    lineEventId,
    lineUserId: (data.line_user_id as string | null) ?? null,
    channelDestination: (data.channel_destination as string | null) ?? (typeof extracted.channel_destination === "string" ? extracted.channel_destination : null),
    ownerUserId: typeof owner === "string" && owner ? owner : null,
  }
}

export async function resolveExternalIdentity(
  supabase: SupabaseLike,
  provider: string,
  externalSubjectId: string,
): Promise<ExternalIdentity | null> {
  const { data } = await supabase
    .from("connect_identity_current")
    .select(COLUMNS)
    .eq("provider", provider)
    .eq("external_subject_id", externalSubjectId)
    .maybeSingle();
  return data ? map(data) : null;
}

/** Just the canonical company id — the shape most engines need. */
export async function resolveCompanyForSubject(
  supabase: SupabaseLike,
  provider: string,
  externalSubjectId: string,
): Promise<{ companyId: string; companyName: string | null } | null> {
  const identity = await resolveExternalIdentity(supabase, provider, externalSubjectId);
  if (!identity?.companyId) return null;
  return { companyId: identity.companyId, companyName: identity.companyName };
}

/**
 * Subjects of one provider holding a canonical role — the provider-neutral form
 * of "who do we notify" (previously a LINE-shaped line_profiles query).
 */
export async function resolveSubjectsByRole(
  supabase: SupabaseLike,
  provider: string,
  role: string,
): Promise<string[]> {
  const { data } = await supabase
    .from("connect_identity_current")
    .select("external_subject_id")
    .eq("provider", provider)
    .eq("role", role)
    .limit(1);
  return (data ?? []).map((r: { external_subject_id: string }) => r.external_subject_id);
}

/** Every identity of one provider (relationship/contact listing screens). */
export async function listProviderIdentities(
  supabase: SupabaseLike,
  provider: string,
): Promise<ExternalIdentity[]> {
  const { data } = await supabase.from("connect_identity_current").select(COLUMNS).eq("provider", provider);
  return (data ?? []).map(map);
}

/** Provider subjects mapped to one canonical company (reverse lookup). */
export async function resolveSubjectsForCompany(
  supabase: SupabaseLike,
  provider: string,
  companyId: string,
): Promise<string[]> {
  const { data } = await supabase
    .from("connect_identity_current")
    .select("external_subject_id")
    .eq("provider", provider)
    .eq("company_id", companyId);
  return (data ?? []).map((r: { external_subject_id: string }) => r.external_subject_id);
}

/**
 * Provider account credential via the canonical accessor — the same SQL
 * function the Next runtime uses, so multi-account/channel config resolution is
 * decided once. Returns null (fail-closed) for an unknown account.
 */
export async function resolveAccountCredential(
  // deno-lint-ignore no-explicit-any
  supabase: { rpc: (fn: string, args: Record<string, unknown>) => any },
  provider: string,
  externalAccountId: string,
): Promise<{ config: Record<string, unknown>; credential: Record<string, string> | null; credentialResolved: boolean } | null> {
  const { data, error } = await supabase.rpc("connect_external_account_credentials", {
    p_provider: provider,
    p_external_account_id: externalAccountId,
  });
  if (error || !data) return null;
  // deno-lint-ignore no-explicit-any
  const row = data as any;
  return {
    config: (row.config ?? {}) as Record<string, unknown>,
    credential: (row.credential ?? null) as Record<string, string> | null,
    credentialResolved: row.credential_resolved === true,
  };
}
