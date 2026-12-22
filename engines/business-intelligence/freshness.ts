import type { EntityRow } from "./types"

export type FreshnessStatus = "FRESH" | "STALE" | "EXPIRED" | "NOT_CHECKED"

export interface FreshnessInfo {
  status: FreshnessStatus
  label_th: string
  age_hours: number | null
  checked_at: string | null
  stale_after_hours: number
  expired_after_hours: number
}

export type EntityWithFreshness = EntityRow & { freshness: FreshnessInfo }

const FRESH_HOURS = (() => {
  const value = Number(process.env.BI_FRESHNESS_FRESH_HOURS)
  return Number.isFinite(value) && value > 0 ? value : 24
})()
const STALE_DAYS = (() => {
  const value = Number(process.env.BI_FRESHNESS_STALE_DAYS)
  return Number.isFinite(value) && value > 0 ? value : 30
})()
const STALE_HOURS = FRESH_HOURS * 30
const EXPIRED_HOURS = STALE_DAYS * 24

export function describeFreshness(latestFetchedAt: string | null | undefined, nowMs = Date.now()): FreshnessInfo {
  const parsed = latestFetchedAt ? Date.parse(latestFetchedAt) : Number.NaN
  if (!Number.isFinite(parsed)) {
    return {
      status: "NOT_CHECKED",
      label_th: "ยังไม่เคยตรวจข้อมูลจากต้นทาง",
      age_hours: null,
      checked_at: latestFetchedAt ?? null,
      stale_after_hours: FRESH_HOURS,
      expired_after_hours: EXPIRED_HOURS,
    }
  }
  const ageHours = Math.max(0, (nowMs - parsed) / 3_600_000)
  if (ageHours <= FRESH_HOURS) {
    return {
      status: "FRESH",
      label_th: "ข้อมูลตรวจล่าสุดแล้ว",
      age_hours: Number(ageHours.toFixed(2)),
      checked_at: latestFetchedAt!,
      stale_after_hours: FRESH_HOURS,
      expired_after_hours: EXPIRED_HOURS,
    }
  }
  if (ageHours <= EXPIRED_HOURS) {
    return {
      status: "STALE",
      label_th: "ข้อมูลยังไม่หมดอายุ แต่ไม่ได้ตรวจมานานกว่า 24 ชั่วโมง",
      age_hours: Number(ageHours.toFixed(2)),
      checked_at: latestFetchedAt!,
      stale_after_hours: FRESH_HOURS,
      expired_after_hours: EXPIRED_HOURS,
    }
  }
  return {
    status: "EXPIRED",
    label_th: "ข้อมูลอาจไม่เป็นปัจจุบัน ไม่ได้ตรวจจากต้นทางมานานกว่า 30 วัน",
    age_hours: Number(ageHours.toFixed(2)),
    checked_at: latestFetchedAt!,
    stale_after_hours: STALE_HOURS,
    expired_after_hours: EXPIRED_HOURS,
  }
}

export function withFreshness(entity: EntityRow, nowMs = Date.now()): EntityWithFreshness {
  return { ...entity, freshness: describeFreshness(entity.latest_fetched_at, nowMs) }
}
