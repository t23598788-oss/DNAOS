import { describe, expect, it } from "vitest"
import { deriveRegistrationStatus, normalizeRegistrationNumber } from "@/engines/business-intelligence/normalize"
import { detectChanges } from "@/engines/business-intelligence/changeDetection"
import type { NormalizedCompanySnapshot } from "@/engines/business-intelligence/types"

describe("deriveRegistrationStatus — real DBD codes, no default ACTIVE", () => {
  it("returns ACTIVE only when source text says still operating", () => {
    expect(deriveRegistrationStatus("ยังดำเนินกิจการอยู่")).toBe("ACTIVE")
  })
  it("returns DISSOLVED for completed liquidation", () => {
    expect(deriveRegistrationStatus("เสร็จการชำระบัญชี")).toBe("DISSOLVED")
  })
  it("returns DISSOLVED for dissolved (เลิก)", () => {
    expect(deriveRegistrationStatus("เลิก")).toBe("DISSOLVED")
  })
  it("returns LIQUIDATING when in-progress liquidation", () => {
    expect(deriveRegistrationStatus("อยู่ระหว่างการชำระบัญชี")).toBe("LIQUIDATING")
  })
  it("returns MERGED for merged (ควบ)", () => {
    expect(deriveRegistrationStatus("ควบ")).toBe("MERGED")
  })
  it("returns UNKNOWN for null (no default ACTIVE)", () => {
    expect(deriveRegistrationStatus(null)).toBe("UNKNOWN")
  })
  it("returns UNKNOWN for abandoned (ร้าง)", () => {
    expect(deriveRegistrationStatus("ร้าง")).toBe("UNKNOWN")
  })
  it("returns UNKNOWN for bankruptcy (ล้มละลาย)", () => {
    expect(deriveRegistrationStatus("ล้มละลาย")).toBe("UNKNOWN")
  })
  it("returns UNKNOWN for unknown text", () => {
    expect(deriveRegistrationStatus("foo")).toBe("UNKNOWN")
  })
  it("normalizeRegistrationNumber validates 13 digits", () => {
    expect(normalizeRegistrationNumber("0405569002851")).toBe("0405569002851")
    expect(normalizeRegistrationNumber("123")).toBeNull()
    expect(normalizeRegistrationNumber("04055-69002851")).toBe("0405569002851")
  })
})

describe("detectChanges — records differences without overwriting", () => {
  const base = {
    source_code: "OPEN_DBD",
    source_reference: "x",
    registration_number: "0000000000000",
    name_th: "A",
    name_en: null,
    entity_type: "JURISTIC",
    entity_type_text: "บจก",
    registration_status_code: "ACTIVE",
    registration_status_text: "ยังดำเนินกิจการอยู่",
    registered_address: "addr",
    province_code: "TH-40",
    province_name: "ขอนแก่น",
    district_code: null,
    district_name: null,
    subdistrict_code: null,
    subdistrict_name: null,
    objective_code: null,
    objective_th: null,
    objective_en: null,
    objectives: [],
    registered_capital: 1000000,
    paid_up_capital: null,
    registration_date: "2026-01-01",
    branch_name: null,
    security_symbol: null,
    financials: [],
    person_identity_verified: false,
    linking_authority_verified: false,
    raw_schema_version: "V1",
  } as unknown as NormalizedCompanySnapshot

  it("detects status change as STATUS_CHANGED", () => {
    const next = { ...base, registration_status_code: "DISSOLVED", registration_status_text: "เลิก" }
    const changes = detectChanges({ ...base } as Record<string, unknown>, next)
    const statusChange = changes.find((c) => c.field_name === "registration_status_code")
    expect(statusChange).toBeDefined()
    expect(statusChange!.change_type).toBe("STATUS_CHANGED")
    expect(statusChange!.severity).toBe("HIGH")
  })
  it("returns empty when no previous snapshot", () => {
    expect(detectChanges(null, base)).toEqual([])
  })
})