import { describe, expect, it } from "vitest";
import {
  GMAIL_ACTIONS,
  GMAIL_API_BASE,
  GmailOperationError,
  buildRawMessage,
  decodeBase64Input,
  encodeRawMessage,
  executeGmailOperation,
  gmailActionScopeIds,
  gmailCatalogMatchesAllowlist,
  gmailCatalogScopeMapMatches,
  assertGmailScope,
  validateAttachments,
  type ResolvedGmailAccount,
} from "@/app/api/workspace/gmail/gmailAccount";
import {
  GMAIL_CAPABILITY_GROUPS,
  GMAIL_REQUESTED_SCOPES,
  gmailCatalogActions,
  gmailFullyGranted,
  gmailScopeGranted,
  grantedGmailScopeUrls,
  parseGmailScopeString,
} from "@/app/workspace/plugins/gmailSpecs";

const MODIFY = "https://www.googleapis.com/auth/gmail.modify";
const LABELS = "https://www.googleapis.com/auth/gmail.labels";
const READONLY = "https://www.googleapis.com/auth/gmail.readonly";

function resolved(): ResolvedGmailAccount {
  return {
    connectorId: "c1", slug: "gmail-owner", config: {}, secret: {},
    accountConfig: {}, externalAccountId: "owner@example.com",
  };
}

type Call = { url: string; method: string; body: unknown; auth: string };
function recordingFetch(responses: Array<{ status?: number; json?: unknown }> = [{}]) {
  const calls: Call[] = [];
  let i = 0;
  const fn = (async (url: string, init: { method?: string; body?: unknown; headers?: Record<string, string> }) => {
    calls.push({ url: String(url), method: init?.method ?? "GET", body: init?.body ? JSON.parse(String(init.body)) : undefined, auth: init?.headers?.Authorization ?? "" });
    const r = responses[Math.min(i++, responses.length - 1)] ?? {};
    const status = r.status ?? 200;
    return {
      ok: status >= 200 && status < 300,
      status,
      json: async () => r.json ?? { ok: true },
      text: async () => "",
    };
  }) as unknown as typeof fetch;
  return { fn, calls };
}

describe("Gmail scope gate (grant vs operation, legacy fallback)", () => {
  it("grants write actions only with modify/labels as required", () => {
    expect(gmailScopeGranted({ granted_scope: `${MODIFY} ${LABELS}` }, "modify")).toBe(true);
    expect(gmailScopeGranted({ granted_scope: MODIFY }, "labels")).toBe(false);
    expect(gmailScopeGranted({ granted_scope: `${MODIFY} ${LABELS}` }, "send")).toBe(true);
    expect(gmailScopeGranted({ granted_scope: READONLY }, "modify")).toBe(false);
    expect(gmailScopeGranted({ granted_scope: READONLY }, "readonly")).toBe(true);
  });

  it("fail-closed: present-but-empty granted_scope overrides legacy scope", () => {
    expect(grantedGmailScopeUrls({ granted_scope: "", scope: READONLY })).toEqual([]);
    expect(gmailFullyGranted({ granted_scope: "", scope: READONLY })).toBe(false);
    expect(() => assertGmailScope({ granted_scope: "", scope: READONLY }, "getMessage")).toThrowError(
      expect.objectContaining({ code: "SCOPE_NOT_GRANTED", status: 403 }),
    );
  });

  it("legacy fallback only when granted_scope key is absent entirely", () => {
    expect(grantedGmailScopeUrls({ scope: READONLY })).toEqual([READONLY]);
    expect(gmailScopeGranted({ scope: READONLY }, "readonly")).toBe(true);
    expect(gmailScopeGranted({ scope: READONLY }, "send")).toBe(false);
    expect(() => assertGmailScope({ scope: READONLY }, "sendMessage")).toThrowError(
      expect.objectContaining({ code: "SCOPE_NOT_GRANTED" }),
    );
  });

  it("normalizes www-less and bare scope forms to the same grant", () => {
    expect(parseGmailScopeString("https://googleapis.com/auth/gmail.modify")).toEqual([MODIFY]);
    expect(parseGmailScopeString("gmail.modify gmail.labels")).toEqual([MODIFY, LABELS]);
    expect(gmailScopeGranted({ granted_scope: "https://googleapis.com/auth/gmail.modify" }, "send")).toBe(true);
  });

  it("requested scopes are exactly modify+labels (no full-mail permanent delete)", () => {
    expect(parseGmailScopeString(GMAIL_REQUESTED_SCOPES)).toEqual([MODIFY, LABELS]);
    expect(GMAIL_REQUESTED_SCOPES).not.toContain("mail.google.com");
    expect(gmailFullyGranted({ granted_scope: `${MODIFY} ${LABELS}` })).toBe(true);
  });
});

