// POST /api/workspace/gmail — per-request Gmail operations for the signed-in
// owner's own mailbox (DNA-000239). Thin dispatcher: same-origin → auth →
// allowlist → resolve(owner row length===1) → requireConnector → scope gate
// (before mint) → validate → mint → execute. No auto send/delete/process from
// a grant; no platform fallback; permanent delete is not allowlisted.
import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { supabaseServiceRole } from "@/services/supabase/queries";
import {
  GMAIL_ACTIONS,
  GmailOperationError,
  runGmailOperation,
} from "./gmailAccount";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const NO_STORE = { "Cache-Control": "private, no-store" };

function sameOrigin(request: NextRequest): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  try {
    return new URL(origin).origin === new URL(request.url).origin;
  } catch {
    return false;
  }
}

function json(body: Record<string, unknown>, status = 200): NextResponse {
  return NextResponse.json(body, { status, headers: NO_STORE });
}

export function GET() {
  return json({ ok: false, error: "METHOD_NOT_ALLOWED" }, 405);
}

export async function POST(request: NextRequest) {
  if (!sameOrigin(request)) return json({ ok: false, error: "INVALID_ORIGIN" }, 403);
  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || !auth.emailConfirmed) {
    return json({ ok: false, error: "IDENTITY_NOT_VERIFIED" }, 403);
  }
  const db = supabaseServiceRole();
  if (!db) return json({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, 503);

  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "INVALID_OPERATION_PARAMS" }, 400);
  }
  const record = body && typeof body === "object" && !Array.isArray(body) ? (body as Record<string, unknown>) : null;
  const action = typeof record?.action === "string" ? record.action : "";
  const paramsRaw = record?.params;
  const params = paramsRaw && typeof paramsRaw === "object" && !Array.isArray(paramsRaw)
    ? (paramsRaw as Record<string, unknown>)
    : {};
  if (!action || !(GMAIL_ACTIONS as string[]).includes(action)) {
    return json({ ok: false, error: "UNSUPPORTED_ACTION" }, 400);
  }
  if (paramsRaw !== undefined && (paramsRaw === null || typeof paramsRaw !== "object" || Array.isArray(paramsRaw))) {
    return json({ ok: false, error: "INVALID_OPERATION_PARAMS" }, 400);
  }
  try {
    const ownerId = resolveActorProfileId(auth);
    const envTopic = process.env.GMAIL_PUBSUB_TOPIC ?? null;
    const result = await runGmailOperation(db, ownerId, action, params, fetch, envTopic);
    return json({ ok: true, action, result });
  } catch (e) {
    if (e instanceof GmailOperationError) {
      return json({ ok: false, error: e.code }, e.status);
    }
    return json({ ok: false, error: "GMAIL_API_UNAVAILABLE" }, 502);
  }
}
