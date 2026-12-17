import { createConnector, deleteConnector, updateConnector } from "@/gateway/connectors";
import { listConnectorsByAuthType } from "@/core/connector-loader";
import { getAccountOwningConnector, platformCredentialRef, verifiedGmailIdentity } from "./platformAccounts";
import type { supabaseServiceRole } from "@/services/supabase/queries";

export const GMAIL_READ_SCOPE = "https://www.googleapis.com/auth/gmail.readonly";
export const GMAIL_PROFILE_URL = "https://www.googleapis.com/gmail/v1/users/me/profile";
const AUTHORIZE_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const GMAIL_WORKSPACE_WEB_CLIENT_ID = "158296145066-m64frtjv1eu0kjckk5f1fp3jah1tg66a.apps.googleusercontent.com";
export function workspaceGmailClientSecret(clientId: unknown): string {
  return clientId === GMAIL_WORKSPACE_WEB_CLIENT_ID
    ? process.env.GMAIL_WORKSPACE_WEB_CLIENT_SECRET ?? ""
    : "";
}
const GMAIL_WEB_CALLBACK = "https://dnaos.dev/api/connectors/oauth/callback/gmail-285298";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
type Database = NonNullable<ReturnType<typeof supabaseServiceRole>>;

export function hasOnlyGmailReadScope(scope: unknown): boolean {
  return typeof scope === "string" && scope.trim() === GMAIL_READ_SCOPE;
}

export async function resolveGmailOAuthApp(db: Database) {
  const clientSecret = workspaceGmailClientSecret(GMAIL_WORKSPACE_WEB_CLIENT_ID);
  if (!clientSecret) return null;
  const reference = (await listConnectorsByAuthType(db, "oauth")).find(({ slug }) => slug === "gmail-285298");
  if (!reference || reference.config?.owner_user_id || reference.config?.app_connector_id ||
      reference.config?.redirect_uri !== GMAIL_WEB_CALLBACK) return null;
  const { data, error } = await db.from("connect_external_accounts")
    .select("owner_user_id").eq("credential_ref", platformCredentialRef(reference.slug)).not("owner_user_id", "is", null);
  if (error || data?.length) return null;
  // Only this account-specific path can read the Worker secret. The central
  // Gmail record is an existing callback reference and is never modified here.
  return {
    id: reference.id,
    config: { client_id: GMAIL_WORKSPACE_WEB_CLIENT_ID, redirect_uri: GMAIL_WEB_CALLBACK,
      authorize_url: AUTHORIZE_URL, token_url: TOKEN_URL },
    secret: { client_secret: clientSecret },
  };
}

export async function registerGmailAccount(db: Database, ownerId: string) {
  const app = await resolveGmailOAuthApp(db);
  if (!app) return false;
  const created = await createConnector({
    name: "Gmail account",
    auth_type: "oauth",
    provider: "gmail",
    config: {
      app_connector_id: app.id,
      owner_user_id: ownerId,
      authorize_url: AUTHORIZE_URL,
      token_url: TOKEN_URL,
      client_id: app.config.client_id,
      scope: GMAIL_READ_SCOPE,
      identity_url: GMAIL_PROFILE_URL,
    },
    secret: {},
  });
  try {
    // The existing gateway generates the initial callback URL. Use the already
    // registered app callback before publishing this connector's ownership row.
    await updateConnector(created.id, { config: { redirect_uri: app.config.redirect_uri } });
    const { error } = await db.from("connect_external_accounts").insert({
      provider: "gmail",
      external_account_id: `pending:${ownerId}`,
      owner_user_id: ownerId,
      credential_ref: platformCredentialRef(created.slug),
      label: "Gmail",
      config: { app_connector_id: app.id },
    });
    if (!error) return true;
  } catch {
    // An unfinished registration is not available to authorize.
  }
  await deleteConnector(created.id);
  return false;
}

export async function gmailMailboxOwner(db: Database, slug: string, ownerId: string) {
  const account = await getAccountOwningConnector(db, slug);
  return account?.provider === "gmail" && account.ownerUserId === ownerId ? account : null;
}


export async function alignPendingGmailOAuthClient(db: Database, ownerId: string, slug: string) {
  const account = await gmailMailboxOwner(db, slug, ownerId);
  if (!account || verifiedGmailIdentity(account) || account.externalAccountId !== `pending:${ownerId}`) {
    return true;
  }
  const app = await resolveGmailOAuthApp(db);
  if (!app) return false;
  const connector = (await listConnectorsByAuthType(db, "oauth")).find(candidate => candidate.slug === slug);
  if (!connector || connector.config?.provider !== "gmail" || connector.config.owner_user_id !== ownerId ||
      !hasOnlyGmailReadScope(connector.config.scope) || connector.secret?.access_token ||
      connector.secret?.refresh_token) return false;
  if (connector.config.app_connector_id !== app.id || connector.config.client_id !== app.config.client_id) {
    await updateConnector(connector.id, { config: {
      app_connector_id: app.id,
      client_id: app.config.client_id,
      redirect_uri: app.config.redirect_uri,
    } });
  }
  return true;
}
