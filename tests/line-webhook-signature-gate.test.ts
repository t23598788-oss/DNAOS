/**
 * LINE webhook signature gate — fail-closed behaviour of the Edge Function.
 *
 * The bug this locks down: `supabase/functions/line-webhook-v2` used to answer
 * 401 only when a channel secret existed (`if (!valid && channelSecret)`), so a
 * deployment without the secret processed unverified events. The expected
 * digest is computed with node:crypto, independently of the function's own HMAC
 * helper, and the body is never sent to LINE or used against a live channel.
 */
import { createHmac } from "node:crypto";
import { describe, expect, test } from "vitest";
import {
  signatureGate,
  verifyLineSignature,
} from "../supabase/functions/line-webhook-v2/middleware/signature";

const SECRET = "test-channel-secret";

const BODY = JSON.stringify({
  destination: "U0123456789abcdef0123456789abcdef",
  events: [{ type: "message", webhookEventId: "01HZZZZZZZZZZZZZZZZZZZZZZZ" }],
});

/** The digest LINE sends in x-line-signature, computed outside the function. */
const sign = (body: string, secret: string): string =>
  createHmac("sha256", secret).update(body).digest("base64");

describe("signatureGate", () => {
  test("accepts the digest LINE would send for the same bytes", async () => {
    await expect(signatureGate(BODY, sign(BODY, SECRET), SECRET)).resolves.toEqual({
      ok: true,
    });
  });

  test("rejects a wrong signature with 401", async () => {
    await expect(signatureGate(BODY, sign(BODY, "another-secret"), SECRET)).resolves.toEqual({
      ok: false,
      status: 401,
      body: "Unauthorized",
    });
  });

  test("rejects a missing signature with 401", async () => {
    await expect(signatureGate(BODY, null, SECRET)).resolves.toEqual({
      ok: false,
      status: 401,
      body: "Unauthorized",
    });
  });

  test("fails closed with 503 when no channel secret is configured", async () => {
    // Even a well-formed signature must not be accepted without a secret:
    // there is nothing to verify it against, so the event cannot be trusted.
    await expect(signatureGate(BODY, sign(BODY, ""), "")).resolves.toEqual({
      ok: false,
      status: 503,
      body: "LINE channel secret not configured",
    });
    await expect(signatureGate(BODY, sign(BODY, SECRET), "")).resolves.toEqual({
      ok: false,
      status: 503,
      body: "LINE channel secret not configured",
    });
  });

  test("an empty secret wins over a missing signature (never 401-then-process)", async () => {
    await expect(signatureGate(BODY, null, "")).resolves.toEqual({
      ok: false,
      status: 503,
      body: "LINE channel secret not configured",
    });
  });
});

describe("verifyLineSignature", () => {
  test("never returns true without a channel secret", async () => {
    expect(await verifyLineSignature(BODY, sign(BODY, ""), "")).toBe(false);
  });

  test("still verifies correctly when a secret is present", async () => {
    expect(await verifyLineSignature(BODY, sign(BODY, SECRET), SECRET)).toBe(true);
    expect(await verifyLineSignature(`${BODY} `, sign(BODY, SECRET), SECRET)).toBe(false);
  });

  // The comparison is over decoded digest bytes, not over the base64 string, so
  // the same 32 bytes verify whatever their encoding, and a malformed header is
  // rejected instead of throwing.
  test("compares bytes, so an unpadded encoding of the same digest verifies", async () => {
    const padded = sign(BODY, SECRET);
    const unpadded = padded.replace(/=+$/, "");
    expect(padded).not.toBe(unpadded);
    expect(await verifyLineSignature(BODY, unpadded, SECRET)).toBe(true);
  });

  test("rejects malformed and wrong-length signatures without throwing", async () => {
    expect(await verifyLineSignature(BODY, "not base64 !!", SECRET)).toBe(false);
    expect(await verifyLineSignature(BODY, "", SECRET)).toBe(false);
    // 16 bytes instead of a 32-byte digest: a length mismatch, never accepted.
    const short = createHmac("sha256", SECRET).update(BODY).digest("base64").slice(0, 24);
    expect(await verifyLineSignature(BODY, short, SECRET)).toBe(false);
  });

  test("tolerates surrounding whitespace on the header it was given", async () => {
    expect(await verifyLineSignature(BODY, ` ${sign(BODY, SECRET)} `, SECRET)).toBe(true);
  });
});
