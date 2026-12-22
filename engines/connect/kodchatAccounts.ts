/**
 * Kob Chat — account-scoped connections.
 *
 * Thin provider wrapper over the shared owner model in
 * engines/connect/platformAccounts.ts (connect_external_accounts.owner_user_id +
 * the canonical credential accessor). No provider branch lives here beyond the
 * provider id itself.
 */
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  connectorLinkedToAnotherAccount as connectorLinkedToAnotherPlatformAccount,
  connectorSlugFromCredentialRef as slugFromRef,
  getOwnedPlatformAccount,
  getPlatformAccountByExternalId,
  getPlatformAccountForConnector,
  listOwnedPlatformAccounts,
  platformCredentialRef,
  resolvePlatformCredential,
  type PlatformAccount,
} from "./platformAccounts";

export const KODCHAT_PROVIDER = "kodchat";

export type KodchatAccount = PlatformAccount;

export function connectorSlugFromCredentialRef(ref: string | null | undefined): string | null {
  return slugFromRef(ref);
}

export function kodchatCredentialRef(slug: string): string {
  return platformCredentialRef(slug);
}

export function listOwnedKodchatAccounts(
  db: SupabaseClient,
  ownerUserId: string,
): Promise<KodchatAccount[]> {
  return listOwnedPlatformAccounts(db, ownerUserId, KODCHAT_PROVIDER);
}

export function getOwnedKodchatAccount(
  db: SupabaseClient,
  ownerUserId: string,
): Promise<KodchatAccount | null> {
  return getOwnedPlatformAccount(db, ownerUserId, KODCHAT_PROVIDER);
}

export function getKodchatAccountByExternalId(
  db: SupabaseClient,
  externalAccountId: string,
): Promise<KodchatAccount | null> {
  return getPlatformAccountByExternalId(db, KODCHAT_PROVIDER, externalAccountId);
}

export function getKodchatAccountForConnector(
  db: SupabaseClient,
  connectorSlug: string,
): Promise<KodchatAccount | null> {
  return getPlatformAccountForConnector(db, KODCHAT_PROVIDER, connectorSlug);
}

export function connectorLinkedToAnotherAccount(
  db: SupabaseClient,
  credentialRef: string,
  externalAccountId: string,
): Promise<boolean> {
  return connectorLinkedToAnotherPlatformAccount(db, credentialRef, externalAccountId);
}

export interface KodchatCredential {
  apiKey: string;
  webhookSecret: string;
}

export async function resolveKodchatCredential(
  db: SupabaseClient,
  externalAccountId: string,
): Promise<KodchatCredential | null> {
  const resolved = await resolvePlatformCredential(db, KODCHAT_PROVIDER, externalAccountId);
  if (!resolved) return null;
  const apiKey = typeof resolved.record.api_key === "string" ? resolved.record.api_key : "";
  const webhookSecret = typeof resolved.record.webhook_secret === "string" ? resolved.record.webhook_secret : "";
  if (!apiKey || !webhookSecret) return null;
  return { apiKey, webhookSecret };
}
