import { NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"

// PATCH /api/identity/link
// Body: { core_identity_id: string }
// Links ONE explicitly-specified core_identity to the authenticated user.
// Composes existing Backend (requireAuth + supabaseAdmin). No new auth/table.
// Safety: only links when auth_user_id IS NULL; never auto-links all 11 rows;
// never overwrites an existing auth_user_id (no cross-account takeover).
export async function PATCH(request: Request) {
  const auth = await requireAuth()
  if (auth instanceof NextResponse) return auth

  let body: { core_identity_id?: unknown }
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 })
  }

  const coreIdentityId = typeof body.core_identity_id === "string" ? body.core_identity_id.trim() : ""
  if (!coreIdentityId) {
    return NextResponse.json({ error: "CORE_IDENTITY_ID_REQUIRED" }, { status: 400 })
  }

  // SUSPENDED: having a UUID + auth_user_id IS NULL is NOT ownership evidence.
  // Reject before any UPDATE until a real owner-verification mechanism exists.
  return NextResponse.json(
    { error: "OWNERSHIP_VERIFICATION_REQUIRED", detail: "core_identities.auth_user_id linking is suspended pending owner verification" },
    { status: 403 }
  )
}
