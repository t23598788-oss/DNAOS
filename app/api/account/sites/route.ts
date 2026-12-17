/** Account Operational Sites — customer_sites moved out of Account Settings. */

import { NextRequest, NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ANY_AUTHENTICATED } from "@/core/auth/session"
import { supabaseAdmin } from "@/services/supabase/queries"

export const dynamic = "force-dynamic"

const headers = { "Cache-Control": "private, no-store" }
const LOCATION_FIELDS = new Set([
  "id", "label", "address", "province", "district", "subdistrict", "postalCode", "lat", "lng",
])

function fail(error: string, status: number) {
  return NextResponse.json({ ok: false, error }, { status, headers })
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

async function ownedCompanies(userId: string, requestedId: string | null) {
  const db = supabaseAdmin()
  let query = db.from("companies").select("id, name").eq("owner_user_id", userId).order("id")
  if (requestedId) query = query.eq("id", requestedId)
  const { data, error } = await query
  if (error) return { db, companies: [] as Array<{ id: string; name: string | null }>, error }
  return { db, companies: (data ?? []) as Array<{ id: string; name: string | null }>, error: null }
}

export async function GET(request: NextRequest) {
  const auth = await requireAuth(ANY_AUTHENTICATED)
  if (auth instanceof NextResponse) return auth
  if (auth.resolvedBy !== "id" || auth.canonicalProfileId !== auth.id || auth.emailConfirmed !== true) {
    return fail("IDENTITY_NOT_VERIFIED", 403)
  }
  const requestedId = new URL(request.url).searchParams.get("company_id")?.trim() || null
  const { db, companies, error } = await ownedCompanies(auth.id, requestedId)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  if (requestedId && companies.length === 0) return fail("COMPANY_NOT_IN_SCOPE", 403)
  const ids = companies.map((company) => company.id)
  if (ids.length === 0) return NextResponse.json({ ok: true, company_id: null, locations: [] }, { headers })

  const { data: sites, error: sitesError } = await db
    .from("customer_sites")
    .select("id, customer_company_id, site_name, address, province, district, subdistrict, postal_code, gps_lat, gps_lng")
    .in("customer_company_id", ids)
    .eq("is_active", true)
  if (sitesError) return fail("SITE_READ_FAILED", 503)

  return NextResponse.json({
    ok: true,
    company_id: companies[0]?.id ?? null,
    locations: (sites ?? []).map((site) => ({
      id: site.id,
      company_id: site.customer_company_id,
      label: site.site_name,
      address: site.address,
      province: site.province,
      district: site.district,
      subdistrict: site.subdistrict,
      postalCode: site.postal_code,
      lat: site.gps_lat,
      lng: site.gps_lng,
    })),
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
  const unknown = Object.keys(body).filter((key) => key !== "company_id" && key !== "locations")
  if (unknown.length > 0) return fail(`UNSUPPORTED_FIELDS:${unknown.join(",")}`, 400)
  const requestedId = typeof body.company_id === "string" ? body.company_id.trim() : ""
  if (Object.hasOwn(body, "company_id") && !requestedId) return fail("INVALID_COMPANY_ID", 400)
  if (!Array.isArray(body.locations)) return fail("INVALID_LOCATIONS", 400)

  const locations: Array<{
    siteName: string
    address: string
    province: string
    district: string
    subdistrict: string
    postalCode: string
    gpsLat: number | null
    gpsLng: number | null
  }> = []
  for (const raw of body.locations) {
    if (!isRecord(raw)) return fail("INVALID_LOCATION", 400)
    const unsupportedLocationKeys = Object.keys(raw).filter((key) => !LOCATION_FIELDS.has(key))
    if (unsupportedLocationKeys.length > 0) {
      return fail(`UNSUPPORTED_LOCATION_FIELDS:${unsupportedLocationKeys.join(",")}`, 400)
    }
    const text = (key: string) => typeof raw[key] === "string" ? String(raw[key]).trim() : ""
    const address = text("address")
    const province = text("province")
    const district = text("district")
    const subdistrict = text("subdistrict")
    const postalCode = text("postalCode")
    if (!address) return fail("LOCATION_ADDRESS_REQUIRED", 400)
    if (!province || !district || !subdistrict || !postalCode) {
      return fail("LOCATION_PROVINCE_DISTRICT_SUBDISTRICT_POSTAL_REQUIRED", 400)
    }
    let gpsLat: number | null = null
    let gpsLng: number | null = null
    if (text("lat")) {
      gpsLat = Number(text("lat"))
      if (!Number.isFinite(gpsLat) || gpsLat < -90 || gpsLat > 90) return fail("INVALID_LOCATION_LAT", 400)
    }
    if (text("lng")) {
      gpsLng = Number(text("lng"))
      if (!Number.isFinite(gpsLng) || gpsLng < -180 || gpsLng > 180) return fail("INVALID_LOCATION_LNG", 400)
    }
    locations.push({
      siteName: text("label") || "สถานประกอบการ",
      address, province, district, subdistrict, postalCode, gpsLat, gpsLng,
    })
  }

  const { db, companies, error } = await ownedCompanies(auth.id, requestedId || null)
  if (error) return fail("COMPANY_LOOKUP_FAILED", 503)
  const company = requestedId ? companies[0] : companies.length === 1 ? companies[0] : undefined
  if (!company) {
    return companies.length > 1
      ? fail("COMPANY_ID_REQUIRED", 400)
      : fail("COMPANY_NOT_IN_SCOPE", 403)
  }

  const { data: existingSites, error: existingError } = await db
    .from("customer_sites")
    .select("id, site_name, address")
    .eq("customer_company_id", company.id)
    .eq("is_active", true)
  if (existingError) return fail("CUSTOMER_SITE_READ_FAILED", 503)
  const existing = (existingSites ?? []) as Array<{ id: string; site_name: string | null; address: string | null }>

  for (const location of locations) {
    const payload = {
      site_name: location.siteName,
      address: location.address,
      province: location.province,
      district: location.district,
      subdistrict: location.subdistrict,
      postal_code: location.postalCode,
      gps_lat: location.gpsLat,
      gps_lng: location.gpsLng,
      updated_at: new Date().toISOString(),
    }
    const match = existing.find(
      (site) => (site.site_name ?? "") === payload.site_name || (site.address ?? "") === payload.address,
    )
    if (match) {
      const { error: siteError } = await db
        .from("customer_sites")
        .update(payload)
        .eq("id", match.id)
        .eq("customer_company_id", company.id)
      if (siteError) return fail("CUSTOMER_SITE_WRITE_FAILED", 500)
    } else {
      const { error: siteError } = await db.from("customer_sites").insert({
        customer_company_id: company.id,
        ...payload,
        is_active: true,
      })
      if (siteError) return fail("CUSTOMER_SITE_WRITE_FAILED", 500)
    }
  }

  return NextResponse.json({ ok: true, company_id: company.id, count: locations.length }, { headers })
}
