import { describe, expect, it, vi, beforeEach, afterEach } from "vitest"

import {
  registerCommand,
  registerCapabilityBinding,
  unregisterCapabilityBinding,
  generateIntentFromSignal,
  submitExecutionIntent,
  submitAndExecuteIntent,
  enqueueInstruction,
  clearInstructionQueue,
  getInstruction,
  getCapabilityBinding,
  type CoreSignal,
} from "@/core/runtime/engine"

describe("MISSION 03B — Instruction assembly integrity", () => {
  let captured: any = null
  beforeEach(() => {
    captured = null
    clearInstructionQueue()
    registerCommand("synth.cmd", async (args) => {
      captured = args
      return { ok: true, echo: args }
    })
    registerCapabilityBinding("synth.cap", "synth.cmd")
  })
  afterEach(() => {
    unregisterCapabilityBinding("synth.cap")
    clearInstructionQueue()
  })

  it("input quantity 50 arrives at handler as 50", async () => {
    const signal: CoreSignal = {
      signalId: "sig-50",
      signalType: "test",
      sourceRef: "test",
      payload: { quantity: 50 },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).not.toBeNull()
    const instr = await submitAndExecuteIntent(intent!)
    expect(instr).not.toBeNull()
    expect(instr!.state).toBe("completed")
    expect(captured.quantity).toBe(50)
    expect(captured.quantity).not.toBe("50")
  })

  it("zero remains zero", async () => {
    const signal: CoreSignal = {
      signalId: "sig-zero",
      signalType: "test",
      sourceRef: "test",
      payload: { count: 0, flag: false },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    const instr = await submitAndExecuteIntent(intent!)
    expect(instr!.state).toBe("completed")
    expect(captured.count).toBe(0)
    expect(captured.count).not.toBeUndefined()
    expect(captured.flag).toBe(false)
  })

  it("false remains false", async () => {
    const signal: CoreSignal = {
      signalId: "sig-false",
      signalType: "test",
      sourceRef: "test",
      payload: { enabled: false },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    const instr = await submitAndExecuteIntent(intent!)
    expect(captured.enabled).toBe(false)
    expect(captured.enabled).not.toBeTruthy()
  })

  it("missing required values are rejected", () => {
    // generateIntentFromSignal requires capabilityRef; missing -> null
    const signal: CoreSignal = {
      signalId: "sig-missing",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).toBeNull()
  })

  it("nested objects and arrays preserve authorized values", async () => {
    const nested = { a: [1, 2, { b: "x" }], c: { d: true } }
    const signal: CoreSignal = {
      signalId: "sig-nested",
      signalType: "test",
      sourceRef: "test",
      payload: { data: nested },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    const instr = await submitAndExecuteIntent(intent!)
    expect(captured.data).toEqual(nested)
  })

  it("unauthorized tenants are rejected", () => {
    const signal: CoreSignal = {
      signalId: "sig-notenant",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).toBeNull()
  })

  it("caller-supplied privileges cannot grant access", () => {
    // empty authorizationScope -> rejected even if caller tries to pass extra
    const signal: CoreSignal = {
      signalId: "sig-priv",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: [],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).toBeNull()
  })

  it("unknown capabilities cannot execute", () => {
    const signal: CoreSignal = {
      signalId: "sig-unknown",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "does.not.exist",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).toBeNull()
  })

  it("shared handlers are allowed", () => {
    registerCapabilityBinding("synth.cap2", "synth.cmd")
    const signal: CoreSignal = {
      signalId: "sig-shared",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).not.toBeNull()
    unregisterCapabilityBinding("synth.cap2")
  })

  it("conflicting bindings are rejected", () => {
    expect(registerCapabilityBinding("synth.cap", "other.cmd")).toBe(false)
    expect(getCapabilityBinding("synth.cap")).toBe("synth.cmd")
  })

  it("identical repeat registration is allowed", () => {
    expect(registerCapabilityBinding("synth.cap", "synth.cmd")).toBe(true)
    expect(getCapabilityBinding("synth.cap")).toBe("synth.cmd")
  })

  it("temporal fields preserved through assembly", () => {
    const signal: CoreSignal = {
      signalId: "sig-temporal",
      signalType: "test",
      sourceRef: "test",
      payload: { x: 1 },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
      occurredAt: "2026-05-01T08:00:00.000Z",
    }
    const intent = generateIntentFromSignal(signal)
    expect(intent).not.toBeNull()
    expect(intent!.occurrenceTime).toBe("2026-05-01T08:00:00.000Z")
    expect(intent!.receivedAt).toBeDefined()
    const instr = submitExecutionIntent(intent!)
    expect(instr).not.toBeNull()
    expect(instr!.occurrenceTime).toBe(intent!.occurrenceTime)
    expect(instr!.receivedAt).toBe(intent!.receivedAt)
    expect(instr!.tenantRef).toBe("tenant-a")
    expect(instr!.actorRef).toBe("actor-a")
    expect(instr!.capabilityRef).toBe("synth.cap")
  })

  it("inline args preserved on instruction.args", () => {
    const signal: CoreSignal = {
      signalId: "sig-args",
      signalType: "test",
      sourceRef: "test",
      payload: { q: 7 },
      tenantRef: "tenant-a",
      actorRef: "actor-a",
      authorizationScope: ["execute:capability"],
      capabilityRef: "synth.cap",
    }
    const intent = generateIntentFromSignal(signal)
    const instr = submitExecutionIntent(intent!)
    expect(instr!.args).toEqual({ q: 7 })
  })
})
