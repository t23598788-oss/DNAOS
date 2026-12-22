import { NextRequest, NextResponse } from "next/server";

const COOKIE = "dna_ai_shop_sandbox";
const NO_CACHE = { "Cache-Control": "private, no-store" };
const errors = new Set([
  "AUTH_REQUIRED", "INVALID_REQUEST", "INVALID_ACTION", "INVALID_QUANTITY",
  "QUOTE_NOT_FOUND", "QUOTE_EXPIRED", "QUOTE_CHANGED", "OUT_OF_STOCK",
  "LISTING_NOT_ORDERABLE", "BUYER_SETUP_REQUIRED",
]);

function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: NO_CACHE });
}

async function handle(request: NextRequest) {
  // The preview uses the isolated Supabase stack, including its buyer auth.
  const url = process.env.AI_SHOP_SANDBOX_URL;
  const key = process.env.AI_SHOP_SANDBOX_ANON_KEY;
  if (process.env.NODE_ENV !== "development" || url !== "http://127.0.0.1:55421" || !key) {
    return json({ error: "SANDBOX_UNAVAILABLE" }, 503);
  }
  if (!["localhost", "127.0.0.1"].includes(request.nextUrl.hostname)) {
    return json({ error: "LOCAL_PREVIEW_REQUIRED" }, 403);
  }

  const supplied = request.headers.get("authorization");
  const cookie = request.cookies.get(COOKIE)?.value;
  const token = supplied ? /^Bearer ([\w.-]+)$/.exec(supplied)?.[1] : cookie;
  const requestHeaders = { apikey: key, "Content-Type": "application/json" };
  const raw = request.method === "POST" ? await request.text() : "{}";
  if (Buffer.byteLength(raw) > 8_192) return json({ error: "REQUEST_TOO_LARGE" }, 413);
  let body: Record<string, unknown>;
  try {
    body = JSON.parse(raw);
    if (!body || typeof body !== "object" || Array.isArray(body)) throw new Error();
  } catch {
    return json({ error: "INVALID_REQUEST" }, 400);
  }

  if (request.method === "POST" && body.action === "sign_in") {
    if (request.headers.get("origin") !== request.nextUrl.origin) return json({ error: "ORIGIN_REJECTED" }, 403);
    const { email, password } = body;
    if (typeof email !== "string" || typeof password !== "string" || !email.endsWith("@example.test")) {
      return json({ error: "SANDBOX_ACCOUNT_REQUIRED" }, 400);
    }
    const auth = await fetch(`${url}/auth/v1/token?grant_type=password`, {
      method: "POST", headers: requestHeaders, body: JSON.stringify({ email, password }), cache: "no-store",
    });
    if (!auth.ok) return json({ error: "AUTH_INVALID" }, auth.status >= 500 ? 503 : 401);
    const session = await auth.json() as { access_token: string; expires_in: number };
    const response = json({ signed_in: true });
    response.cookies.set(COOKIE, session.access_token, {
      httpOnly: true, sameSite: "strict", path: "/api/ai-shop", maxAge: Math.min(session.expires_in, 3600),
    });
    return response;
  }

  if (!token) return json({ error: "AUTH_REQUIRED" }, 401);
  if (!supplied && request.method !== "GET" && request.headers.get("origin") !== request.nextUrl.origin) {
    return json({ error: "ORIGIN_REJECTED" }, 403);
  }
  const history = request.method === "GET";
  const upstream = await fetch(`${url}/rest/v1/rpc/${history ? "ai_shop_history" : "ai_shop_turn"}`, {
    method: "POST",
    headers: { ...requestHeaders, Authorization: `Bearer ${token}` },
    body: JSON.stringify(history ? {} : {
      p_action: body.action, p_client: body.client, p_question: body.question, p_input: body.input,
    }),
    cache: "no-store",
  });
  const result = await upstream.json();
  if (upstream.ok) return json(result);
  if (upstream.status === 401) return json({ error: "AUTH_INVALID" }, 401);
  if (errors.has(result.message)) return json({ error: result.message }, upstream.status === 403 ? 403 : 409);
  if (result.code === "22P02" || result.code === "PGRST202" && upstream.status === 404 &&
      (!history && ["action", "client", "question", "input"].some((field) => !(field in body)))) {
    return json({ error: "INVALID_REQUEST" }, 400);
  }
  return json({ error: "SHOP_UNAVAILABLE" }, 503);
}

async function respond(request: NextRequest) {
  try {
    return await handle(request);
  } catch {
    return json({ error: "SHOP_UNAVAILABLE" }, 503);
  }
}

export const GET = respond;
export const POST = respond;
