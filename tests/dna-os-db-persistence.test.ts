import { describe, expect, it, vi, beforeEach } from "vitest"

vi.hoisted(() => {
  const { execSync } = require("node:child_process")
  const env = execSync(`docker inspect supabase_storage_dnaos-clean-v2 --format '{{range .Config.Env}}{{println .}}{{end}}'`, { encoding: "utf8" })
  function envValue(key: string): string {
    const line = env.split("\n").find((e: string) => e.startsWith(`${key}=`))
    if (!line) throw new Error(`MISSING_${key}`)
    return line.slice(key.length + 1).trim()
  }
  process.env.NEXT_PUBLIC_SUPABASE_URL = "http://127.0.0.1:55421"
  process.env.SUPABASE_SERVICE_ROLE_KEY = envValue("SERVICE_KEY")
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = envValue("ANON_KEY")
})

import {
  persistResultToDb,
  retrieveResultFromDb,
  checkIdempotencyFromDb,
  submitAndExecuteIntent,
} from "@/core/runtime/engine"
import { runWithDataScope } from "@/core/authority/data-scope-context"
import { organizationDataScope } from "@/core/authority/data-scope"
import "@/engines"

describe("DNA OS DB Persistence and Restart Recovery", () => {
  it("persists result to DB and retrieves by reference", async () => {
    const resultRef = `db-result-${Date.now()}`
    const tenantRef = `tenant-db-${Date.now()}`

    const dbRef = await persistResultToDb(
      resultRef,
      tenantRef,
      "business.business.calculatePrice",
      "system",
      true,
      { sellingPrice: 1530, trips: 2 },
      undefined,
      `idem-${resultRef}`,
    )
    expect(dbRef).not.toBeNull()

    // Retrieve from DB
    const retrieved = await retrieveResultFromDb(dbRef!, tenantRef)
    expect(retrieved).not.toBeNull()
    expect(retrieved!.data).toMatchObject({ sellingPrice: 1530 })
    expect(retrieved!.status).toBe("succeeded")
  })

  it("enforces tenant isolation on DB retrieval", async () => {
    const resultRef = `db-iso-${Date.now()}`
    const tenantA = `tenant-iso-a-${Date.now()}`
    const tenantB = `tenant-iso-b-${Date.now()}`

    const dbRef = await persistResultToDb(
      resultRef,
      tenantA,
      "business.business.calculatePrice",
      "system",
      true,
      { secret: "data" },
    )
    expect(dbRef).not.toBeNull()

    // Tenant B cannot retrieve
    const retrieved = await retrieveResultFromDb(dbRef!, tenantB)
    expect(retrieved).toBeNull()
  })

  it("idempotency check from DB", async () => {
    const key = `idem-db-${Date.now()}`
    const resultRef = `db-idem-${Date.now()}`
    const tenantRef = `tenant-idem-${Date.now()}`

    await persistResultToDb(
      resultRef,
      tenantRef,
      "business.business.calculatePrice",
      "system",
      true,
      { value: 42 },
      undefined,
      key,
    )

    const existing = await checkIdempotencyFromDb(key)
    expect(existing).not.toBeNull()
  })

  it("full execution cycle persists to DB", async () => {
    const tenantRef = `tenant-full-${Date.now()}`
    const intent = {
      intentId: `intent-full-${Date.now()}`,
      capabilityRef: "business.business.calculatePrice",
      dataRefs: [],
      tenantRef,
      actorRef: "system",
      authorizationScope: ["read:config", "write:result"],
      idempotencyKey: `idem-full-${Date.now()}`,
      args: { distance_km: 10, quantity: 5, material_price: 100 },
    }

    const scope = organizationDataScope({ profileId: "system", organizationIds: [tenantRef] })
    const instruction = await runWithDataScope(scope, () => submitAndExecuteIntent(intent as any))
    expect(instruction).not.toBeNull()
    expect(instruction!.state).toBe("completed")
    expect(instruction!.resultRef).toBeDefined()

    // Retrieve from DB (simulating restart)
    const retrieved = await retrieveResultFromDb(instruction!.resultRef!, tenantRef)
    expect(retrieved).not.toBeNull()
    expect(retrieved!.status).toBe("succeeded")
    expect(instruction!.resultRef).toMatch(/^[0-9a-f-]{36}$/)
  })

  it("rejects unauthorized execution of business command", async () => {
    const tenantRef = `tenant-unauth-${Date.now()}`
    const intent = {
      intentId: `intent-unauth-${Date.now()}`,
      capabilityRef: "business.business.calculatePrice",
      dataRefs: [],
      tenantRef,
      actorRef: "system",
      authorizationScope: ["read:config", "write:result"],
      idempotencyKey: `idem-unauth-${Date.now()}`,
      args: { distance_km: 10, quantity: 5, material_price: 100 },
    }

    // No trusted data scope -> authority gate blocks execution.
    const instruction = await submitAndExecuteIntent(intent as any)
    expect(instruction).not.toBeNull()
    expect(instruction!.state).not.toBe("completed")
  })
})
