import type { BusinessDataChange, NormalizedCompanySnapshot } from "./types"

const TRACKED_FIELDS: Array<{
  key: keyof NormalizedCompanySnapshot
  severity: BusinessDataChange["severity"]
}> = [
  { key: "name_th", severity: "HIGH" },
  { key: "name_en", severity: "MEDIUM" },
  { key: "entity_type_text", severity: "MEDIUM" },
  { key: "registration_status_code", severity: "HIGH" },
  { key: "registration_status_text", severity: "MEDIUM" },
  { key: "registered_address", severity: "HIGH" },
  { key: "province_code", severity: "MEDIUM" },
  { key: "province_name", severity: "MEDIUM" },
  { key: "district_code", severity: "LOW" },
  { key: "district_name", severity: "LOW" },
  { key: "subdistrict_code", severity: "LOW" },
  { key: "subdistrict_name", severity: "LOW" },
  { key: "objective_code", severity: "MEDIUM" },
  { key: "objective_th", severity: "MEDIUM" },
  { key: "objective_en", severity: "LOW" },
  { key: "registered_capital", severity: "HIGH" },
  { key: "paid_up_capital", severity: "HIGH" },
  { key: "registration_date", severity: "HIGH" },
  { key: "branch_name", severity: "LOW" },
  { key: "security_symbol", severity: "HIGH" },
]

function comparable(value: unknown): string {
  return JSON.stringify(value ?? null)
}

export function detectChanges(
  previous: Record<string, unknown> | null,
  next: NormalizedCompanySnapshot,
): BusinessDataChange[] {
  if (!previous) return []
  const changes: BusinessDataChange[] = []
  for (const field of TRACKED_FIELDS) {
    const oldValue = previous[field.key] ?? null
    const newValue = next[field.key] ?? null
    if (comparable(oldValue) !== comparable(newValue)) {
      changes.push({
        field_name: String(field.key),
        old_value: oldValue,
        new_value: newValue,
        severity: field.severity,
        change_type: field.key === "registration_status_code" ? "STATUS_CHANGED" : "FIELD_CHANGED",
      })
    }
  }
  return changes
}

const CONFLICT_FIELDS: Array<keyof NormalizedCompanySnapshot> = [
  "name_th",
  "registration_status_code",
  "registered_address",
  "registered_capital",
]

export function detectCrossSourceConflict(
  previous: Record<string, unknown>,
  previousSourceCode: string,
  next: NormalizedCompanySnapshot,
): string[] {
  if (previousSourceCode === next.source_code) return []
  const reasons: string[] = []
  for (const field of CONFLICT_FIELDS) {
    const oldValue = previous[field] ?? null
    const newValue = next[field] ?? null
    if (comparable(oldValue) !== comparable(newValue)) {
      reasons.push(`CROSS_SOURCE_CONFLICT:${String(field)}`)
    }
  }
  return reasons
}
