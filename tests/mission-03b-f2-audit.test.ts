import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/supabase/queries", () => ({
  supabaseAdmin: () => null,
}))

import {
  executeCommand,
  storeResult,
  recordIdempotency,
} from "@/core/runtime/engine"

async function run(
  key: string,
  tenantRef?: string,
) {
  return executeCommand({
    version: 1,
    command: "registry.load",
    args: {},
    traceId: `audit-${key}`,
    tenantRef,
    idempotencyKey: key,
  } as any)
}

describe("MISSION 03B — F2 Idempotency", () => {
  it("F2-01: successful same-account result", async () => {
    storeResult("f2-r1", "tenant-A", { value: 42 }, "succeeded")
    recordIdempotency("f2-k1", "f2-r1")

    const result = await run("f2-k1", "tenant-A")

    expect(result.success).toBe(true)
    expect(result.resultRef).toBe("f2-r1")
    expect(result.data).toEqual({ value: 42 })
  })

  it("F2-02: failed result must not report success", async () => {
    storeResult("f2-r2", "tenant-A", null, "failed", "TEST_FAILURE")
    recordIdempotency("f2-k2", "f2-r2")

    const result = await run("f2-k2", "tenant-A")

    expect(result.success).toBe(false)
  })

  it("F2-03: cross-account result must not be reused", async () => {
    storeResult("f2-r3", "tenant-A", { secret: "A" }, "succeeded")
    recordIdempotency("f2-k3", "f2-r3")

    const result = await run("f2-k3", "tenant-B")

    expect(result.data).toBeUndefined()
    expect(result.resultRef).not.toBe("f2-r3")
  })

  it("F2-04: missing result must not report success", async () => {
    recordIdempotency("f2-k4", "f2-missing")

    const result = await run("f2-k4", "tenant-A")

    expect(result.success).toBe(false)
  })

  it("F2-05: missing tenant must not reuse default result", async () => {
    storeResult("f2-r5", "default", { value: 99 }, "succeeded")
    recordIdempotency("f2-k5", "f2-r5")

    const result = await run("f2-k5")

    expect(result.success).toBe(false)
    expect(result.data).toBeUndefined()
  })
})
