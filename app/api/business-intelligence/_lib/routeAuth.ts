import { NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import type { BusinessDataFilters } from "@/engines/business-intelligence/types"

export const PRIVATE_HEADERS = { "Cache-Control": "private, no-store" } as const

export function errorResponse(error: string, status: number, extra: Record<string, unknown> = {}) {
  return NextResponse.json({ ok: false, error, ...extra }, { status, headers: PRIVATE_HEADERS })
}

export function okResponse(data: Record<string, unknown>, status = 200) {
  return NextResponse.json({ ok: true, ...data }, { status, headers: PRIVATE_HEADERS })
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

export async function requireVerifiedAccount() {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return errorResponse("IDENTITY_NOT_VERIFIED", 403)
  }
  return auth
}

function numberParam(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : undefined
}

function dateParam(value: string | null): string | undefined {
  if (!value) return undefined
  return /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : undefined
}

export function parseEntityFilters(searchParams: URLSearchParams): BusinessDataFilters {
  const businessType = searchParams.get("business_type") ?? searchParams.get("objective") ?? undefined
  return {
    registration_number: searchParams.get("registration_number")?.replace(/[\s-]/g, "") || undefined,
    name: searchParams.get("name") ?? searchParams.get("q") ?? undefined,
    province_code: searchParams.get("province_code") ?? searchParams.get("province") ?? undefined,
    business_type: businessType,
    status: searchParams.get("status") ?? undefined,
    capital_min: numberParam(searchParams.get("capital_min")),
    capital_max: numberParam(searchParams.get("capital_max")),
    revenue_min: numberParam(searchParams.get("revenue_min")),
    revenue_max: numberParam(searchParams.get("revenue_max")),
    net_profit_min: numberParam(searchParams.get("net_profit_min")),
    net_profit_max: numberParam(searchParams.get("net_profit_max")),
    registration_date_from: dateParam(searchParams.get("registration_date_from") ?? searchParams.get("date_from")),
    registration_date_to: dateParam(searchParams.get("registration_date_to") ?? searchParams.get("date_to")),
    fiscal_year: numberParam(searchParams.get("fiscal_year")),
    limit: numberParam(searchParams.get("limit")),
    offset: numberParam(searchParams.get("offset")),
  }
}
