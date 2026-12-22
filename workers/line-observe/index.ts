/**
 * Cloudflare artifact for ONE capability: POST /api/gateway/observe/line.
 *
 * This Worker contains no LINE logic of its own. It imports the existing route
 * (app/api/gateway/observe/line/route.ts) and calls its POST handler, so the
 * signature verification, channel resolution, normalisation, event bus and
 * storage all stay exactly where they already live.
 *
 * Env mapping: the route reads `process.env` (Next convention); Cloudflare
 * gives bindings on `env`, so the adapter copies the three names the route uses
 * before invoking it. Nothing is written to the database by this Worker.
 */
import { POST } from "../../app/api/gateway/observe/line/route";
import { NextRequest as _LegacyNextRequest } from "./next-server";

function asApiNextRequest(request: Request): Parameters<typeof POST>[0] {
  return new _LegacyNextRequest(request) as Parameters<typeof POST>[0];
}

export interface Env {
  /** Channel secret used when the payload carries no resolvable destination. */
  LINE_CHANNEL_SECRET?: string;
  NEXT_PUBLIC_SUPABASE_URL?: string;
  NEXT_PUBLIC_SUPABASE_ANON_KEY?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname !== "/api/gateway/observe/line" && url.pathname !== "/") {
      return new Response(JSON.stringify({ error: "not_found" }), {
        status: 404,
        headers: { "content-type": "application/json" },
      });
    }
    if (request.method !== "POST") {
      return new Response(null, { status: 405, headers: { allow: "POST" } });
    }

    // Same names the route already reads; no secret is invented or logged.
    process.env.LINE_CHANNEL_SECRET = env.LINE_CHANNEL_SECRET ?? "";
    process.env.NEXT_PUBLIC_SUPABASE_URL = env.NEXT_PUBLIC_SUPABASE_URL ?? "";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

    return POST(asApiNextRequest(request));
  },
};
