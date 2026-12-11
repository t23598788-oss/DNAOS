import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER, ANY_AUTHENTICATED, resolveActorProfileId } from "@/core/auth/session";
import { loadConfigs } from "@/core/config-loader";
import { supabase, supabaseAdmin } from "@/services/supabase/queries";
import { haversine } from "@/engines/distance";
import { explainQuote } from "@/presenter/explainer";

export async function POST(req: NextRequest) {
  const authResult = await requireAuth(ANY_AUTHENTICATED);
  if (authResult instanceof NextResponse) return authResult;

  try {
    const body = await req.json();

    if (!body.pit_id) {
      return NextResponse.json({ ok: false, error: "ต้องระบุ pit_id" }, { status: 400 });
    }

    // P0 SECURITY CLOSURE (2026-11-30): a pit that belongs to another account is
    // that account's commercial data (name, location, prices). This diagnostic
    // route reads through the service role, so it must prove ownership itself:
    // platform pits (user_id NULL — ADMIN_MANAGED/LINE_OWNER seed data) stay
    // readable, but an account-owned pit is readable only by its owner or an
    // ADMIN_TIER human.
    const { data: pitOwner } = await supabaseAdmin()
      .from("pit_profiles")
      .select("user_id")
      .eq("id", String(body.pit_id))
      .maybeSingle();
    const ownerId = (pitOwner as { user_id?: string | null } | null)?.user_id ?? null;
    if (
      ownerId &&
      ownerId !== resolveActorProfileId(authResult) &&
      !ADMIN_TIER.includes(authResult.role)
    ) {
      console.log("[TRACE-EXPLAIN-DENY]", { actor: resolveActorProfileId(authResult), pitOwner: ownerId });
      return NextResponse.json({ ok: false, error: "PIT_NOT_OWNED" }, { status: 403 });
    }

    const configs = await loadConfigs(supabase());
    const result = await explainQuote({
      pit_id: body.pit_id,
      site_lat: body.site_lat ?? 16.4314,
      site_lng: body.site_lng ?? 102.835,
      quantity: body.quantity ?? 100,
      material_type_id: body.material_type_id,
      vehicle_type_id: body.vehicle_type_id,
      configs,
      calcDistanceFn: haversine,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "internal error";
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
