/** Account Finance — single receiving bank account (moved out of Account Settings). */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }
const ALLOWED_KEYS = new Set(["company_id", "bankName", "accountNumber"])

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

async function ownedCompany(userId: string, requestedId: string | null) {
  const db = supabaseAdmin()
  let query = db.from("companies")
    .select("id, name, bank_name, bank_account_no")
    .eq("owner_user_id", userId)
    .order("id")
  if (requestedId) query = query.eq("id", requestedId)
  const { data, error } = await query.limit(1)
  if (error) return { db, company: null, error }
  return { db, company: data?.[0] ?? null, error: null }
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return fail("IDENTITY_NOT_VERIFIED", 403)
  }
  const requestedId = new URL(request.url).searchParams.get("company_id")?.trim() || null
  const { company, error } = await ownedCompany(auth.id, requestedId)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  if (!company) return fail("COMPANY_NOT_IN_SCOPE", 403)
  return NextResponse.json({
    ok: true,
    company_id: company.id,
    bank_name: company.bank_name ?? null,
    bank_account_no: company.bank_account_no ?? null,
  }, { headers })
}

export async function PATCH(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return fail("IDENTITY_NOT_VERIFIED", 403)
  }

  let body: Record<string, unknown>
  try {
    body = await request.json()
  } catch {
    return fail("INVALID_JSON", 400)
  }
  if (!isRecord(body)) return fail("INVALID_JSON", 400)
  const unknown = Object.keys(body).filter((key) => !ALLOWED_KEYS.has(key))
  if (unknown.length > 0) return fail(`UNSUPPORTED_FIELDS:${unknown.join(",")}`, 400)

  const requestedId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (Object.hasOwn(body, "company_id") && !requestedId) return fail("INVALID_COMPANY_ID", 400)
  const bankName = typeof body.bankName === "string" ? body.bankName.trim() : ""
  const accountNumber = typeof body.accountNumber === "string" ? body.accountNumber.trim() : ""
  if (!bankName || bankName.length > 120 || !/^[0-9][0-9 -]{2,38}[0-9]$/.test(accountNumber)) {
    return fail("INVALID_PRIMARY_RECEIVING_ACCOUNT", 400)
  }

  const { db, company, error } = await ownedCompany(auth.id, requestedId || null)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  if (!company) return fail("COMPANY_NOT_IN_SCOPE", 403)

  const { data, error: writeError } = await db
    .from("companies")
    .update({
      bank_name: bankName,
      bank_account_no: accountNumber,
      updated_at: new Date().toISOString(),
    })
    .eq("id", company.id)
    .eq("owner_user_id", auth.id)
    .select("id, bank_name, bank_account_no")
    .maybeSingle()
  if (writeError) return fail("BANK_ACCOUNT_WRITE_FAILED", 500)
  if (!data) return fail("BANK_ACCOUNT_WRITE_UNCONFIRMED", 500)

  return NextResponse.json({
    ok: true,
    company_id: company.id,
    bank_name: data.bank_name,
    bank_account_no: data.bank_account_no,
  }, { headers })
}
