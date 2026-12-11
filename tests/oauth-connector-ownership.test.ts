import type { SupabaseClient } from "@supabase/supabase-js"
import { describe, expect, it, vi } from "vitest"
import { canManageOAuthConnector } from "@/engines/connect/platformAccounts"

function registry(owner: string | null | undefined, error: object | null = null) {
  const from = vi.fn(() => ({
    select: () => ({
      eq: (column: string, ref: string) => {
        expect(column).toBe("credential_ref")
        expect(ref).toBe("connectors:example:secret")
        return {
          maybeSingle: async () => ({
            data: owner === undefined ? null : { owner_user_id: owner },
            error,
          }),
        }
      },
    }),
  }))
  return { from } as unknown as SupabaseClient
}

describe("OAuth Connector ownership", () => {
  const platform = { slug: "example", config: {} }
  const account = { slug: "example", config: { app_connector_id: "oauth-app", owner_user_id: "owner" } }

  it("accepts its registry owner without admin and rejects a different admin", async () => {
    expect(await canManageOAuthConnector(registry("owner"), account, "owner", false)).toBe(true)
    expect(await canManageOAuthConnector(registry("owner"), account, "other", true)).toBe(false)
    expect(await canManageOAuthConnector(registry("owner"), platform, "other", true)).toBe(false)
  })

  it("fails closed for a missing account link, inconsistent owner, or read error", async () => {
    expect(await canManageOAuthConnector(registry(undefined), account, "owner", true)).toBe(false)
    expect(await canManageOAuthConnector(registry("other"), account, "other", true)).toBe(false)
    expect(await canManageOAuthConnector(registry(undefined, { code: "42501" }), platform, "owner", true)).toBe(false)
  })

  it("keeps the existing platform admin rule", async () => {
    expect(await canManageOAuthConnector(registry(undefined), platform, "admin", true)).toBe(true)
    expect(await canManageOAuthConnector(registry(null), platform, "admin", true)).toBe(true)
    expect(await canManageOAuthConnector(registry(undefined), platform, "regular", false)).toBe(false)
  })
})
