/** Workspace media route (Next.js route handler). */

import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { supabaseAdmin } from "@/services/supabase/queries";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const auth = await requireAuth();

  if (auth instanceof NextResponse) return auth;

  if (
    auth.resolvedBy !== "id" ||
    auth.canonicalProfileId !== auth.id ||
    auth.emailConfirmed !== true
  ) {
    return NextResponse.json(
      { error: "IDENTITY_NOT_VERIFIED" },
      { status: 403 }
    );
  }

  const id = new URL(req.url).searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "MESSAGE_REQUIRED" },
      { status: 400 }
    );
  }

  const db = supabaseAdmin();

  const { data: message } = await db
    .from("messages")
    .select("source_line_event_id")
    .eq("id", id)
    .eq("provider", "line")
    .maybeSingle();

  if (!message?.source_line_event_id) {
    return new NextResponse(null, { status: 404 });
  }

  const { data: event } = await db
    .from("line_events")
    .select("media_path, extracted")
    .eq("id", message.source_line_event_id)
    .maybeSingle();

  const oa = event?.extracted?.channel_destination;

  if (!event?.media_path || typeof oa !== "string") {
    return new NextResponse(null, { status: 404 });
  }

  const { data: account } = await db
    .from("connect_external_accounts")
    .select("owner_user_id")
    .eq("provider", "line")
    .eq("external_account_id", oa)
    .eq("owner_user_id", auth.id)
    .maybeSingle();

  if (!account) {
    return new NextResponse(null, { status: 404 });
  }

  const { data, error } = await db.storage
    .from("attachments")
    .createSignedUrl(event.media_path, 300);

  if (error || !data?.signedUrl) {
    return new NextResponse(null, { status: 404 });
  }

  return NextResponse.redirect(data.signedUrl, {
    headers: { "Cache-Control": "private, no-store" }
  });
}
