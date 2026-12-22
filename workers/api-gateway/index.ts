/**
 * DNA OS — edge route map for the existing runtime.
 *
 * Forward requests only to a verified, configured RUNTIME_ORIGIN.
 * Never infer an origin from historical deployments.
 *
 * Boundaries (deliberate):
 * - No auth, no token checks, no permissions, no database, no provider SDKs.
 *   The runtime keeps its own X-DNA-Token -> profiles.role -> dispatcher chain.
 * - No business logic and no response shaping; status/body/headers pass through.
 * - `/api/internal/*` is never proxied: those surfaces are secret-guarded and
 *   must not be reachable from the public edge.
 */

export interface Env {
  /** Base URL of the existing runtime, e.g. https://<host>. No trailing slash. */
  CORE_RUNTIME: { fetch(request: Request): Promise<Response> };
}

const HOP_BY_HOP = [
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailer",
  "transfer-encoding",
  "upgrade",
  "host",
  "cf-connecting-ip",
  "cf-ipcountry",
  "cf-ray",
  "cf-visitor",
  "cf-worker",
  "x-forwarded-for",
  "x-forwarded-host",
  "x-forwarded-proto",
  "x-real-ip",
  "cdn-loop",
] as const;

function json(body: unknown, status: number): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // Internal-only surfaces never cross the public edge.
    if (url.pathname === "/api/internal" || url.pathname.startsWith("/api/internal/")) {
      return json({ ok: false, error: "NOT_FOUND" }, 404);
    }

    if (!env.CORE_RUNTIME) {
      return json({ ok: false, error: "CORE_RUNTIME_NOT_CONFIGURED" }, 503);
    }

    const target = url;
    const headers = new Headers(request.headers);
    for (const name of HOP_BY_HOP) headers.delete(name);
    const clientIp = request.headers.get("cf-connecting-ip");
    if (clientIp) headers.set("x-forwarded-for", clientIp);
    headers.set("x-forwarded-host", url.host);
    headers.set("x-forwarded-proto", url.protocol.replace(":", ""));
    headers.set("x-dna-gateway", "api-gateway");

    const hasBody = request.method !== "GET" && request.method !== "HEAD";

    let upstream: Response;
    try {
      upstream = await env.CORE_RUNTIME.fetch(new Request(target.toString(), {
        method: request.method,
        headers,
        body: hasBody ? request.body : undefined,
        redirect: "manual",
        signal: AbortSignal.timeout(25_000),
      }));
    } catch {
      // Distinguishable failure: the route exists, the runtime did not answer.
      return json({ ok: false, error: "RUNTIME_UNAVAILABLE" }, 503);
    }

    const responseHeaders = new Headers(upstream.headers);
    for (const name of HOP_BY_HOP) responseHeaders.delete(name);
    responseHeaders.set("x-dna-gateway", "api-gateway");

    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
  },
};
