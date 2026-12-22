import { NextRequest, NextResponse } from "next/server"
import { beforeEach, describe, expect, it, vi } from "vitest"

const { requireAuth, supabaseAdmin, listOwnedLineAccounts } = vi.hoisted(() => ({
  requireAuth: vi.fn(),
  supabaseAdmin: vi.fn(),
  listOwnedLineAccounts: vi.fn(),
}))
vi.mock("@/core/auth/requireAuth", () => ({ requireAuth }))
vi.mock("@/core/auth/session", () => ({ ANY_AUTHENTICATED: [], getAccessToken: vi.fn() }))
vi.mock("@/services/supabase/queries", () => ({ supabaseAdmin }))
vi.mock("@/engines/connect/contactState", () => ({ listOwnedLineAccounts }))

import * as settings from "@/app/api/account/settings/route"
import * as registryConnect from "@/app/api/account/company-registry/connect/route"
import { GET as accountData } from "@/app/api/workspace/account-data/route"

type Row = Record<string, unknown>

function authenticate(id: string) {
  requireAuth.mockResolvedValue({ id, canonicalProfileId: id, resolvedBy: "id", emailConfirmed: true })
}

function fixtures() {
  const rows: Record<string, Row[]> = {
    identities: [{ auth_user_id: "A", identity_id: "identity-a", display_name: "A", email: "a@example.com" }, { auth_user_id: "B", identity_id: "identity-b" }],
    companies: [
      { id: "company-a", type: "REGISTERED", owner_user_id: "A", organization_id: "shared-org", name: "Company A", tax_id: "1111111111111", address: "A address", email: "a@example.com", phone: "001" },
      { id: "company-b", type: "REGISTERED", owner_user_id: "B", organization_id: "shared-org", name: "Company B", tax_id: null, address: null, email: null, phone: null },
    ],
    business_profiles: [
      { id: "profile-a", company_id: "company-a", company_name: "Company A", legal_status: "PENDING", verified_status: false, entity_type: "INDIVIDUAL" },
      { id: "profile-b", company_id: "company-b", company_name: "Company B", legal_status: "PENDING", verified_status: false, entity_type: "INDIVIDUAL" },
    ],
    conversations: [
      { id: "conversation-a", owner_user_id: "A", external_account_id: "channel-a" },
      { id: "conversation-b", owner_user_id: "B", external_account_id: "channel-a" },
    ],
    messages: [
      { id: "message-a", provider: "line", conversation_id: "conversation-a" },
      { id: "message-b", provider: "line", conversation_id: "conversation-b" },
    ],
    message_attachments: [
      { message_id: "message-a", storage_path: "a.pdf", size_bytes: 27 },
      { message_id: "message-b", storage_path: "b.pdf", size_bytes: 81 },
      { message_id: null, storage_path: "unattributed.pdf", size_bytes: 900 },
    ],
    line_events: [{ id: "event-a", "extracted->>channel_destination": "channel-a" }],
    receipt_documents: [
      { line_event_id: "event-a", vendor_name: "A slip" },
      { line_event_id: null, vendor_name: "Unattributed slip" },
    ],
  }
  const writes: Array<{ table: string; values: Row }> = []
  const from = vi.fn((table: string) => {
    let matches = rows[table] ?? []
    let update: Row | undefined
    function result(single: boolean) {
      if (update) {
        if (!matches.length) return { data: null, error: null }
        for (const row of matches) Object.assign(row, update)
        writes.push({ table, values: update })
      }
      return { data: single ? matches[0] ?? null : matches, error: null }
    }
    const query = {
      select: (_columns: string, options?: { count?: string }) => {
        if (options?.count) throw new Error("Account data must never query global totals")
        return query
      },
      eq: (key: string, value: unknown) => { matches = matches.filter(row => row[key] === value); return query },
      is: (key: string, value: unknown) => query.eq(key, value),
      in: (key: string, values: unknown[]) => { matches = matches.filter(row => values.includes(row[key])); return query },
      order: () => query,
      limit: () => query,
      update: (values: Row) => { update = values; return query },
      maybeSingle: async () => result(true),
      then: <T,>(resolve: (value: ReturnType<typeof result>) => T) => Promise.resolve(resolve(result(false))),
    }
    return query
  })
  supabaseAdmin.mockReturnValue({
    from,
    rpc: async () => ({ data: [], error: null }),
    auth: { admin: { updateUserById: vi.fn(async () => ({ data: {}, error: null })) } },
  })
  listOwnedLineAccounts.mockImplementation(async (_db, id: string) =>
    id === "A" ? [{ externalAccountId: "channel-a" }] : [])
  return { rows, writes }
}

