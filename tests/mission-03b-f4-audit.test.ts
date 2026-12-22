import { describe, expect, it, vi } from "vitest"

vi.mock("@/services/supabase/queries", () => ({
  supabaseAdmin: () => null,
}))

import {
  executeCommand,
  registerCommand,
  hasAuthorityRequirement,
} from "@/core/runtime/engine"
import { runWithDataScope } from "@/core/authority/data-scope-context"
import { organizationDataScope, NO_DATA_SCOPE } from "@/core/authority/data-scope"

const tenantRef = "tenant-f4-audit"
const profileId = "profile-f4-001"

describe("MISSION 03B — F4 Authority Gate", () => {
  it("F4-01: authorized user runs the engine", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 1 }))
    const command = `audit.f4.authz-${Date.now()}`
    registerCommand(command, handler, { ok: true }, false, true)

    expect(hasAuthorityRequirement(command)).toBe(true)

    const scope = organizationDataScope({ profileId, organizationIds: [tenantRef] })
    const result = await runWithDataScope(scope, () =>
      executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId }),
    )

    expect(result.success).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)
  })

  it("F4-02: unauthorized user (no scope) does not run", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 2 }))
    const command = `audit.f4.unauth-${Date.now()}`
    registerCommand(command, handler, { ok: true }, false, true)

    const result = await executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId })

    expect(result.success).toBe(false)
    expect(handler).not.toHaveBeenCalled()
  })

  it("F4-03: no verifiable identity for authority command does not run", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 3 }))
    const command = `audit.f4.noid-${Date.now()}`
    registerCommand(command, handler, { ok: true }, false, true)

    const result = await runWithDataScope(NO_DATA_SCOPE, () =>
      executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId }),
    )

    expect(result.success).toBe(false)
    expect(handler).not.toHaveBeenCalled()
  })

  it("F4-04: cross-account access without permission does not run", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 4 }))
    const command = `audit.f4.cross-${Date.now()}`
    registerCommand(command, handler, { ok: true }, false, true)

    const scope = organizationDataScope({ profileId, organizationIds: ["other-tenant"] })
    const result = await runWithDataScope(scope, () =>
      executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId }),
    )

    expect(result.success).toBe(false)
    expect(handler).not.toHaveBeenCalled()
  })

  it("F4-05: forged identity does not run", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 5 }))
    const command = `audit.f4.forged-${Date.now()}`
    registerCommand(command, handler, { ok: true }, false, true)

    const scope = organizationDataScope({ profileId, organizationIds: [tenantRef] })
    const result = await runWithDataScope(scope, () =>
      executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: "someone-else" }),
    )

    expect(result.success).toBe(false)
    expect(handler).not.toHaveBeenCalled()
  })

  it("F4-06: forged confirmation does not run", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 6 }))
    const command = `audit.f4.forgedconfirm-${Date.now()}`
    registerCommand(command, handler, { ok: true }, true, true)

    // confirmed:true supplied by caller but no trusted scope -> blocked
    const result = await executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId, confirmed: true })

    expect(result.success).toBe(false)
    expect(handler).not.toHaveBeenCalled()
  })

  it("F4-07: trusted confirmation with authority runs", async () => {
    const handler = vi.fn(async () => ({ ok: true, value: 7 }))
    const command = `audit.f4.trustedconfirm-${Date.now()}`
    registerCommand(command, handler, { ok: true }, true, true)

    const scope = organizationDataScope({ profileId, organizationIds: [tenantRef] })
    const result = await runWithDataScope(scope, () =>
      executeCommand({ version: 1, command, args: {}, tenantRef, actorRef: profileId, confirmed: true }),
    )

    expect(result.success).toBe(true)
    expect(handler).toHaveBeenCalledTimes(1)
  })
})
