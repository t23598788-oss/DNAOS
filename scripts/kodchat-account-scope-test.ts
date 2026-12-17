/**
 * Kob Chat account-scope checks (no network, no database writes).
 *
 * Proves the ownership contract used by the settings and inbound routes:
 *   1. reads always carry owner_user_id = the signed-in user
 *   2. a credential_ref only resolves to `connectors:<slug>:secret`
 *   3. the canonical accessor result is parsed fail-closed
 *   4. an account row linked to another account is detected before adoption
 */
import {
  connectorLinkedToAnotherAccount,
  connectorSlugFromCredentialRef,
  getOwnedKodchatAccount,
  kodchatCredentialRef,
  listOwnedKodchatAccounts,
  resolveKodchatCredential,
} from "../engines/connect/kodchatAccounts";

let failures = 0;
function check(name: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log(`PASS ${name}`);
    return;
  }
  failures++;
  console.error(`FAIL ${name}`, detail ?? "");
}

function assertEqual<T>(name: string, actual: T, expected: T) {
  check(name, JSON.stringify(actual) === JSON.stringify(expected), { actual, expected });
}

// ── 1. credential_ref shape ──────────────────────────────────────────────────
assertEqual("ref: builds connectors:<slug>:secret", kodchatCredentialRef("kob-chat-ab12cd"), "connectors:kob-chat-ab12cd:secret");
assertEqual("ref: parses slug", connectorSlugFromCredentialRef("connectors:kob-chat-ab12cd:secret"), "kob-chat-ab12cd");
assertEqual("ref: rejects other tables", connectorSlugFromCredentialRef("line_channels:channel_id:channel_access_token"), null);
assertEqual("ref: rejects other columns", connectorSlugFromCredentialRef("connectors:kob-chat-ab12cd:api_key"), null);
assertEqual("ref: rejects malformed", connectorSlugFromCredentialRef("connectors::secret"), null);

// ── 2. owner-scoped read ─────────────────────────────────────────────────────
type Filter = { column: string; value: unknown };

function accountClient(rows: unknown[], captured: { filters: Filter[] }) {
  const builder = {
    select: () => builder,
    eq: (column: string, value: unknown) => {
      captured.filters.push({ column, value });
      return builder;
    },
    neq: (column: string, value: unknown) => {
      captured.filters.push({ column, value: { not: value } });
      return builder;
    },
    order: () => Promise.resolve({ data: rows, error: null }),
    maybeSingle: () => Promise.resolve({ data: rows[0] ?? null, error: null }),
    limit: () => Promise.resolve({ data: rows, error: null }),
  };
  return { from: () => builder } as never;
}

async function main() {
const ownerId = "11111111-1111-4111-8111-111111111111";
const filters: Filter[] = [];
const rows = [{
  provider: "kodchat",
  external_account_id: "kob-chat-ab12cd",
  label: "Kob Chat",
  config: { base_url: "https://kobchat.com/api/bot/v1" },
  credential_ref: "connectors:kob-chat-ab12cd:secret",
  owner_user_id: ownerId,
}];

const accounts = await listOwnedKodchatAccounts(accountClient(rows, { filters }), ownerId);
check("read: filters provider=kodchat", filters.some((f) => f.column === "provider" && f.value === "kodchat"));
check("read: filters owner_user_id", filters.some((f) => f.column === "owner_user_id" && f.value === ownerId));
assertEqual("read: maps account id", accounts[0]?.externalAccountId, "kob-chat-ab12cd");
assertEqual("read: maps connector slug", accounts[0]?.connectorSlug, "kob-chat-ab12cd");

const emptyFilters: Filter[] = [];
const none = await getOwnedKodchatAccount(accountClient([], { filters: emptyFilters }), ownerId);
assertEqual("read: no owner row -> null", none, null);
check("read: still scoped by owner when empty", emptyFilters.some((f) => f.column === "owner_user_id" && f.value === ownerId));

// ── 3. another account already using this connector ─────────────────────────
const linkFilters: Filter[] = [];
const linked = await connectorLinkedToAnotherAccount(
  accountClient([{ external_account_id: "someone-else" }], { filters: linkFilters }),
  kodchatCredentialRef("kob-chat-ab12cd"),
  "kob-chat-ab12cd",
);
check("link: detects connector used by another account", linked === true);
check("link: excludes the current account id", linkFilters.some((f) => f.column === "external_account_id" && typeof f.value === "object"));

// ── 4. canonical credential accessor (fail closed) ──────────────────────────
function rpcClient(result: { data: unknown; error: unknown }) {
  return { rpc: async () => result } as never;
}

const resolved = await resolveKodchatCredential(rpcClient({
  data: {
    credential_resolved: true,
    credential: { secret: { api_key: "real-key", webhook_secret: "0123456789abcdef" } },
  },
  error: null,
}), "kob-chat-ab12cd");
assertEqual("credential: resolves through accessor", resolved, { apiKey: "real-key", webhookSecret: "0123456789abcdef" });

const unresolved = await resolveKodchatCredential(rpcClient({
  data: { credential_resolved: false, credential: null },
  error: null,
}), "kob-chat-ab12cd");
assertEqual("credential: dangling ref -> null", unresolved, null);

const partial = await resolveKodchatCredential(rpcClient({
  data: { credential_resolved: true, credential: { secret: { api_key: "only-key" } } },
  error: null,
}), "kob-chat-ab12cd");
assertEqual("credential: missing webhook secret -> null", partial, null);

if (failures > 0) {
  console.error(`\nKob Chat account-scope checks FAILED (${failures})`);
  process.exit(1);
}
console.log("\nKob Chat account-scope checks passed: owner filter, credential_ref parsing, canonical accessor, cross-account link guard.");
}

void main();
