/**
 * Account-scoped platform connections (Connect).
 *
 * ONE owner model for every account-scoped messaging platform (LINE's canonical
 * model, applied unchanged): a row in public.connect_external_accounts carries
 * owner_user_id and a credential_ref; the credential itself stays in the
 * EXISTING authority named by that ref (`connectors:<slug>:secret`), read only
 * through public.connect_external_account_credentials(...).
 *
 * This module contains no provider branch: callers pass the provider id.
 */
import type { SupabaseClient } from "@supabase/supabase-js";

export interface PlatformAccount {
  provider: string;
  externalAccountId: string;
  label: string | null;
  config: Record<string, unknown>;
  connectorSlug: string | null;
  ownerUserId: string | null;
}

interface AccountRow {
  provider: string;
  external_account_id: string;
  label: string | null;
  config: Record<string, unknown> | null;
  credential_ref: string | null;
  owner_user_id: string | null;
}

const ACCOUNT_COLUMNS =
  "provider, external_account_id, label, config, credential_ref, owner_user_id";

export function connectorSlugFromCredentialRef(ref: string | null | undefined): string | null {
  const parts = (ref ?? "").split(":");
  if (parts.length !== 3) return null;
  const [table, slug, column] = parts;
  if (table !== "connectors" || column !== "secret" || !slug) return null;
  return slug;
}

export function platformCredentialRef(slug: string): string {
  return `connectors:${slug}:secret`;
}

function toAccount(row: AccountRow): PlatformAccount {
  return {
    provider: row.provider,
    externalAccountId: row.external_account_id,
    label: row.label,
    config: (row.config as Record<string, unknown>) ?? {},
    connectorSlug: connectorSlugFromCredentialRef(row.credential_ref),
    ownerUserId: row.owner_user_id,
  };
}

export function verifiedGmailIdentity(account: PlatformAccount | null) {
  if (account?.provider !== "gmail" || account.config.identity_source !== "users/me/profile") return null;
  const email = account.config.identity_email;
  const verifiedAt = account.config.identity_verified_at;
  if (typeof email !== "string" || email !== account.externalAccountId ||
      typeof verifiedAt !== "string" || !Number.isFinite(Date.parse(verifiedAt))) return null;
  return { email, verifiedAt };
}

export async function listOwnedPlatformAccounts(
  db: SupabaseClient,
  ownerUserId: string,
  provider: string,
): Promise<PlatformAccount[]> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select(ACCOUNT_COLUMNS)
    .eq("provider", provider)
    .eq("owner_user_id", ownerUserId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(`platform-accounts: ${error.message}`);
  return ((data ?? []) as AccountRow[]).map(toAccount);
}

export async function getOwnedPlatformAccount(
  db: SupabaseClient,
  ownerUserId: string,
  provider: string,
): Promise<PlatformAccount | null> {
  const accounts = await listOwnedPlatformAccounts(db, ownerUserId, provider);
  return accounts[0] ?? null;
}

export async function getPlatformAccountByExternalId(
  db: SupabaseClient,
  provider: string,
  externalAccountId: string,
): Promise<PlatformAccount | null> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select(ACCOUNT_COLUMNS)
    .eq("provider", provider)
    .eq("external_account_id", externalAccountId)
    .maybeSingle();
  if (error || !data) return null;
  return toAccount(data as AccountRow);
}

export async function getPlatformAccountForConnector(
  db: SupabaseClient,
  provider: string,
  connectorSlug: string,
): Promise<PlatformAccount | null> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select(ACCOUNT_COLUMNS)
    .eq("provider", provider)
    .eq("credential_ref", platformCredentialRef(connectorSlug))
    .maybeSingle();
  if (error || !data) return null;
  return toAccount(data as AccountRow);
}

/**
 * เจ้าของ connector รายบุคคล = เจ้าของแถว Connect ที่ชี้มาที่ connector นี้เท่านั้น
 * (credential_ref = connectors:<slug>:secret). ใช้โดย OAuth route เพื่ออนุญาต
 * เฉพาะบัญชีที่ถือ connector อยู่ — ไม่ใช่ ADMIN_TIER เพียงอย่างเดียว และไม่เปิด
 * ให้ใครก็ได้ที่รู้ slug (ตัวตรวจเดียวกันนี้เขียนไว้ที่เดียว).
 */
export async function getAccountOwningConnector(
  db: SupabaseClient,
  connectorSlug: string,
): Promise<PlatformAccount | null> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select(ACCOUNT_COLUMNS)
    .eq("credential_ref", platformCredentialRef(connectorSlug))
    .maybeSingle();
  if (error || !data) return null;
  return toAccount(data as AccountRow);
}

export async function canManageOAuthConnector(
  db: SupabaseClient,
  connector: { slug: string; config: Record<string, unknown> | null },
  userId: string,
  canManagePlatform: boolean,
): Promise<boolean> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select("owner_user_id")
    .eq("credential_ref", platformCredentialRef(connector.slug))
    .maybeSingle();

  if (error) return false;
  const configuredOwner = connector.config?.owner_user_id;
  const accountScoped = Boolean(data?.owner_user_id || configuredOwner || connector.config?.app_connector_id);
  if (accountScoped) {
    return data?.owner_user_id === userId && (!configuredOwner || configuredOwner === userId);
  }
  return canManagePlatform;
}

export async function connectorLinkedToAnotherAccount(
  db: SupabaseClient,
  credentialRef: string,
  externalAccountId: string,
): Promise<boolean> {
  const { data, error } = await db
    .from("connect_external_accounts")
    .select("external_account_id")
    .eq("credential_ref", credentialRef)
    .neq("external_account_id", externalAccountId)
    .limit(1);
  if (error) throw new Error(`platform-accounts: ${error.message}`);
  return (data ?? []).length > 0;
}

export interface PlatformCredentialRecord {
  /** Raw credential object as stored under the ref (never sent to a browser). */
  record: Record<string, string>;
  resolved: boolean;
}

export async function resolvePlatformCredential(
  db: SupabaseClient,
  provider: string,
  externalAccountId: string,
  refColumn = "secret",
): Promise<PlatformCredentialRecord | null> {
  const { data, error } = await db.rpc("connect_external_account_credentials", {
    p_provider: provider,
    p_external_account_id: externalAccountId,
  });
  if (error || !data) return null;
  const row = data as {
    credential_resolved?: boolean;
    credential?: Record<string, unknown> | null;
  };
  if (row.credential_resolved !== true || !row.credential) return null;
  const inner = row.credential[refColumn];
  const record = inner && typeof inner === "object" && !Array.isArray(inner)
    ? (inner as Record<string, string>)
    : null;
  if (!record) return null;
  return { record, resolved: true };
}
