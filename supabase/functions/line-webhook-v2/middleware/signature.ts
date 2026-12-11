// LINE webhook signature verification — HMAC-SHA256 of raw body
// LINE docs: https://developers.line.biz/en/docs/messaging-api/receiving-messages/#verify-signature

/** Decode a base64 signature; anything malformed is simply not a match. */
function fromBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    return bytes
  } catch {
    return null
  }
}

/**
 * Compare two digests without leaking how many leading bytes matched.
 * Deno has no `crypto.timingSafeEqual`, so this is the constant-time equivalent:
 * fixed work over every byte of equally-sized inputs, no early return.
 */
function equalBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false
  let diff = 0
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i]
  return diff === 0
}

export async function verifyLineSignature(
  rawBody: string,
  signature: string | null,
  channelSecret: string
): Promise<boolean> {
  if (!signature) return false
  if (!channelSecret) return false

  // Decode what LINE sent to the raw 32 digest bytes and compare them with the
  // HMAC bytes we computed — never with a string comparison of the base64, whose
  // timing depends on how much of the digest matched.
  const received = fromBase64(signature.trim())
  if (!received) return false

  const encoder = new TextEncoder()
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(channelSecret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  )

  const signed = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encoder.encode(rawBody))
  )

  return equalBytes(received, signed)
}

/** The answer the webhook owes a request before any event is processed. */
export type SignatureGateResult =
  | { ok: true }
  | { ok: false; status: 401 | 503; body: string }

/**
 * One gate for every webhook request, fail-closed in both directions.
 *
 * Previously the caller only answered 401 when a channel secret existed
 * (`if (!valid && channelSecret)`), so a deployment with no secret accepted
 * unverified events — a forged signature would have been processed as a real
 * customer message. A missing secret is now a configuration error (503) and
 * nothing is processed, matching the app ingress
 * (app/api/gateway/observe/line/route.ts), which also answers 503.
 */
export async function signatureGate(
  rawBody: string,
  signature: string | null,
  channelSecret: string
): Promise<SignatureGateResult> {
  if (!channelSecret) {
    return { ok: false, status: 503, body: "LINE channel secret not configured" }
  }
  const valid = await verifyLineSignature(rawBody, signature, channelSecret)
  return valid ? { ok: true } : { ok: false, status: 401, body: "Unauthorized" }
}