describe("catalog === allowlist === scope map (single source)", () => {
  it("9 capability groups present", () => {
    expect(GMAIL_CAPABILITY_GROUPS.map((g) => g.id)).toEqual([
      "receiveRead", "composeSend", "replyForward", "drafts", "attachments",
      "search", "labelsStatus", "watchHistory", "trashManage",
    ]);
  });
  it("catalog actions exactly equal the 26-action allowlist", () => {
    expect(gmailCatalogMatchesAllowlist()).toBe(true);
    expect(gmailCatalogActions()).toHaveLength(26);
    expect([...GMAIL_ACTIONS].sort()).toEqual(gmailCatalogActions().map((a) => a.action).sort());
  });
  it("scope map matches in both directions and requested scopes cover every remaining action", () => {
    expect(gmailCatalogScopeMapMatches()).toBe(true);
    const requested = [MODIFY, LABELS];
    for (const action of GMAIL_ACTIONS) {
      const ids = gmailActionScopeIds(action);
      expect(ids, action).toBeTruthy();
      // every allowlisted action must be reachable with modify+labels grant
      const reachable = ids!.some((id) => gmailScopeGranted({ granted_scope: `${MODIFY} ${LABELS}` }, id));
      expect(reachable, action).toBe(true);
    }
  });
  it("permanent delete is not allowlisted", () => {
    for (const bad of ["deleteMessage", "permanentDelete", "batchDelete", "deleteThread"]) {
      expect((GMAIL_ACTIONS as string[]).includes(bad)).toBe(false);
      expect(gmailActionScopeIds(bad)).toBeNull();
    }
  });
});

describe("buildRawMessage (CRLF, RFC2047, attachments)", () => {
  it("builds CRLF plain message without attachment", () => {
    const raw = buildRawMessage({ to: ["a@example.com"], subject: "Hello", body: "Line1\nLine2" });
    expect(raw).toContain("\r\n");
    expect(raw).not.toMatch(/[^\r]\n/);
    expect(raw).toContain("To: a@example.com");
    expect(raw).toContain("Subject: Hello");
    expect(raw.endsWith("Line2")).toBe(true);
  });
  it("encodes non-ASCII (Thai) subject as RFC2047", () => {
    const raw = buildRawMessage({ to: "a@example.com", subject: "สวัสดีครับ", body: "x" });
    expect(raw).toContain("Subject: =?UTF-8?B?");
    expect(Buffer.from("สวัสดีครับ", "utf-8").toString("base64")).toContain(raw.split("B?")[1].split("?=")[0]);
  });
  it("strips CRLF injection from headers", () => {
    const raw = buildRawMessage({ to: "a@example.com\r\nBcc: evil@example.com", subject: "hi\r\nX-Evil: 1", body: "x" });
    expect(raw).not.toContain("\r\nBcc: evil");
    expect(raw).not.toContain("\r\nX-Evil:");
  });
  it("attaches validated base64 files (<=20MB each, <=10 files, no URLs)", () => {
    const raw = buildRawMessage({
      to: "a@example.com", subject: "f", body: "see attached",
      attachments: [{ filename: "note.txt", mimeType: "text/plain", contentBase64: Buffer.from("hello").toString("base64") }],
    });
    expect(raw).toContain("multipart/mixed");
    expect(raw).toContain('filename="note.txt"');
    expect(raw).toContain(Buffer.from("hello").toString("base64"));
    expect(() => validateAttachments([{ filename: "x", contentBase64: "not-base64-url-http://evil.example/x" }])).not.toThrow();
    expect(() => validateAttachments(Array.from({ length: 11 }, (_, i) => ({ filename: `f${i}`, contentBase64: "QQ==" })))).toThrowError(
      expect.objectContaining({ code: "INVALID_OPERATION_PARAMS" }),
    );
    const big = Buffer.alloc(21 * 1024 * 1024).toString("base64");
    expect(() => validateAttachments([{ filename: "big.bin", contentBase64: big }])).toThrowError(
      expect.objectContaining({ code: "GMAIL_ATTACHMENT_TOO_LARGE", status: 413 }),
    );
    expect(decodeBase64Input("aGVsbG8=").toString()).toBe("hello");
    expect(encodeRawMessage("To: a\r\n\r\nx")).toMatch(/^[A-Za-z0-9_-]+$/);
  });
});

