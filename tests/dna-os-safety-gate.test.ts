import { describe, expect, it } from "vitest"
import {
  isAutomaticRecoveryExplicitlyEnabled,
  isRecoveryDatabaseEndpointAllowed,
  recoverySafetyGate,
  verifyRecoveryDatabaseIdentity,
} from "@/instrumentation"

describe("DNA OS automatic recovery safety gate", () => {
  it("is disabled by default (no explicit opt-in)", () => {
    const prev = process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED
    delete process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED
    expect(isAutomaticRecoveryExplicitlyEnabled()).toBe(false)
    if (prev !== undefined) process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED = prev
  })

  it("rejects a remote/unauthorized database endpoint", () => {
    expect(isRecoveryDatabaseEndpointAllowed("https://xeytcavxejhyzxwevgto.supabase.co")).toBe(false)
    expect(isRecoveryDatabaseEndpointAllowed("http://example.com:55421")).toBe(false)
    expect(isRecoveryDatabaseEndpointAllowed("http://127.0.0.1:9999")).toBe(false)
    expect(isRecoveryDatabaseEndpointAllowed(null)).toBe(false)
    expect(isRecoveryDatabaseEndpointAllowed(undefined)).toBe(false)
    expect(isRecoveryDatabaseEndpointAllowed("not-a-url")).toBe(false)
  })

  it("accepts only the confirmed local mission database endpoint", () => {
    expect(isRecoveryDatabaseEndpointAllowed("http://127.0.0.1:55421")).toBe(true)
    expect(isRecoveryDatabaseEndpointAllowed("http://localhost:55421")).toBe(true)
  })

  it("verifyRecoveryDatabaseIdentity accepts a db exposing the known table", async () => {
    const okDb = { from: () => ({ select: () => ({ limit: async () => ({ error: null }) }) }) }
    expect(await verifyRecoveryDatabaseIdentity(okDb as any)).toBe(true)
  })

  it("verifyRecoveryDatabaseIdentity rejects when the probe errors", async () => {
    const badDb = { from: () => ({ select: () => ({ limit: async () => ({ error: new Error("no such table") }) }) }) }
    expect(await verifyRecoveryDatabaseIdentity(badDb as any)).toBe(false)
    const throwingDb = { from: () => { throw new Error("boom") } }
    expect(await verifyRecoveryDatabaseIdentity(throwingDb as any)).toBe(false)
  })

  it("safety gate rejects when disabled (default)", () => {
    const prev = process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED
    delete process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED
    const gate = recoverySafetyGate()
    expect(gate.allowed).toBe(false)
    if (prev !== undefined) process.env.DNA_OS_AUTOMATIC_RECOVERY_ENABLED = prev
  })
})