import { NextResponse } from "next/server"
import { cookies } from "next/headers"
import { createServerSupabase } from "@/services/supabase/server"
import { ORG_CONTEXT_COOKIE } from "@/core/auth/orgContext"

// TASK-001 (SSO): the one real logout for the whole system — signs out of
// the Supabase Auth session server-side (invalidates the refresh token, not
// just clearing a client-side cookie) so it's gone from every Portal at once.
//
// P0 IDENTITY (owner directive 2026-11-30): the organization choice is ACCOUNT
// state, but it lives in a 30-day cookie. Leaving it behind after logout means
// the next account opened in the same browser inherits the previous human's
// selected organization — exactly the cross-account continuity this task
// forbids. Sign the session out first (server-side revocation), then clear the
// account-scoped cookie even if revocation reported an error, and report the
// revocation failure instead of pretending logout fully succeeded.
export async function POST() {
  const supabase = await createServerSupabase()
  const { error } = await supabase.auth.signOut()

  const cookieStore = await cookies()
  cookieStore.set(ORG_CONTEXT_COOKIE, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 })

  console.log("[TRACE-AUTH-LOGOUT]", { revoked: !error, reason: error?.message ?? null })
  if (error) {
    return NextResponse.json({ ok: false, error: "SESSION_REVOCATION_FAILED" }, { status: 502 })
  }
  return NextResponse.json({ ok: true })
}