describe("executeGmailOperation URL/method/body per group", () => {
  it("listMessages caps maxResults at 100 and never auto-paginates", async () => {
    const { fn, calls } = recordingFetch([{ json: { messages: [] } }]);
    await executeGmailOperation(resolved(), "tok", "listMessages", { q: "in:inbox", maxResults: 9999 }, fn);
    expect(calls).toHaveLength(1);
    expect(calls[0].url).toBe(`${GMAIL_API_BASE}/messages?q=in%3Ainbox&maxResults=100`);
    expect(calls[0].auth).toBe("Bearer tok");
  });
  it("getMessage/getProfile/listHistory/watch shape", async () => {
    const { fn, calls } = recordingFetch([
      { json: { id: "m1" } }, { json: { historyId: "9" } }, { json: { history: [] } },
      { json: { historyId: "42", expiration: "999" } },
    ]);
    await executeGmailOperation(resolved(), "tok", "getMessage", { id: "a/b c" }, fn);
    expect(calls[0].url).toContain(`/messages/a%2Fb%20c?format=full`);
    await executeGmailOperation(resolved(), "tok", "getProfile", {}, fn);
    expect(calls[1].url).toBe(`${GMAIL_API_BASE}/profile`);
    await executeGmailOperation(resolved(), "tok", "listHistory", { startHistoryId: "10" }, fn);
    expect(calls[2].url).toContain("/history?startHistoryId=10");
    const watched = await executeGmailOperation(resolved(), "tok", "watchMailbox", { topicName: "projects/p/topics/t" }, fn, null) as { watch_saved?: boolean };
    expect(calls[3].method).toBe("POST");
    expect(calls[3].url).toBe(`${GMAIL_API_BASE}/watch`);
    expect(calls[3].body).toEqual({ topicName: "projects/p/topics/t" });
    expect(watched.watch_saved).toBe(true);
  });
  it("watch without topic fails closed with GMAIL_WATCH_TOPIC_MISSING and makes no call", async () => {
    const { fn, calls } = recordingFetch();
    await expect(executeGmailOperation(resolved(), "tok", "watchMailbox", {}, fn, null)).rejects.toMatchObject({
      code: "GMAIL_WATCH_TOPIC_MISSING", status: 409,
    });
    expect(calls).toHaveLength(0);
    await expect(executeGmailOperation(resolved(), "tok", "watchMailbox", { topicName: "https://evil.example/x" }, fn, null)).rejects.toMatchObject({
      code: "GMAIL_WATCH_TOPIC_MISSING",
    });
    expect(calls).toHaveLength(0);
  });
  it("sendMessage posts base64url raw; drafts create/update/delete; labels CRUD; trash/untrash; batchModify cap", async () => {
    const { fn, calls } = recordingFetch();
    await executeGmailOperation(resolved(), "tok", "sendMessage", { to: "a@example.com", subject: "s", body: "b" }, fn);
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/messages/send`);
    expect((calls.at(-1)?.body as { raw: string }).raw).toMatch(/^[A-Za-z0-9_-]+$/);
    await executeGmailOperation(resolved(), "tok", "createDraft", { to: "a@example.com", subject: "d", body: "x" }, fn);
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/drafts`);
    expect((calls.at(-1)?.body as { message: { raw: string } }).message.raw).toBeTruthy();
    await executeGmailOperation(resolved(), "tok", "updateDraft", { id: "d1", to: "a@example.com", subject: "d2", body: "y" }, fn);
    expect(calls.at(-1)?.method).toBe("PUT");
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/drafts/d1`);
    await executeGmailOperation(resolved(), "tok", "deleteDraft", { id: "d1" }, fn);
    expect(calls.at(-1)?.method).toBe("DELETE");
    await executeGmailOperation(resolved(), "tok", "createLabel", { name: "Work" }, fn);
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/labels`);
    expect(calls.at(-1)?.body).toEqual({ name: "Work" });
    await executeGmailOperation(resolved(), "tok", "trashMessage", { id: "m1" }, fn);
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/messages/m1/trash`);
    await executeGmailOperation(resolved(), "tok", "modifyMessage", { id: "m1", addLabelIds: ["STAR"] }, fn);
    expect(calls.at(-1)?.url).toBe(`${GMAIL_API_BASE}/messages/m1/modify`);
    await expect(executeGmailOperation(resolved(), "tok", "batchModify", { ids: Array(101).fill("x"), addLabelIds: ["STAR"] }, fn)).rejects.toMatchObject({
      code: "INVALID_OPERATION_PARAMS",
    });
    await executeGmailOperation(resolved(), "tok", "getAttachment", { messageId: "m1", attachmentId: "att 1" }, fn);
    expect(calls.at(-1)?.url).toContain("/messages/m1/attachments/att%201");
  });
  it("reply/forward fetch the original with the owner token and thread correctly", async () => {
    const original = {
      id: "orig1", threadId: "thr1",
      payload: {
        headers: [
          { name: "From", value: "sender@example.com" },
          { name: "Subject", value: "Invoice" },
          { name: "Message-ID", value: "<abc@mail>" },
        ],
        mimeType: "text/plain",
        body: { data: Buffer.from("original body", "utf-8").toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "") },
      },
    };
    const { fn, calls } = recordingFetch([{ json: original }, { json: { id: "sent1" } }, { json: original }, { json: { id: "sent2" } }]);
    await executeGmailOperation(resolved(), "tok", "replyMessage", { id: "orig1", body: "thanks" }, fn);
    expect(calls[0].url).toContain("/messages/orig1?format=full");
    expect(calls[0].auth).toBe("Bearer tok");
    const replyRaw = Buffer.from((calls[1].body as { raw: string }).raw.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
    expect(replyRaw).toContain("Re: Invoice");
    expect(replyRaw).toContain("In-Reply-To: <abc@mail>");
    expect(replyRaw).toContain("thanks");
    await executeGmailOperation(resolved(), "tok", "forwardMessage", { id: "orig1", to: ["fwd@example.com"], body: "FYI" }, fn);
    const fwdRaw = Buffer.from((calls[3].body as { raw: string }).raw.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf-8");
    expect(fwdRaw).toContain("Fwd: Invoice");
    expect(fwdRaw).toContain("original body");
    expect(fwdRaw).toContain("fwd@example.com");
  });
  it("maps Google errors without echoing bodies/tokens", async () => {
    const { fn } = recordingFetch([{ status: 403, json: { error: "secret-body-must-not-surface" } }]);
    await expect(executeGmailOperation(resolved(), "tok", "getProfile", {}, fn)).rejects.toMatchObject({
      code: "GMAIL_PERMISSION_DENIED", status: 403,
    });
    await expect(executeGmailOperation(resolved(), "tok", "getProfile", {}, recordingFetch([{ status: 429 }]).fn)).rejects.toMatchObject({
      code: "GMAIL_API_UNAVAILABLE", status: 429,
    });
    expect(new GmailOperationError("GMAIL_BAD_REQUEST", 400).code).toBe("GMAIL_BAD_REQUEST");
  });
});