function patch(body: Row) {
  return settings.PATCH(new NextRequest("https://dnaos.dev/api/account/settings", {
    method: "PATCH",
    headers: { Origin: "https://dnaos.dev", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }))
}

function connect(body: Row) {
  return registryConnect.POST(new NextRequest("https://dnaos.dev/api/account/company-registry/connect", {
    method: "POST",
    headers: { Origin: "https://dnaos.dev", "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }))
}

beforeEach(() => {
  vi.resetAllMocks()
  delete process.env.DBD_BDEX_API_BASE_URL
  delete process.env.DBD_BDEX_API_KEY
})

describe("account boundaries", () => {
  it("checks authentication before consulting account data", async () => {
    requireAuth.mockImplementation(async () => new NextResponse(null, { status: 401 }))
    expect((await settings.GET()).status).toBe(401)
    expect((await accountData()).status).toBe(401)
    expect(supabaseAdmin).not.toHaveBeenCalled()
  })

  it("requires verified canonical identity for both handlers", async () => {
    requireAuth.mockResolvedValue({ id: "A", canonicalProfileId: "A", resolvedBy: "id", emailConfirmed: false })
    expect((await settings.GET()).status).toBe(403)
    expect((await accountData()).status).toBe(403)
    expect(supabaseAdmin).not.toHaveBeenCalled()
  })

  it("returns only owned companies and validates ownership before contact updates even in a shared organization", async () => {
    const { rows, writes } = fixtures()
    rows.business_profiles[0] = { ...rows.business_profiles[0], channel_origin: "HUMAN_CONFIRMED" }
    authenticate("A")
    const response = await settings.GET()
    expect(response.headers.get("cache-control")).toBe("private, no-store")
    const data = await response.json()
    expect(data.companies.map((row: Row) => row.id)).toEqual(["company-a"])
    expect(data.company_legal_identity.map((row: Row) => row.company_id)).toEqual(["company-a"])
    expect((await patch({ company_id: "company-b", contactPhone: "123", display_name: "example" })).status).toBe(403)
    expect(writes).toHaveLength(0)
  })

  it("classifies registered scope by REGISTERED type or complete official evidence, not DBD claims", async () => {
    const { rows, writes } = fixtures()
    const officialSnapshot = {
      provider: "DBD_BDEX",
      source_reference: "DBD/REF/OFFICIAL",
      verified_at: "2026-12-15T00:00:00.000Z",
      company: { name: "Official Legacy", registration_number: "REG-OFFICIAL", entity_type: "JURISTIC", tax_id: "1111111111111", registered_address: "Official Address" },
      person_identity: { verified: true, evidence_ref: "PERSON-OFFICIAL" },
      linking_authority: { verified: true, evidence_ref: "AUTHORITY-OFFICIAL" },
    }
    rows.companies.push(
      { id: "company-legacy-claim", type: "CUSTOMER", owner_user_id: "A", organization_id: "shared-org", name: "Legacy Claim", tax_id: null, address: null, email: null, phone: null },
      { id: "company-legacy-official", type: "CUSTOMER", owner_user_id: "A", organization_id: "shared-org", name: "Official Legacy", tax_id: null, address: null, email: null, phone: null },
      { id: "company-partner-dbd", type: "SUPPLIER", owner_user_id: "A", organization_id: "shared-org", name: "Partner DBD", tax_id: null, address: null, email: null, phone: null },
    )
    rows.business_profiles.push(
      { id: "profile-legacy-claim", company_id: "company-legacy-claim", company_name: "Legacy Claim", legal_status: "PENDING", verified_status: false, channel_origin: "HUMAN_CONFIRMED", commercial_registration_no: "LEGACY-REG-1" },
      { id: "profile-legacy-official", company_id: "company-legacy-official", company_name: "Official Legacy", legal_status: "VERIFIED", verified_status: true, channel_origin: "HUMAN_CONFIRMED", registry_source_reference: "DBD/REF/OFFICIAL", registry_snapshot: officialSnapshot, registry_verified_at: "2026-12-15T00:00:00.000Z" },
      { id: "profile-partner-dbd", company_id: "company-partner-dbd", company_name: "Partner DBD", legal_status: "VERIFIED", verified_status: true, channel_origin: "HUMAN_CONFIRMED", commercial_registration_no: "PARTNER-REG-1", registry_source_reference: "DBD/REF/PARTNER", registry_snapshot: { provider: "OPEN_DBD", source_reference: "DBD/REF/PARTNER", verified_at: "2026-12-15T00:00:00.000Z", company: { name: "Partner DBD", registration_number: "PARTNER-REG-1" } }, registry_verified_at: "2026-12-15T00:00:00.000Z" },
    )
    authenticate("A")
    const data = await (await settings.GET()).json()
    expect(data.companies.map((row: Row) => row.id)).toEqual(["company-a", "company-legacy-official"])
    expect(data.companies[0]).toMatchObject({ registration_status: "REGISTERED" })
    expect(data.company_legal_identity.map((row: Row) => row.company_id)).toEqual(["company-a", "company-legacy-official"])
    expect(data.company_legal_identity[0]).toMatchObject({ registration_status: "REGISTERED", verification_status: "UNVERIFIED" })
    expect(data.company_legal_identity[1]).toMatchObject({ registration_status: "REGISTERED", verification_status: "VERIFIED", is_read_only: true })
    expect(data.legacy_unverified_companies.map((row: Row) => row.id).sort()).toEqual(["company-legacy-claim", "company-partner-dbd"])
    expect(data.legacy_unverified_companies.every((row: Row) => row.registration_status === "UNVERIFIED")).toBe(true)

    expect((await patch({ company_id: "company-legacy-claim", contactPhone: "123" })).status).toBe(403)
    expect((await patch({ company_id: "company-partner-dbd", contactPhone: "123" })).status).toBe(403)
    expect((await patch({ company_id: "company-legacy-official", registeredName: "Overwrite Official" })).status).toBe(400)
    expect(writes).toHaveLength(0)
    expect(rows.companies.find((row) => row.id === "company-legacy-claim")).toMatchObject({ type: "CUSTOMER", name: "Legacy Claim" })
    expect(rows.companies.find((row) => row.id === "company-partner-dbd")).toMatchObject({ type: "SUPPLIER", name: "Partner DBD" })
    expect(rows.business_profiles.find((row) => row.id === "profile-partner-dbd")?.channel_origin).toBe("HUMAN_CONFIRMED")
  })

  it("checks every profile when an owned company has multiple profiles", async () => {
    const { rows } = fixtures()
    const snapshot = {
      provider: "DBD_BDEX",
      source_reference: "DBD/REF/MULTI",
      verified_at: "2026-12-15T00:00:00.000Z",
      company: { name: "Multi Official", registration_number: "REG-MULTI", entity_type: "JURISTIC" },
      person_identity: { verified: true, evidence_ref: "PERSON-MULTI" },
      linking_authority: { verified: true, evidence_ref: "AUTHORITY-MULTI" },
    }
    rows.companies.push(
      { id: "company-multi", type: "CUSTOMER", owner_user_id: "A", organization_id: "shared-org", name: "Multi", tax_id: null, address: null, email: null, phone: null },
    )
    rows.business_profiles.push(
      { id: "profile-multi-claim", company_id: "company-multi", company_name: "Multi Claim", legal_status: "PENDING", verified_status: false, channel_origin: "HUMAN_CONFIRMED", commercial_registration_no: "CLAIM-MULTI" },
      { id: "profile-multi-official", company_id: "company-multi", company_name: "Multi Official", legal_status: "VERIFIED", verified_status: true, registry_source_reference: "DBD/REF/MULTI", registry_snapshot: snapshot, registry_verified_at: "2026-12-15T00:00:00.000Z" },
    )
    authenticate("A")
    const data = await (await settings.GET()).json()
    expect(data.companies.map((row: Row) => row.id)).toContain("company-multi")
    expect(data.company_legal_identity.find((row: Row) => row.company_id === "company-multi")).toMatchObject({
      registration_status: "REGISTERED",
      verification_status: "VERIFIED",
      is_read_only: true,
    })
    expect((await patch({ company_id: "company-multi", registeredName: "Overwrite Multi" })).status).toBe(400)
  })

  it("documents account identity and read-only legal identity truthfully", async () => {
    fixtures()
    authenticate("A")
    const data = await (await settings.GET()).json()
    expect(data.account_identity.display_name).toBe("A")
    expect(data.supported_fields.join(" ")).toContain("company_legal_identity")
    expect(data.supported_fields.join(" ")).toContain("PENDING claims only")
    expect(data.unsupported_fields.join(" ")).toContain("official registry snapshot is read-only")
    expect(data.unsupported_fields.join(" ")).toContain("moved to Operations")
    expect(data.moved_to).toMatchObject({
      operations: "/account/operations",
      finance: "/account/finance",
      sites: "/account/sites",
      documents: "/workspace/account",
    })
  })

  it("marks legacy self-entered legal identity as UNVERIFIED, never auto-Verified", async () => {
    const { rows } = fixtures()
    rows.business_profiles[0] = {
      ...rows.business_profiles[0],
      channel_origin: "HUMAN_CONFIRMED",
      legal_status: "VERIFIED",
      verified_status: true,
      commercial_registration_no: "LEGACY-1",
    }
    authenticate("A")
    const data = await (await settings.GET()).json()
    expect(data.company_legal_identity[0]).toMatchObject({
      verification_status: "UNVERIFIED",
      source_reference: null,
      verified_at: null,
      snapshot: null,
      legacy_unverified: true,
      is_read_only: false,
    })
  })

  it("shows VERIFIED only when the snapshot proves both person identity and linking authority", async () => {
    const { rows } = fixtures()
    const snapshot = {
      provider: "DBD_BDEX",
      source_reference: "DBD/REF/1",
      verified_at: "2026-12-15T00:00:00.000Z",
      company: {
        name: "Official Company A", registration_number: "REG-1",
        entity_type: "JURISTIC", tax_id: "1111111111111", registered_address: "Official Address",
      },
      person_identity: { verified: true, evidence_ref: "PERSON-1" },
      linking_authority: { verified: true, evidence_ref: "AUTH-1" },
    }
    rows.business_profiles[0] = {
      ...rows.business_profiles[0],
      channel_origin: "HUMAN_CONFIRMED",
      legal_status: "VERIFIED",
      registry_source_reference: "DBD/REF/1",
      registry_snapshot: snapshot,
      registry_verified_at: "2026-12-15T00:00:00.000Z",
    }
    authenticate("A")
    const verified = await (await settings.GET()).json()
    expect(verified.company_legal_identity[0]).toMatchObject({
      verification_status: "VERIFIED",
      company_name: "Official Company A",
      registration_number: "REG-1",
      source_reference: "DBD/REF/1",
      person_identity_verified: true,
      linking_authority_verified: true,
      is_read_only: true,
    })

    rows.business_profiles[0] = {
      ...rows.business_profiles[0],
      registry_snapshot: { ...snapshot, linking_authority: { verified: false } },
    }
    const insufficient = await (await settings.GET()).json()
    expect(insufficient.company_legal_identity[0].verification_status).toBe("UNVERIFIED")
    expect(insufficient.company_legal_identity[0].linking_authority_verified).toBe(false)
  })

  it("saves unverified legal identity claims as PENDING on an owned company without granting VERIFIED", async () => {
    const { rows, writes } = fixtures()
    authenticate("A")
    const response = await patch({
      company_id: "company-a",
      registeredName: "My Pending Company",
      registrationNumber: "REG-PENDING-1",
      taxId: "1234567890123",
      registeredAddress: "Pending Address",
      businessType: "legal_entity",
    })
    expect(response.status).toBe(200)
    expect(rows.companies[0]).toMatchObject({
      name: "My Pending Company",
      tax_id: "1234567890123",
      address: "Pending Address",
    })
    expect(rows.business_profiles[0]).toMatchObject({
      company_name: "My Pending Company",
      entity_type: "JURISTIC",
      commercial_registration_no: "REG-PENDING-1",
      legal_status: "PENDING",
      verified_status: false,
      registry_source_reference: null,
      registry_snapshot: null,
      registry_verified_at: null,
    })
    expect(writes.map((write) => write.table)).toEqual(["business_profiles", "companies"])

    const readBack = await (await settings.GET()).json()
    expect(readBack.company_legal_identity[0]).toMatchObject({
      verification_status: "UNVERIFIED",
      is_read_only: false,
      source_reference: null,
    })
  })

  it("rejects invalid pending legal identity values before any write", async () => {
    const { writes } = fixtures()
    authenticate("A")
    for (const [body, code] of [
      [{ company_id: "company-a", taxId: "123" }, "TAX_ID_FORMAT_INVALID"],
      [{ company_id: "company-a", businessType: "company" }, "BUSINESS_TYPE_INVALID"],
      [{ company_id: "company-a", businessType: "JURISTIC" }, "REGISTRATION_NUMBER_REQUIRED"],
      [{ company_id: "company-a", registeredName: "   " }, "REGISTERED_NAME_INVALID"],
      [{ company_id: "company-a", registeredAddress: "x".repeat(501) }, "REGISTERED_ADDRESS_INVALID"],
      [{ company_id: "company-a", registeredName: 123 }, "INVALID_FIELD_TYPE:registeredName"],
    ] as Array<[Row, string]>) {
      const response = await patch(body)
      expect(response.status).toBe(400)
      expect((await response.json()).error).toBe(code)
    }
    expect(writes).toHaveLength(0)
  })

  it("rejects pending legal edits for another account's company before any write", async () => {
    const { writes } = fixtures()
    authenticate("A")
    const response = await patch({ company_id: "company-b", registeredName: "Other Company" })
    expect(response.status).toBe(403)
    expect((await response.json()).error).toBe("COMPANY_NOT_IN_SCOPE")
    expect(writes).toHaveLength(0)
  })

  it("keeps officially VERIFIED legal identity read-only and rejects overwrites", async () => {
    const { rows, writes } = fixtures()
    const snapshot = {
      provider: "DBD_BDEX",
      source_reference: "DBD/REF/1",
      verified_at: "2026-12-15T00:00:00.000Z",
      company: {
        name: "Official Company A", registration_number: "REG-1",
        entity_type: "JURISTIC", tax_id: "1111111111111", registered_address: "Official Address",
      },
      person_identity: { verified: true, evidence_ref: "PERSON-1" },
      linking_authority: { verified: true, evidence_ref: "AUTH-1" },
    }
    rows.business_profiles[0] = {
      ...rows.business_profiles[0],
      legal_status: "VERIFIED",
      verified_status: true,
      registry_source_reference: "DBD/REF/1",
      registry_snapshot: snapshot,
      registry_verified_at: "2026-12-15T00:00:00.000Z",
      entity_type: "JURISTIC",
      commercial_registration_no: "REG-1",
    }
    authenticate("A")
    for (const body of [
      { company_id: "company-a", registeredName: "Overwrite Name" },
      { company_id: "company-a", registrationNumber: "REG-OVERWRITE" },
      { company_id: "company-a", taxId: "1234567890123" },
      { company_id: "company-a", registeredAddress: "Overwrite Address" },
      { company_id: "company-a", businessType: "INDIVIDUAL" },
    ]) {
      const response = await patch(body)
      expect(response.status).toBe(400)
      expect((await response.json()).error).toBe("LEGAL_IDENTITY_READ_ONLY")
    }
    expect(writes).toHaveLength(0)
    expect(rows.companies[0].name).toBe("Company A")
    expect(rows.business_profiles[0].registry_source_reference).toBe("DBD/REF/1")
  })

  it("rejects fields moved to Operations/Finance/Sites or removed from Account Settings", async () => {
    const { writes } = fixtures()
    authenticate("A")
    const cases: Array<[Row, string]> = [
      [{ company_id: "company-a", businessCategory: "SERVICE_PROVIDER" }, "MOVED_TO_OPERATIONS"],
      [{ company_id: "company-a", bankAccounts: [{ bankName: "Bank", accountNumber: "000001", isPrimary: true, type: "receive" }] }, "MOVED_TO_FINANCE"],
      [{ company_id: "company-a", locations: [{ label: "site", address: "x", province: "p", district: "d", subdistrict: "s", postalCode: "10100" }] }, "MOVED_TO_SITES"],
      [{ company_id: "company-a", docSlots: [] }, "REMOVED_FROM_ACCOUNT_SETTINGS"],
    ]
    for (const [body, code] of cases) {
      const response = await patch(body)
      expect(response.status).toBe(400)
      expect((await response.json()).error).toBe(code)
    }
    expect(writes).toHaveLength(0)
  })

  it("keeps account identity and contact updates working", async () => {
    const { rows, writes } = fixtures()
    authenticate("A")
    const response = await patch({
      company_id: "company-a", display_name: "สมชาย ใจดี", contactEmail: "new@example.com", contactPhone: "0999999999",
    })
    expect(response.status).toBe(200)
    expect(rows.identities[0].display_name).toBe("สมชาย ใจดี")
    expect(rows.companies[0].email).toBe("new@example.com")
    expect(rows.companies[0].phone).toBe("0999999999")
    expect(writes.map((write) => write.table)).toEqual(["companies", "identities"])
  })

  it("blocks registry connect for another account's company before any provider call or write", async () => {
    const { writes } = fixtures()
    authenticate("A")
    const response = await connect({ company_id: "company-b", consent: true })
    expect(response.status).toBe(403)
    expect((await response.json()).error).toBe("COMPANY_NOT_IN_SCOPE")
    expect(writes).toHaveLength(0)
  })

  it("reports configured-provider limitation honestly without a mock success", async () => {
    const { writes } = fixtures()
    authenticate("A")
    const response = await connect({ company_id: "company-a", consent: true })
    expect(response.status).toBe(503)
    expect((await response.json()).error).toBe("REGISTRY_PROVIDER_NOT_CONFIGURED")
    expect(writes).toHaveLength(0)
  })

  it("counts only owned files and slips and removes global count fields", async () => {
    fixtures()
    authenticate("A")
    const a = await (await accountData()).json()
    authenticate("B")
    const b = await (await accountData()).json()
    expect(a.categories.find((item: Row) => item.key === "usage")).toMatchObject({ count: 1, bytes: 27 })
    expect(b.categories.find((item: Row) => item.key === "usage")).toMatchObject({ count: 1, bytes: 81 })
    expect(a.categories.find((item: Row) => item.key === "slips")).toMatchObject({ count: 1 })
    expect(b.categories.find((item: Row) => item.key === "slips")).toMatchObject({ count: 0 })
    for (const data of [a, b]) {
      expect(data.unverified.map((item: Row) => item.key)).toEqual(["storage-resources"])
    }
  })
})
