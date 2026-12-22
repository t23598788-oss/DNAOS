import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/supabase/queries", () => ({
  supabaseAdmin: () => null,
}))

import {
  executeCommand,
  registerCommand,
  retrieveResult,
  getEventsByTrace,
  storeResult,
  hasOkStatusContract,
} from "@/core/runtime/engine"
import { getTrace } from "@/core/runtime/trace"

const tenantRef = "tenant-f1-audit"

async function run(
  name: string,
  handler: () => Promise<unknown>,
  contract?: { ok: true },
) {
  const command = `audit.f1.${name}`
  registerCommand(command, handler, contract)

  return executeCommand({
    version: 1,
    command,
    args: {},
    tenantRef,
    actorRef: "audit",
  })
}

describe("MISSION 03B — F1 Execution Result", () => {
  it("F1-01: successful handler", async () => {
    const result = await run("success", async () => ({
      ok: true,
      value: 42,
    }), { ok: true })

    expect(result.success).toBe(true)
  })

  it("F1-02: rejected handler must report failure", async () => {
    const result = await run("rejected", async () => ({
      ok: false,
      error: "TEST_BLOCKED",
    }), { ok: true })

    expect(result.success).toBe(false)
  })

  it("F1-03: exception must report failure", async () => {
    const result = await run("exception", async () => {
      throw new Error("TEST_EXCEPTION")
    })

    expect(result.success).toBe(false)
    expect(result.error).toBe("TEST_EXCEPTION")
  })

  it("F1-04: ordinary data remains successful", async () => {
    const result = await run("data", async () => ({
      quantity: 0,
      available: false,
    }))

    expect(result.success).toBe(true)
    expect(result.data).toEqual({
      quantity: 0,
      available: false,
    })
  })

  it("F1-05: stored status must reflect rejection", async () => {
    const result = await run("stored", async () => ({
      ok: false,
      error: "TEST_REJECTED",
    }), { ok: true })

    expect(result.resultRef).toBeDefined()

    const stored = retrieveResult(
      result.resultRef!,
      tenantRef,
    )

    expect(stored).not.toBeNull()
    expect(stored?.status).toBe("failed")
  })

  it("F1-06: contract handler ok:false preserves reason and aligns event/trace/stored", async () => {
    const result = await run("contract-rejected", async () => ({
      ok: false,
      reason: "TEST_REASON",
      block_reason: "TEST_BLOCK",
      error: "TEST_ERROR",
    }), { ok: true })

    expect(result.success).toBe(false)
    expect(result.error).toBe("TEST_ERROR")
    expect(result.data).toMatchObject({ ok: false, reason: "TEST_REASON" })

    const stored = retrieveResult(result.resultRef!, tenantRef)
    expect(stored?.status).toBe("failed")
    expect(stored?.error).toBe("TEST_ERROR")

    const events = getEventsByTrace(result.traceId)
    expect(events.some((e) => e.type === "command.failed")).toBe(true)
    const trace = getTrace(result.traceId)
    expect(trace?.status).toBe("failed")
  })

  it("F1-07: non-contract handler returning ok:false stays successful data", async () => {
    const result = await run("plain-ok-false", async () => ({
      ok: false,
      note: "ordinary payload",
    }))

    expect(result.success).toBe(true)
    expect(result.data).toEqual({ ok: false, note: "ordinary payload" })

    const stored = retrieveResult(result.resultRef!, tenantRef)
    expect(stored?.status).toBe("succeeded")
  })

  it("F1-08: idempotency retry of failed contract result does not become success", async () => {
    const cmd = `audit.f1.idem-${Date.now()}`
    registerCommand(cmd, async () => ({ ok: false, error: "IDEM_FAIL" }), { ok: true })

    const key = `f1-idem-key-${Date.now()}`
    const first = await executeCommand({
      version: 1,
      command: cmd,
      args: {},
      tenantRef,
      actorRef: "audit",
      idempotencyKey: key,
    })
    expect(first.success).toBe(false)

    const second = await executeCommand({
      version: 1,
      command: cmd,
      args: {},
      tenantRef,
      actorRef: "audit",
      idempotencyKey: key,
    })
    expect(second.success).toBe(false)
  })

  it("F1-09: re-registering same command without contract clears contract", async () => {
    const cmd = `audit.f1.clear-${Date.now()}`
    registerCommand(cmd, async () => ({ ok: false, error: "X" }), { ok: true })
    expect(hasOkStatusContract(cmd)).toBe(true)
    registerCommand(cmd, async () => ({ ok: false, error: "X" }))
    expect(hasOkStatusContract(cmd)).toBe(false)

    const res = await executeCommand({
      version: 1,
      command: cmd,
      args: {},
      tenantRef,
      actorRef: "audit",
    })
    expect(res.success).toBe(true)
    expect(res.data).toMatchObject({ ok: false, error: "X" })
  })

  it("F1-10: failed handler resultRef does not overwrite same-account stored result", async () => {
    const existingRef = `existing-same-${Date.now()}`
    storeResult(existingRef, tenantRef, { original: true }, "succeeded")

    const cmd = `audit.f1.overwrite-same-${Date.now()}`
    registerCommand(cmd, async () => ({ ok: false, error: "FAIL", resultRef: existingRef }), { ok: true })

    const res = await executeCommand({
      version: 1,
      command: cmd,
      args: {},
      tenantRef,
      actorRef: "audit",
    })

    expect(res.success).toBe(false)
    expect(res.resultRef).not.toBe(existingRef)

    const original = retrieveResult(existingRef, tenantRef)
    expect(original?.status).toBe("succeeded")
    expect(original?.data).toEqual({ original: true })
  })

  it("F1-11: failed handler resultRef does not overwrite other-account stored result", async () => {
    const otherTenant = "tenant-f1-other"
    const existingRef = `existing-other-${Date.now()}`
    storeResult(existingRef, otherTenant, { secret: true }, "succeeded")

    const cmd = `audit.f1.overwrite-other-${Date.now()}`
    registerCommand(cmd, async () => ({ ok: false, error: "FAIL", resultRef: existingRef }), { ok: true })

    const res = await executeCommand({
      version: 1,
      command: cmd,
      args: {},
      tenantRef,
      actorRef: "audit",
    })

    expect(res.success).toBe(false)
    expect(res.resultRef).not.toBe(existingRef)

    const original = retrieveResult(existingRef, otherTenant)
    expect(original?.status).toBe("succeeded")
    expect(original?.data).toEqual({ secret: true })
  })

  it("F1-12: failed contract result keeps data and reason and aligns all four parts", async () => {
    const result = await run("final-rejected", async () => ({
      ok: false,
      reason: "FINAL_REASON",
      block_reason: "FINAL_BLOCK",
      error: "FINAL_ERROR",
      payload: { n: 7 },
    }), { ok: true })

    expect(result.success).toBe(false)
    expect(result.error).toBe("FINAL_ERROR")
    expect(result.data).toMatchObject({ ok: false, reason: "FINAL_REASON", payload: { n: 7 } })

    const stored = retrieveResult(result.resultRef!, tenantRef)
    expect(stored?.status).toBe("failed")
    expect(stored?.error).toBe("FINAL_ERROR")
    expect(stored?.data).toMatchObject({ ok: false, block_reason: "FINAL_BLOCK" })

    const events = getEventsByTrace(result.traceId)
    expect(events.some((e) => e.type === "command.failed")).toBe(true)
    const trace = getTrace(result.traceId)
    expect(trace?.status).toBe("failed")
  })
})