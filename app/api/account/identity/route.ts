/** Account identity route (Next.js route handler). */

import { NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"

export async function GET() {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  const db = supabaseAdmin()
  const { data, error } = await db
    .from("identities")
    .select("identity_id")
    .eq("auth_user_id", auth.id)
  if (error) return NextResponse.json({ hasIdentity: false }, { status: 200 })
  return NextResponse.json({ hasIdentity: Array.isArray(data) && data.length === 1 })
}

// PATCH /api/account/identity
// Body: { display_name: string }
// Updates identities.display_name for the authenticated user (scoped by auth user id).
// Composes existing Backend: requireAuth + supabaseAdmin (service role), no new auth/table.
// Verification: never reports success unless identities.display_name matches the request;
// never creates a duplicate identity row for the same auth user.
export async function PATCH(request: Request) {
  if (process.env.NODE_ENV === "development" &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "http://127.0.0.1:55421") {
    return NextResponse.json({ error: "LOCAL_DATABASE_REQUIRED" }, { status: 503 })
  }
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth

  let body: { display_name?: unknown; avatar_url?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 })
  }

  const displayName = typeof body?.display_name === "string" ? body.display_name.trim() : ""
  if (!displayName) {
    return NextResponse.json({ error: "DISPLAY_NAME_REQUIRED" }, { status: 400 })
  }
  if (displayName.length > 120) {
    return NextResponse.json({ error: "DISPLAY_NAME_TOO_LONG" }, { status: 400 })
  }

  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return NextResponse.json({ error: "BACKEND_NOT_CONFIGURED" }, { status: 503 })
  }

  const db = supabaseAdmin()
  const fail = (error: string, status = 500) =>
    NextResponse.json({ error }, { status })

  const avatar = body.avatar_url
  if (avatar !== undefined && (
      typeof avatar !== "string" ||
      (avatar !== "" && (
        !avatar.startsWith(`avatars/${auth.id}/`) ||
        avatar.includes("..")
      ))
  )) return fail("INVALID_AVATAR", 400)

  if (typeof avatar === "string" && avatar) {
    const { error } = await db.storage
      .from("attachments").createSignedUrl(avatar, 60)
    if (error) return fail("AVATAR_NOT_FOUND", 409)
  }

  const { data: rows, error: readError } = await db
    .from("identities")
    .select("identity_id")
    .eq("auth_user_id", auth.id)

  if (readError) return fail("IDENTITY_READ_FAILED")
  if (rows?.length !== 1)
    return fail("IDENTITY_NOT_UNIQUE", 409)

  const { error: writeError } = await db
    .from("identities")
    .update({ display_name: displayName,
              updated_at: new Date().toISOString() })
    .eq("identity_id", rows[0].identity_id)
    .eq("auth_user_id", auth.id)
    .select("identity_id").single()

  if (writeError) return fail("IDENTITY_WRITE_UNCONFIRMED")

  const metadata = {
    full_name: displayName,
    ...(typeof avatar === "string" ? { avatar_url: avatar } : {})
  }

  const { error: authError } = await db.auth.admin
    .updateUserById(auth.id, { user_metadata: metadata })

  if (authError) return fail("PROFILE_PARTIAL_WRITE")

  const { data: saved, error: verifyError } = await db
    .from("identities").select("display_name")
    .eq("identity_id", rows[0].identity_id)
    .eq("auth_user_id", auth.id).single()

  const { data: account, error: accountError } =
    await db.auth.admin.getUserById(auth.id)

  const meta = account.user?.user_metadata

  if (verifyError || accountError ||
      saved?.display_name !== displayName ||
      meta?.full_name !== displayName ||
      (typeof avatar === "string" && meta?.avatar_url !== avatar))
    return fail("PROFILE_SAVE_UNCONFIRMED")

  return NextResponse.json({
    ok: true,
    display_name: saved.display_name,
    avatar_url: meta?.avatar_url ?? ""
  })
}
