import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/supabase/queries", () => ({
  supabaseAdmin: () => null,
}))

import {
  executeCommand,
  registerCommand,
  hasConfirmationRequirement,
} from "@/core/runtime/engine"

const tenantRef = "tenant-f3-audit"
const validDocArgs = { document_type: "invoice", party_name: "test", net_amount: 100 }

describe("MISSION 03B — F3 Confirmation Gate", () => {
  it("F3-01: registry command requiring confirmation (document.create) without confirmed does not call handler", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 1 }))
    const command = "document.create"
    registerCommand(command, handler, { ok: true })

    expect(hasConfirmationRequirement(command)).toBe(true)

    const result = await executeCommand({
      version: 1,
      command,
      args: validDocArgs,
      tenantRef,
      actorRef: "audit",
    })

    expect(result.success).toBe(false)
    expect(result.error).toBe("confirmation required")
    expect(handler).not.toHaveBeenCalled()
  })

  it("F3-02: registry command requiring confirmation with confirmed executes handler", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 2 }))
    const command = "document.create"
    registerCommand(command, handler, { ok: true })

    const result = await executeCommand({
      version: 1,
      command,
      args: validDocArgs,
      tenantRef,
      actorRef: "audit",
      confirmed: true,
    })

    expect(result.success).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("F3-03: registry command not requiring confirmation (registry.load) works as before", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 3 }))
    const command = "registry.load"
    registerCommand(command, handler, { ok: true })

    expect(hasConfirmationRequirement(command)).toBe(false)

    const result = await executeCommand({
      version: 1,
      command,
      args: {},
      tenantRef,
      actorRef: "audit",
    })

    expect(result.success).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("F3-04: command absent from registry keeps backward-compat (no confirmation requirement)", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 4 }))
    const command = `audit.f3.legacy-${Date.now()}`
    registerCommand(command, handler, { ok: true })

    expect(hasConfirmationRequirement(command)).toBe(false)

    const result = await executeCommand({
      version: 1,
      command,
      args: {},
      tenantRef,
      actorRef: "audit",
    })

    expect(result.success).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
