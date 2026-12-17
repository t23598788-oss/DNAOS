/** Workspace system-runs route (Next.js route handler). */

import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session";
import { resolveSessionDataScope } from "@/engines/authority/session-scope";
import { runWithDataScope } from "@/core/authority/data-scope-context";
import { listSystemRuns } from "./_lib/systemRunStore";
import { runQuotationProcess } from "./_lib/runQuotationProcess";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const headers = { "Cache-Control": "private, no-store" };

export async function GET() {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", "private, no-store");
    return auth;
  }

  const runs = await listSystemRuns(resolveActorProfileId(auth));
  return NextResponse.json({ ok: true, runs }, { headers });
}

export async function POST(request: Request) {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) {
    auth.headers.set("Cache-Control", "private, no-store");
    return auth;
  }

  let body: Record<string, unknown> = {};
  try {
    const parsed = await request.json();
    if (parsed && typeof parsed === "object") body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "INVALID_JSON" }, { status: 400, headers });
  }

  const sourceEventId = typeof body.sourceEventId === "string" && body.sourceEventId.trim()
    ? body.sourceEventId.trim()
    : null;
  if (sourceEventId && !/^[0-9a-f-]{36}$/i.test(sourceEventId)) {
    return NextResponse.json({ ok: false, error: "INVALID_EVENT_ID" }, { status: 400, headers });
  }

  const rawMaterial = typeof body.materialText === "string" ? body.materialText.trim() : "";
  if (rawMaterial.length > 120) {
    return NextResponse.json({ ok: false, error: "MATERIAL_TEXT_TOO_LONG" }, { status: 400, headers });
  }
  const quantity = typeof body.quantity === "number" && Number.isFinite(body.quantity) && body.quantity > 0
    ? body.quantity
    : null;

  try {
    const scope = await resolveSessionDataScope(auth);
    const result = await runWithDataScope(scope, () =>
      runQuotationProcess({
        ownerProfileId: resolveActorProfileId(auth),
        scope,
        sourceEventId,
        materialText: rawMaterial || null,
        quantity,
      }),
    );
    return NextResponse.json({ ok: true, ...result }, { headers });
  } catch (error) {
    console.error("[system-runs] run failed", {
      errorName: error instanceof Error ? error.name : "UnknownError",
      message: error instanceof Error ? error.message : "unknown",
    });
    return NextResponse.json({ ok: false, error: "RUN_FAILED" }, { status: 500, headers });
  }
}
