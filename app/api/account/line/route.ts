import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { resolveActorProfileId } from "@/core/auth/session";
import { supabaseServiceRole } from "@/services/supabase/queries";

/**
 * GET /api/account/line — อ่านการตั้งค่า LINE OA ที่ผูกกับบัญชีปัจจุบัน
 *
 * ใช้ตารางเดิม: public.line_channels (channel_id, channel_secret,
 * channel_access_token) และ public.connect_external_accounts (provider='line',
 * owner_user_id) — ไม่สร้างตารางใหม่ ไม่แก้ credential แบบตรง,
 * ไม่เปิดเผยค่าลับผ่าน log/URL/localStorage/cache
 */
export async function GET(request: Request) {
  const respond = (body: object, status = 200) =>
    NextResponse.json(body, {
      status,
      headers: { "Cache-Control": "private, no-store" },
    });

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://xeytcavxejhyzxwevgto.supabase.co"
    || !process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    return respond({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, 503);
  }

  const origin = request.headers.get("origin");
  const site = request.headers.get("sec-fetch-site");

  if (
    (origin && origin !== new URL(request.url).origin)
    || site === "cross-site"
    || site === "same-site"
  ) {
    return respond({ ok: false, error: "INVALID_ORIGIN" }, 403);
  }

  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const ownerId = resolveActorProfileId(auth);

  try {
    const db = supabaseServiceRole();
    if (!db) return respond({ ok: false, error: "BACKEND_NOT_CONFIGURED" }, 503);

    const { data: accounts, error: accountError } = await db
      .from("connect_external_accounts")
      .select("external_account_id, label")
      .eq("provider", "line")
      .eq("owner_user_id", ownerId);

    if (accountError) {
      return respond({ ok: false, error: "ACCOUNT_READ_FAILED" }, 500);
    }

    if (!accounts?.length) {
      return respond({ ok: true, line: [] });
    }

    const ids = accounts.map(a => a.external_account_id);

    const { data: channels, error: channelError } = await db
      .from("line_channels")
      .select("channel_id, label, channel_secret, channel_access_token, token_verified_at")
      .in("channel_id", ids);

    if (channelError) {
      return respond({ ok: false, error: "CHANNEL_READ_FAILED" }, 500);
    }

    // Secret VALUES never leave the server: the UI only learns whether a value
    // is stored, so it can offer "leave blank to keep the current value".
    return respond({
      ok: true,
      line: (channels ?? []).map(c => ({
        channel_id: c.channel_id,
        external_account_id: c.channel_id,
        label: c.label,
        has_channel_secret: Boolean(c.channel_secret),
        has_channel_access_token: Boolean(c.channel_access_token),
        token_verified_at: (c as any).token_verified_at ?? null,
      })),
    });
  } catch {
    return respond({ ok: false, error: "READ_FAILED" }, 500);
  }
}

export async function POST(request: Request) { 
  const fail = (error: string, status = 400) =>
    NextResponse.json({ ok: false, error }, { status });

  if (
    process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://xeytcavxejhyzxwevgto.supabase.co"
  ) {
    return fail("DATABASE_TARGET_MISMATCH", 503);
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return fail("BACKEND_NOT_CONFIGURED", 503);
  }

  const origin = request.headers.get("origin");
  if (!origin || origin !== new URL(request.url).origin) {
    return fail("INVALID_ORIGIN", 403);
  }

  const auth = await requireAuth();
  if (auth instanceof NextResponse) return auth;
  const ownerId = resolveActorProfileId(auth);

  try {
    const body = await request.json();

    const oaName = String(body.oaName ?? "").trim();
    const providedAccessToken = String(body.channelAccessToken ?? "").trim();
    const providedSecret = String(body.channelSecret ?? "").trim();

    const db = supabaseServiceRole();
    if (!db) return fail("BACKEND_NOT_CONFIGURED", 503);

    // Blank secret on edit = keep the value already stored for THIS owner.
    let channelAccessToken = providedAccessToken;
    let channelSecret = providedSecret;
    if (!channelAccessToken || !channelSecret) {
      const { data: stored, error: storedError } = await db
        .from("line_channels")
        .select("channel_access_token, channel_secret")
        .eq("owner_user_id", ownerId)
        .limit(1)
        .maybeSingle();
      if (storedError) return fail("CHANNEL_READ_FAILED", 500);
      if (!channelAccessToken) channelAccessToken = String(stored?.channel_access_token ?? "");
      if (!channelSecret) channelSecret = String(stored?.channel_secret ?? "");
    }

    if (
      !oaName || oaName.length > 120 ||
      !channelAccessToken || channelAccessToken.length > 4096 ||
      !channelSecret || channelSecret.length > 256
    ) {
      return fail("INVALID_INPUT");
    }

    const verified = await fetch(
      "https://api.line.me/v2/bot/info",
      {
        headers: {
          Authorization: `Bearer ${channelAccessToken}`
        },
        signal: AbortSignal.timeout(15000),
        cache: "no-store"
      }
    );

    if (!verified.ok) return fail("LINE_BOT_VERIFY_FAILED");

    const bot = await verified.json();

    if (
      typeof bot.userId !== "string" ||
      !/^U[0-9a-f]{32}$/i.test(bot.userId)
    ) {
      return fail("LINE_BOT_ID_MISSING");
    }

    const { data, error } = await db.rpc(
      "connect_line_channel_for_user",
      {
        p_owner_user_id: ownerId,
        p_channel_id: bot.userId,
        p_channel_secret: channelSecret,
        p_channel_access_token: channelAccessToken,
        p_label: oaName
      }
    );

    if (error) {
      console.error(
        "[LINE CONNECT] RPC failed" +
        " code=" + String(error.code ?? "UNKNOWN") +
        " type=" + String(error.name ?? "UNKNOWN") +
        " category=" + (
          /fetch failed|network/i.test(error.message ?? "")
            ? "NETWORK"
            : /permission denied/i.test(error.message ?? "")
              ? "PERMISSION"
              : /schema cache|could not find.*function/i.test(error.message ?? "")
                ? "FUNCTION_NOT_FOUND"
                : "OTHER"
        )
      );
      return fail("DATABASE_WRITE_FAILED", 500);
    }

    if (data !== "connected") {
      const reason = [
        "invalid_input",
        "system_owned",
        "owned_by_another_account",
        "channel_not_found",
        "account_registration_exists"
      ].includes(String(data))
        ? String(data)
        : "UNKNOWN_RESULT";

      console.error("[LINE CONNECT] Rejected:", reason);
      return fail(reason, 409);
    }

    // Record token verification timestamp. Token verification (LINE API) succeeded,
    // but DB status recording must also succeed before reporting verified.
    const { data: updatedRows, error: updateError } = await db
      .from("line_channels")
      .update({ token_verified_at: new Date().toISOString() })
      .eq("channel_id", bot.userId)
      .select("channel_id");

    if (updateError || !updatedRows || updatedRows.length === 0) {
      console.error("[LINE CONNECT] Token verified by LINE API but DB status recording failed:", updateError?.message ?? "no rows updated");
      return fail("TOKEN_STATUS_RECORD_FAILED", 500);
    }

    return NextResponse.json({ ok: true, tokenVerified: true, tokenStatusRecorded: true });
  } catch {
    return fail("CONNECTION_FAILED", 500);
  }
}
