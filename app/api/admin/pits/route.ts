import { NextResponse } from "next/server"
import { requireAuth } from "@/core/auth/requireAuth"
import { ADMIN_TIER, resolveActorProfileId } from "@/core/auth/session"
import { denyUnscoped, resolveAdminReadScope } from "@/app/api/admin/_lib/read-scope"
import { supabaseAdmin as supabase } from "@/services/supabase/queries"
import { parseAreaFromAddress } from "@/core/public-catalog/geography"

// Real pit/quarry inventory that the pricing engines (engines/distance.ts,
// engines/cost.ts) actually read from — pit_profiles + pit_materials joined
// to real material names, so the control room shows exactly what the
// pricing pipeline can and can't compute yet (owner instruction 2026-07-10:
// this must live in the real control room, connected to the live database,
// not a one-off report).

export async function GET() {
  const auth = await requireAuth(ADMIN_TIER)
  if (auth instanceof NextResponse) return auth

  // Three data classes, kept separate (owner directive):
  //   CENTRAL  — material_types: master data, visible to every admin-tier actor (unchanged).
  //   PRIVATE  — a pit and its prices: visible only in platform scope (verified
  //              super_admin session) or to the pit's owner
  //              (pit_profiles.user_id = actor's canonical profile, the same
  //              ownership column engines/canonical/material-price-write uses).
  //   PUBLISHED — another owner's pit_material price row is visible ONLY when
  //              a publication_records row says published + not expired +
  //              ownerAccepted (core/public-catalog/policy) — i.e. the owner
  //              explicitly authorized that price for publication. The pit
  //              itself (address/coords/line id) stays private unless owned/platform.
  const ctx = await resolveAdminReadScope(auth)
  const denied = denyUnscoped(ctx)
  if (denied) return denied
  const isPlatform = ctx.scope.mode === "platform"
  const actorProfileId = resolveActorProfileId(auth)

  const db = supabase()

  const [{ data: pits, error }, { data: pitMaterials }, { data: materialTypes }] = await Promise.all([
    db.from("pit_profiles")
      .select("id, pit_name, address, latitude, longitude, deleted_at, line_user_id, user_id")
      .order("pit_name"),
    // `id` is included so the publication writer (app/api/admin/publications)
    // can grant per-price publication permission from this same control room.
    db.from("pit_materials")
      .select("id, pit_profile_id, material_type_id, price")
      .is("deleted_at", null),
    db.from("material_types").select("id, name"),
  ])

  if (error) {
    console.error("[pits] list query failed:", error.message)
    return NextResponse.json({ pits: [], materialTypes: materialTypes ?? [] })
  }

  // Published prices of other owners (explicit authorization only). This is
  // a permission read over publication_records (the existing publication
  // registry) — it copies no business fact; prices still come from pit_materials.
  // The publication must pass the SAME owner gate the public reader uses
  // (core/public-catalog/policy.ownerAccepted): organization_owner must be
  // exactly `pit:<pit_materials.pit_profile_id>` of the real price row.
  const publishedPriceIds = new Set<string>()
  const pitProfileByMaterialId = new Map(
    (pitMaterials ?? []).map((pm) => [String(pm.id), String(pm.pit_profile_id)]),
  )
  if (!isPlatform) {
    const nowIso = new Date().toISOString()
    const { data: pubs } = await db
      .from("publication_records")
      .select("source_table, source_record_id, organization_owner, status, expires_at, published_at, allowed_public_fields")
      .eq("source_table", "pit_materials")
      .eq("status", "published")
    for (const pub of pubs ?? []) {
      const row = pub as unknown as {
        source_record_id?: string | null
        organization_owner?: string | null
        expires_at?: string | null
        published_at?: string | null
        allowed_public_fields?: string[] | null
      }
      if (!row.source_record_id || !row.published_at) continue
      if (row.expires_at && String(row.expires_at) < nowIso) continue
      const realPitId = pitProfileByMaterialId.get(String(row.source_record_id))
      if (!realPitId || row.organization_owner !== `pit:${realPitId}`) continue
      const fields = Array.isArray(row.allowed_public_fields) ? row.allowed_public_fields : []
      if (!fields.includes("price")) continue
      publishedPriceIds.add(String(row.source_record_id))
    }
  }

  // Private view helper: platform sees all; an owner sees own pits; everyone
  // else sees a pit row only through its published price rows (below).
  const canSeePitPrivate = (p: { user_id?: string | null }) =>
    isPlatform || (Boolean(p.user_id) && String(p.user_id) === actorProfileId)
  const pitOwnerById = new Map((pits ?? []).map((p) => [String(p.id), (p as unknown as { user_id?: string | null }).user_id ?? null]))
  const materialNameById = new Map((materialTypes ?? []).map((m) => [m.id, m.name]))

  const materialsByPit = new Map<string, { id: string; material_type_id: string; name: string; price: number }[]>()
  for (const pm of pitMaterials ?? []) {
    const name = materialNameById.get(pm.material_type_id)
    if (!name) continue
    if (!isPlatform) {
      const ownerId = pitOwnerById.get(String(pm.pit_profile_id))
      const ownPit = Boolean(ownerId) && String(ownerId) === actorProfileId
      if (!ownPit && !publishedPriceIds.has(String(pm.id))) continue
    }
    const list = materialsByPit.get(pm.pit_profile_id) ?? []
    list.push({ id: pm.id, material_type_id: pm.material_type_id, name, price: Number(pm.price) })
    materialsByPit.set(pm.pit_profile_id, list)
  }

  // One parser, shared with the public reader (core/public-catalog/geography)
  // — the control room and the public table can never disagree on จังหวัด.
  // Non-platform, non-owner pits are included only when they carry at least
  // one explicitly published price — and then only as that published listing
  // (name/material/price of the published row); private fields (address,
  // coordinates, line_user_id) are withheld from other owners' pits.
  const result = (pits ?? []).flatMap((p) => {
    const privateOk = canSeePitPrivate(p as unknown as { user_id?: string | null })
    const mats = materialsByPit.get(p.id) ?? []
    if (!privateOk && mats.length === 0) return []
    return [{
      id: p.id,
      name: p.pit_name,
      address: privateOk ? p.address : null,
      province: parseAreaFromAddress(privateOk ? p.address : null).province,
      lat: privateOk && p.latitude && Number(p.latitude) !== 0 ? Number(p.latitude) : null,
      lng: privateOk && p.longitude && Number(p.longitude) !== 0 ? Number(p.longitude) : null,
      materials: mats,
      active: !p.deleted_at,
      line_user_id: privateOk ? (p.line_user_id ?? null) : null,
    }]
  })

  return NextResponse.json({ pits: result, materialTypes: materialTypes ?? [] })
}
