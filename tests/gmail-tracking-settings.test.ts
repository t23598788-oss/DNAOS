import { describe, expect, it } from "vitest";
import {
  GMAIL_TRACKING_DEFAULTS,
  parseGmailTrackingInput,
  readGmailTrackingSettings,
} from "@/app/workspace/plugins/gmailSpecs";
import { readOwnerGmailThreads } from "@/app/api/workspace/messages/gmailInboxAdapter";
import type { SupabaseClient } from "@supabase/supabase-js";

describe("Gmail tracking settings (per-owner, default off)", () => {
  it("defaults every category to off for missing/malformed config", () => {
    expect(readGmailTrackingSettings(null)).toEqual(GMAIL_TRACKING_DEFAULTS);
    expect(readGmailTrackingSettings(undefined)).toEqual(GMAIL_TRACKING_DEFAULTS);
    expect(readGmailTrackingSettings({})).toEqual(GMAIL_TRACKING_DEFAULTS);
    expect(readGmailTrackingSettings({ tracking: "yes" })).toEqual(GMAIL_TRACKING_DEFAULTS);
    expect(readGmailTrackingSettings({ tracking: { messages: "true", finance: 1 } })).toEqual(
      GMAIL_TRACKING_DEFAULTS,
    );
  });

  it("enables only categories explicitly boolean true", () => {
    expect(
      readGmailTrackingSettings({ tracking: { messages: true, finance: true, bogus: true } }),
    ).toEqual({ ...GMAIL_TRACKING_DEFAULTS, messages: true, finance: true });
  });

  it("parses request input strictly and drops unknown keys", () => {
    expect(parseGmailTrackingInput(null)).toBeNull();
    expect(parseGmailTrackingInput("messages")).toBeNull();
    expect(parseGmailTrackingInput([true])).toBeNull();
    expect(parseGmailTrackingInput({ messages: true, evil: true })).toEqual({
      ...GMAIL_TRACKING_DEFAULTS,
      messages: true,
    });
    expect(parseGmailTrackingInput({})).toEqual(GMAIL_TRACKING_DEFAULTS);
  });
});

function dbWithGmailRow(config: unknown): SupabaseClient {
  const builder = {
    select: () => builder,
    eq: () => builder,
    then: (resolve: (v: unknown) => void) =>
      resolve({
        data: [
          {
            provider: "gmail",
            external_account_id: "owner@example.com",
            credential_ref: "connectors:gmail-owner-x:secret",
            owner_user_id: "owner-1",
            config,
          },
        ],
        error: null,
      }),
  };
  return { from: () => builder } as unknown as SupabaseClient;
}

describe("readOwnerGmailThreads tracking gate", () => {
  it("returns [] without touching Gmail API when messages tracking is off (default)", async () => {
    let fetchCalled = false;
    const fetchFn = (async () => {
      fetchCalled = true;
      throw new Error("must not be called");
    }) as unknown as typeof fetch;
    const result = await readOwnerGmailThreads(dbWithGmailRow({}), "owner-1", { fetchFn });
    expect(result).toEqual([]);
    expect(fetchCalled).toBe(false);
  });

  it("returns [] when only an unsupported category is enabled", async () => {
    const fetchFn = (async () => {
      throw new Error("must not be called");
    }) as unknown as typeof fetch;
    const result = await readOwnerGmailThreads(
      dbWithGmailRow({ tracking: { finance: true, subscriptions: true } }),
      "owner-1",
      { fetchFn },
    );
    expect(result).toEqual([]);
  });
});
