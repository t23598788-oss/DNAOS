import { supabaseAdmin as supabase } from "@/services/supabase/queries";
import { audit, type AuditTrail } from "@/core/config-loader";

export interface DistanceInput {
  from_lat: number;
  from_lng: number;
  to_lat: number;
  to_lng: number;
}

export interface DistanceResult {
  distance_km: number;
  nearest_pit?: { id: string; name: string; distance_km: number };
  audit: AuditTrail;
}

export function haversine(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function calcDistance(input: DistanceInput): Promise<DistanceResult> {
  // No minimum-distance floor (owner, 2026-07-24): "ไม่มีขั้นต่ำระยะทาง...
  // จะวิ่งกิโลเดียวก็ราคานี้อยู่แล้ว" — the real cost is always
  // fuel(real distance) + material + driver wage, even for a 1km job.
  // A floor here would silently overcharge every short-haul trip.
  const km = haversine(input.from_lat, input.from_lng, input.to_lat, input.to_lng);
  const distance_km = parseFloat(km.toFixed(2));

  return {
    distance_km,
    audit: audit("distance", input, { formula: "haversine, no minimum floor" }, { distance_km }),
  };
}

export async function findNearestPit(lat: number, lng: number, materialTypeId?: string): Promise<DistanceResult> {
  let query = supabase()
    .from("pit_profiles")
    .select("id, pit_name, latitude, longitude")
    .is("deleted_at", null)
    .not("latitude", "is", null)
    .not("longitude", "is", null);

  if (materialTypeId) {
    const { data: mats, error } = await supabase()
      .from("pit_materials")
      .select("pit_profile_id")
      .eq("material_type_id", materialTypeId)
      .is("deleted_at", null);
    if (error) throw new Error("distance.findNearestPit: " + error.message);
    const pitIds = (mats ?? []).map(m => m.pit_profile_id);
    if (!pitIds.length) {
      return {
        distance_km: 0,
        audit: audit("distance.nearest_pit", { lat, lng, materialTypeId }, { formula: "haversine, no minimum floor" }, { pits_checked: 0 }),
      };
    }
    query = query.in("id", pitIds);
  }

  const { data: pits, error } = await query;
  if (error) throw new Error(`distance.findNearestPit: ${error.message}`);

  let closest: { id: string; name: string; input: DistanceInput } | undefined;
  let minDist = Infinity;

  for (const pit of pits ?? []) {
    const input = { from_lat: lat, from_lng: lng, to_lat: parseFloat(pit.latitude), to_lng: parseFloat(pit.longitude) };
    const d = haversine(input.from_lat, input.from_lng, input.to_lat, input.to_lng);
    if (d < minDist) {
      minDist = d;
      closest = { id: pit.id, name: pit.pit_name, input };
    }
  }

  let nearest: DistanceResult["nearest_pit"];
  if (closest) {
    const { distance_km } = await calcDistance(closest.input);
    nearest = { id: closest.id, name: closest.name, distance_km };
  }

  return {
    distance_km: nearest?.distance_km ?? 0,
    nearest_pit: nearest,
    audit: audit("distance.nearest_pit", { lat, lng, materialTypeId }, { formula: "haversine, no minimum floor" }, { nearest, pits_checked: pits?.length ?? 0 }),
  };
}
