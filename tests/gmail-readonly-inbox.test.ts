import { describe, expect, it, vi } from "vitest";
import { hasOnlyGmailReadScope, GMAIL_READ_SCOPE, resolveGmailOAuthApp, alignPendingGmailOAuthClient } from "@/engines/connect/gmailAccountOAuth";
import { readOwnerGmailThreads } from "@/app/api/workspace/messages/gmailInboxAdapter";
import { getAccountOwningConnector, listOwnedPlatformAccounts } from "@/engines/connect/platformAccounts";
import { updateConnector } from "@/gateway/connectors";
import { requireConnector, listConnectorsByAuthType } from "@/core/connector-loader";

vi.mock("@/engines/connect/platformAccounts", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/engines/connect/platformAccounts")>()),
  listOwnedPlatformAccounts: vi.fn(), getAccountOwningConnector: vi.fn(),
}));
vi.mock("@/core/connector-loader", () => ({
  listConnectorsByAuthType: vi.fn(),
  requireConnector: vi.fn(),
  ConnectorRejectedError: Error,
}));
vi.mock("@/gateway/connectors", () => ({
  createConnector: vi.fn(), deleteConnector: vi.fn(), getConnectorById: vi.fn(), updateConnector: vi.fn(),
}));

const email = "person@example.test";
const account = {
  provider: "gmail", externalAccountId: email, label: null, connectorSlug: "gmail-account", ownerUserId: "owner",
  config: { identity_source: "users/me/profile", identity_email: email, identity_verified_at: "2026-12-14T00:00:00Z" },
};

describe("Gmail read-only account Inbox", () => {
  it("rejects expanded scopes", () => {
    expect(hasOnlyGmailReadScope(GMAIL_READ_SCOPE)).toBe(true);
    expect(hasOnlyGmailReadScope(GMAIL_READ_SCOPE + " https://www.googleapis.com/auth/gmail.modify")).toBe(false);
  });

  it("does not call Gmail for unverified or cross-account ownership", async () => {
    const fetchFn = vi.fn();
    vi.mocked(listOwnedPlatformAccounts).mockResolvedValue([account]);
    vi.mocked(getAccountOwningConnector).mockResolvedValue({ ...account, ownerUserId: "another" });
    expect(await readOwnerGmailThreads({} as never, "owner", { fetchFn })).toEqual([]);
    vi.mocked(listOwnedPlatformAccounts).mockResolvedValue([{ ...account, config: {} }]);
    expect(await readOwnerGmailThreads({} as never, "owner", { fetchFn })).toEqual([]);
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("reads only the enabled, verified mailbox and returns a non-sendable message", async () => {
    vi.mocked(listOwnedPlatformAccounts).mockResolvedValue([account]);
    vi.mocked(getAccountOwningConnector).mockResolvedValue(account);
    vi.mocked(requireConnector).mockResolvedValue({
      id: "connector", auth_type: "oauth",
      config: { provider: "gmail", owner_user_id: "owner", app_connector_id: "app", scope: GMAIL_READ_SCOPE, granted_scope: GMAIL_READ_SCOPE },
      secret: { access_token: "test-only", expires_at: new Date(Date.now() + 3600000).toISOString() },
    } as never);
    const fetchFn = vi.fn().mockResolvedValueOnce(Response.json({ messages: [{ id: "message" }] }))
      .mockResolvedValueOnce(Response.json({
        id: "message", internalDate: String(Date.now()), snippet: "hello",
        payload: { headers: [{ name: "From", value: "sender@example.test" }, { name: "Subject", value: "Hello" }] },
      }));
    const threads = await readOwnerGmailThreads({} as never, "owner", { fetchFn });
    expect(threads).toHaveLength(1);
    expect(threads[0]).toMatchObject({ channel: "email", canSend: false, readOnly: true, subject: "Hello" });
    expect(fetchFn.mock.calls.every(([url, init]) => new URL(url).hostname === "gmail.googleapis.com" && !init.method)).toBe(true);
  });
});


describe("Gmail Web OAuth isolation", () => {
  const client = "158296145066-m64frtjv1eu0kjckk5f1fp3jah1tg66a.apps.googleusercontent.com";
  const google = {
    authorize_url: "https://accounts.google.com/o/oauth2/v2/auth",
    token_url: "https://oauth2.googleapis.com/token",
    redirect_uri: "https://dnaos.dev/api/connectors/oauth/callback/gmail-285298",
  };
  const desktop = { id: "desktop", slug: "gmail-285298",
    config: { ...google, client_id: "desktop-client", provider: "gmail" },
    secret: { client_secret: "platform-secret" } };
  const db = { from: () => ({ select: () => ({ eq: () => ({ not: async () => ({ data: [], error: null }) }) }) }) };

  it("does not reuse platform credentials and requires the dedicated Worker secret", async () => {
    vi.mocked(listConnectorsByAuthType).mockResolvedValue([desktop] as never);
    vi.stubEnv("GMAIL_WORKSPACE_WEB_CLIENT_SECRET", "");
    expect(await resolveGmailOAuthApp(db as never)).toBeNull();
    vi.stubEnv("GMAIL_WORKSPACE_WEB_CLIENT_SECRET", "test-worker-secret");
    expect(await resolveGmailOAuthApp(db as never)).toMatchObject({
      id: "desktop", config: { client_id: client }, secret: { client_secret: "test-worker-secret" },
    });
    vi.unstubAllEnvs();
  });

  it("updates only a pending account and never replaces a granted token", async () => {
    vi.stubEnv("GMAIL_WORKSPACE_WEB_CLIENT_SECRET", "test-worker-secret");
    const pending = { id: "pending-record", slug: "gmail-account",
      config: { ...google, provider: "gmail", owner_user_id: "owner", scope: GMAIL_READ_SCOPE,
        client_id: "desktop-client", app_connector_id: "desktop" }, secret: {} };
    vi.mocked(listConnectorsByAuthType).mockResolvedValue([desktop, pending] as never);
    vi.mocked(getAccountOwningConnector).mockResolvedValue({ ...account, externalAccountId: "pending:owner", config: {} });
    expect(await alignPendingGmailOAuthClient(db as never, "owner", pending.slug)).toBe(true);
    expect(updateConnector).toHaveBeenLastCalledWith(pending.id, { config: {
      app_connector_id: "desktop", client_id: client, redirect_uri: google.redirect_uri,
    } });
    vi.mocked(updateConnector).mockClear();
    vi.mocked(listConnectorsByAuthType).mockResolvedValue([
      desktop, { ...pending, secret: { access_token: "granted" } },
    ] as never);
    expect(await alignPendingGmailOAuthClient(db as never, "owner", pending.slug)).toBe(false);
    expect(updateConnector).not.toHaveBeenCalled();
    vi.unstubAllEnvs();
  });
});
