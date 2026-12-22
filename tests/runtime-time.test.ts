import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

// ── Shared time module ──
import {
  getTrustedTime,
  getTrustedTimeMs,
  getUtcTimestamp,
  getUtcTimestampMs,
  getBusinessTimezone,
  toBusinessTime,
  getMonotonicNow,
  measureDuration,
  createDurationTimer,
  preserveOccurrenceTime,
  isExpired,
  isActive,
  isLeaseActive,
  isLeaseExpired,
  isWithinTtl,
  isAtOrPastDeadline,
  remainingUntil,
  DEFAULT_BUSINESS_TIMEZONE,
} from "../core/runtime/time";

describe("Shared Runtime Time — Core Module", () => {
  it("1. returns current time without AI dependency", () => {
    const t = getTrustedTime();
    expect(typeof t).toBe("string");
    expect(new Date(t).toISOString()).toBe(t);
    const ms = getTrustedTimeMs();
    expect(typeof ms).toBe("number");
    expect(ms).toBeGreaterThan(0);
  });

  it("2. UTC and Bangkok timezone conversion", () => {
    expect(getBusinessTimezone()).toBe("Asia/Bangkok");
    const utc = getUtcTimestamp();
    expect(getUtcTimestampMs()).toBeGreaterThan(0);
    const biz = toBusinessTime(utc);
    expect(typeof biz).toBe("string");
    expect(biz.length).toBeGreaterThan(0);
  });

  it("2b. Bangkok timezone is default when no config", () => {
    const orig = process.env.DNA_OS_BUSINESS_TIMEZONE;
    delete process.env.DNA_OS_BUSINESS_TIMEZONE;
    expect(getBusinessTimezone()).toBe("Asia/Bangkok");
    if (orig) process.env.DNA_OS_BUSINESS_TIMEZONE = orig;
  });

  it("3. preserves original occurrence time", () => {
    const original = "2026-01-01T00:00:00.000Z";
    expect(preserveOccurrenceTime(original)).toBe(original);
  });

  it("3b. returns null when original is null", () => {
    const result = preserveOccurrenceTime(null);
    expect(result).toBeNull();
  });

  it("3c. returns null when original is undefined", () => {
    const result = preserveOccurrenceTime(undefined);
    expect(result).toBeNull();
  });

  it("3d. returns null when original is invalid", () => {
    expect(preserveOccurrenceTime("not-a-date")).toBeNull();
    expect(preserveOccurrenceTime("")).toBeNull();
    expect(preserveOccurrenceTime("   ")).toBeNull();
  });

  it("4. getMonotonicNow returns number", () => {
    const n = getMonotonicNow();
    expect(typeof n).toBe("number");
    expect(n).toBeGreaterThan(0);
  });

  it("5. measureDuration works", () => {
    const start = getMonotonicNow();
    const d = measureDuration(start);
    expect(typeof d).toBe("number");
    expect(d).toBeGreaterThanOrEqual(0);
  });

  it("6. createDurationTimer works", () => {
    const timer = createDurationTimer();
    timer.start();
    const e = timer.elapsed();
    expect(typeof e).toBe("number");
    timer.reset();
    expect(timer.elapsed()).toBeGreaterThanOrEqual(0);
  });

  it("T1. getTrustedTime returns ISO string", () => {
    const t = getTrustedTime();
    expect(typeof t).toBe("string");
    expect(new Date(t).toISOString()).toBe(t);
  });

  it("T2. preserveOccurrenceTime preserves valid", () => {
    const original = "2026-03-15T08:30:00.000Z";
    expect(preserveOccurrenceTime(original)).toBe(original);
  });

  it("T3. preserveOccurrenceTime returns null for unknown", () => {
    expect(preserveOccurrenceTime(null)).toBeNull();
    expect(preserveOccurrenceTime(undefined)).toBeNull();
    expect(preserveOccurrenceTime("garbage")).toBeNull();
  });

  it("T4. isExpired uses inclusive boundary", () => {
    const now = getTrustedTime();
    expect(isExpired(now)).toBe(true);
    expect(isAtOrPastDeadline(now)).toBe(true);
  });

  it("T5. isExpired false before deadline", () => {
    const future = new Date(Date.now() + 60000).toISOString();
    expect(isExpired(future)).toBe(false);
  });

  it("T6. unknown occurrence preserved as null through retry", () => {
    const retry1 = preserveOccurrenceTime(null);
    const retry2 = preserveOccurrenceTime(retry1);
    expect(retry1).toBeNull();
    expect(retry2).toBeNull();
  });

  it("T7. inclusive expiration boundary", () => {
    const now = getTrustedTime();
    expect(isAtOrPastDeadline(now)).toBe(true);
    expect(isExpired(now)).toBe(true);
  });

  // ── Missing regression coverage restored ──

  it("LR1. isLeaseActive returns true for future lease", () => {
    const future = new Date(Date.now() + 60000).toISOString();
    expect(isLeaseActive(future)).toBe(true);
  });

  it("LR2. isLeaseActive returns false for past lease", () => {
    const past = new Date(Date.now() - 60000).toISOString();
    expect(isLeaseActive(past)).toBe(false);
  });

  it("LR3. isLeaseExpired returns true for past lease", () => {
    const past = new Date(Date.now() - 60000).toISOString();
    expect(isLeaseExpired(past)).toBe(true);
  });

  it("LR4. isLeaseExpired returns false for future lease", () => {
    const future = new Date(Date.now() + 60000).toISOString();
    expect(isLeaseExpired(future)).toBe(false);
  });

  it("LR5. isWithinTtl returns true within TTL", () => {
    const now = getTrustedTime();
    expect(isWithinTtl(now, 60000)).toBe(true);
  });

  it("LR6. isWithinTtl returns false outside TTL", () => {
    const old = new Date(Date.now() - 120000).toISOString();
    expect(isWithinTtl(old, 60000)).toBe(false);
  });

  it("LR7. isActive returns true for future deadline", () => {
    const future = new Date(Date.now() + 60000).toISOString();
    expect(isActive(future)).toBe(true);
  });

  it("LR8. isActive returns false for past deadline", () => {
    const past = new Date(Date.now() - 60000).toISOString();
    expect(isActive(past)).toBe(false);
  });

  it("LR9. remainingUntil returns positive for future deadline", () => {
    const future = new Date(Date.now() + 60000).toISOString();
    const remaining = remainingUntil(future);
    expect(typeof remaining).toBe("number");
    expect(remaining).toBeGreaterThan(0);
  });

  it("LR10. remainingUntil returns 0 or negative for past deadline", () => {
    const past = new Date(Date.now() - 60000).toISOString();
    const remaining = remainingUntil(past);
    expect(remaining).toBeLessThanOrEqual(0);
  });
});

// ── Engine integration (backward compat) ──
import { emitEvent, getRecentEvents, registerCommand, registerCapabilityBinding, unregisterCapabilityBinding, generateIntentFromSignal, submitExecutionIntent, enqueueInstruction, createInstructionFromSignal, clearInstructionQueue, executeCommand, registerEventCapabilities, unregisterEventCapabilities, scheduleInstructions, storeResult, type CoreSignal } from "../core/runtime/engine";
import { startTrace, addStep, completeTrace, getTrace } from "../core/runtime/trace";

describe("Shared Runtime Time — Engine Integration", () => {
  it("engine emitEvent uses shared trusted time", () => {
    const before = getTrustedTimeMs();
    const event = emitEvent("test.time", "test", "trace-1", { x: 1 });
    const after = getTrustedTimeMs();
    const eventMs = new Date(event.timestamp).getTime();
    expect(eventMs).toBeGreaterThanOrEqual(before - 5);
    expect(eventMs).toBeLessThanOrEqual(after + 5);
  });

  it("getRecentEvents returns events", () => {
    const before = getRecentEvents(100).length;
    emitEvent("test.recent", "test", "trace-recent", { y: 2 });
    const after = getRecentEvents(100).length;
    expect(after).toBe(before + 1);
  });
});

// ── Capability binding setup helper ──
function setupCapabilityBinding() {
  registerCapabilityBinding("cap-1", "test.cmd");
  registerCommand("test.cmd", async () => ({ ok: true }));
}

function teardownCapabilityBinding() {
  unregisterCapabilityBinding("cap-1");
}

describe("Temporal Continuity — Engine Integration", () => {
  beforeEach(() => {
    setupCapabilityBinding();
    clearInstructionQueue();
  });
  afterEach(() => {
    teardownCapabilityBinding();
  });

  it("TC1. generateIntentFromSignal preserves occurrenceTime", () => {
    const signal: CoreSignal = {
      signalId: "sig-1",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: "2026-03-15T08:30:00.000Z",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBe("2026-03-15T08:30:00.000Z");
    expect(intent!.receivedAt).toBeDefined();
  });

  it("TC2. generateIntentFromSignal: missing occurredAt → null", () => {
    const signal: CoreSignal = {
      signalId: "sig-2",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBeNull();
    expect(intent!.receivedAt).toBeDefined();
  });

  it("TC3. generateIntentFromSignal: invalid occurredAt → null", () => {
    const signal: CoreSignal = {
      signalId: "sig-3",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: "not-a-date",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBeNull();
  });

  it("TC4. submitExecutionIntent preserves occurrenceTime and receivedAt", () => {
    const signal: CoreSignal = {
      signalId: "sig-4",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: "2026-03-15T08:30:00.000Z",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    const instruction = submitExecutionIntent(intent!);
    expect(instruction).not.toBeNull();
    expect(instruction!.occurrenceTime).toBe("2026-03-15T08:30:00.000Z");
    expect(instruction!.receivedAt).toBe(intent!.receivedAt);
  });

  it("TC5. submitExecutionIntent: unknown occurrence → null", () => {
    const signal: CoreSignal = {
      signalId: "sig-5",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    const instruction = submitExecutionIntent(intent!);
    expect(instruction).not.toBeNull();
    expect(instruction!.occurrenceTime).toBeNull();
    expect(instruction!.receivedAt).toBeDefined();
  });

  it("TC6. enqueueInstruction preserves occurrenceTime and receivedAt", () => {
    const instruction = enqueueInstruction(
      "cap-1",
      [],
      "tenant-1",
      "actor-1",
      [],
      undefined,
      undefined,
      "2026-03-15T08:30:00.000Z",
      "2026-03-15T08:40:00.000Z",
    );
    expect(instruction.occurrenceTime).toBe("2026-03-15T08:30:00.000Z");
    expect(instruction.receivedAt).toBe("2026-03-15T08:40:00.000Z");
  });

  it("TC7. enqueueInstruction: unknown occurrence → null", () => {
    const instruction = enqueueInstruction(
      "cap-1",
      [],
      "tenant-1",
      "actor-1",
      [],
      undefined,
      undefined,
      null,
    );
    expect(instruction.occurrenceTime).toBeNull();
    expect(instruction.receivedAt).toBeDefined();
  });

  it("TC8. retry preservation: occurrenceTime unchanged", () => {
    const original = "2026-06-15T08:30:00.000Z";
    const i1 = enqueueInstruction("cap-1", [], "t", "a", [], undefined, undefined, original);
    const i2 = enqueueInstruction("cap-1", [], "t", "a", [], undefined, undefined, i1.occurrenceTime);
    expect(i2.occurrenceTime).toBe(original);
  });

  it("TC9. complete execution chain: CoreSignal → generateIntentFromSignal → submitExecutionIntent → Instruction", () => {
    const signal: CoreSignal = {
      signalId: "sig-chain",
      signalType: "test",
      sourceRef: "test",
      payload: { data: "value" },
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: "2026-04-01T10:00:00.000Z",
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBe("2026-04-01T10:00:00.000Z");
    const instruction = submitExecutionIntent(intent!);
    expect(instruction).not.toBeNull();
    expect(instruction!.occurrenceTime).toBe(intent!.occurrenceTime);
    expect(instruction!.receivedAt).toBe(intent!.receivedAt);
    expect(instruction!.capabilityRef).toBe(signal.capabilityRef);
    expect(instruction!.tenantRef).toBe(signal.tenantRef);
    expect(instruction!.actorRef).toBe(signal.actorRef);
  });
});

// ── Controlled Clock Integration Tests ──
describe("Controlled Clock — Temporal Integrity", () => {
  beforeEach(() => {
    setupCapabilityBinding();
    clearInstructionQueue();
  });
  afterEach(() => {
    teardownCapabilityBinding();
    vi.useRealTimers();
  });

  it("CC1. external reception timestamp rejection", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00.000Z"));
    const externalReceivedAt = "2020-01-01T00:00:00.000Z";
    const signal: CoreSignal = {
      signalId: "sig-cc1",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: "2026-06-01T11:00:00.000Z",
      receivedAt: externalReceivedAt,
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.receivedAt).not.toBe(externalReceivedAt);
    expect(intent!.receivedAt).toBe("2026-06-01T12:00:00.000Z");
  });

  it("CC2. original occurrence timestamp preservation", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00.000Z"));
    const occurredAt = "2026-05-01T08:00:00.000Z";
    const signal: CoreSignal = {
      signalId: "sig-cc2",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt,
    };
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBe(occurredAt);
  });

  it("CC3. delayed reception", () => {
    vi.useFakeTimers();
    const occurrenceTime = "2026-06-01T10:00:00.000Z";
    vi.setSystemTime(new Date("2026-06-01T10:00:00.000Z"));
    const signal: CoreSignal = {
      signalId: "sig-cc3",
      signalType: "test",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1"],
      capabilityRef: "cap-1",
      occurredAt: occurrenceTime,
    };
    vi.setSystemTime(new Date("2026-06-01T10:30:00.000Z"));
    const intent = generateIntentFromSignal(signal);
    expect(intent).not.toBeNull();
    expect(intent!.occurrenceTime).toBe(occurrenceTime);
    expect(intent!.receivedAt).toBe("2026-06-01T10:30:00.000Z");
    expect(intent!.occurrenceTime).not.toBe(intent!.receivedAt);
  });

  it("CC4. retry preserving both original timestamps", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00.000Z"));
    const occurredAt = "2026-06-01T10:00:00.000Z";
    const receivedAt = "2026-06-01T12:00:00.000Z";
    const i1 = enqueueInstruction(
      "cap-1", [], "tenant-1", "actor-1", [], undefined, undefined,
      occurredAt, receivedAt,
    );
    expect(i1.occurrenceTime).toBe(occurredAt);
    expect(i1.receivedAt).toBe(receivedAt);
    vi.setSystemTime(new Date("2026-06-01T12:30:00.000Z"));
    const i2 = enqueueInstruction(
      "cap-1", [], "tenant-1", "actor-1", [], undefined, undefined,
      i1.occurrenceTime, i1.receivedAt,
    );
    expect(i2.occurrenceTime).toBe(occurredAt);
    expect(i2.receivedAt).toBe(receivedAt);
    expect(i2.receivedAt).not.toBe("2026-06-01T12:30:00.000Z");
  });

  it("CC5. exact expiration boundary", () => {
    vi.useFakeTimers();
    const now = new Date("2026-06-01T12:00:00.000Z");
    vi.setSystemTime(now);
    const deadline = now.toISOString();
    expect(isExpired(deadline)).toBe(true);
    expect(isAtOrPastDeadline(deadline)).toBe(true);
    vi.setSystemTime(new Date(now.getTime() - 1));
    expect(isExpired(deadline)).toBe(false);
    vi.setSystemTime(new Date(now.getTime() + 1));
    expect(isExpired(deadline)).toBe(true);
  });

  it("CC6. unknown occurrence time preserved as null through retry", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-06-01T12:00:00.000Z"));
    const i1 = enqueueInstruction(
      "cap-1", [], "tenant-1", "actor-1", [], undefined, undefined,
      null, undefined,
    );
    expect(i1.occurrenceTime).toBeNull();
    const i2 = enqueueInstruction(
      "cap-1", [], "tenant-1", "actor-1", [], undefined, undefined,
      i1.occurrenceTime, i1.receivedAt,
    );
    expect(i2.occurrenceTime).toBeNull();
  });

  // Multi-instruction with advancing clock
  it("CC7. single signal → multiple instructions share one receivedAt (advancing clock)", () => {
    vi.useFakeTimers();
    // Register second capability
    registerCapabilityBinding("cap-2", "test.cmd");
    registerEventCapabilities("multi-adv", ["cap-1", "cap-2"]);
    clearInstructionQueue();

    // Set initial time
    vi.setSystemTime(new Date("2026-08-01T15:00:00.000Z"));
    const signal: CoreSignal = {
      signalId: "sig-multi-adv",
      signalType: "multi-adv",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1", "cap-2"],
      capabilityRef: "cap-1",
    };

    const instructions = createInstructionFromSignal(signal);
    expect(instructions.length).toBe(2);

    // All instructions must share the SAME receivedAt
    const receivedAts = instructions.map((i) => i.receivedAt);
    expect(receivedAts[0]).toBe(receivedAts[1]);
    const capturedReceivedAt = receivedAts[0];

    // Advance clock — stored receivedAt must NOT change
    vi.setSystemTime(new Date("2026-08-01T15:05:00.000Z"));
    expect(instructions[0].receivedAt).toBe(capturedReceivedAt);
    expect(instructions[1].receivedAt).toBe(capturedReceivedAt);
    expect(instructions[0].receivedAt).not.toBe("2026-08-01T15:05:00.000Z");

    // Cleanup
    unregisterCapabilityBinding("cap-2");
    unregisterEventCapabilities("multi-adv");
  });
});

// ── T8: executeCommand with controlled clock ──
describe("T8 — executeCommand caller timestamp override rejected", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-01T09:00:00.000Z"));
    registerCommand("test.cmd", async () => ({ ok: true }));
    registerCapabilityBinding("cap-1", "test.cmd");
  });
  afterEach(() => {
    vi.useRealTimers();
    unregisterCapabilityBinding("cap-1");
  });

  it("T8. caller timestamp is ignored; runtime generates its own", async () => {
    const callerTimestamp = "2020-01-01T00:00:00.000Z";
    const result = await executeCommand({
      version: 1,
      command: "test.cmd",
      args: {},
      timestamp: callerTimestamp,
    });
    expect(result.timestamp).not.toBe(callerTimestamp);
    expect(result.timestamp).toBe("2026-07-01T09:00:00.000Z");
  });
});

// ── Single event → multiple instructions (frozen clock, basic) ──
describe("Single Event — Multiple Instructions Reception Timestamp", () => {
  beforeEach(() => {
    setupCapabilityBinding();
    registerCapabilityBinding("cap-2", "test.cmd");
    registerEventCapabilities("multi-event", ["cap-1", "cap-2"]);
    clearInstructionQueue();
  });
  afterEach(() => {
    teardownCapabilityBinding();
    unregisterCapabilityBinding("cap-2");
    unregisterEventCapabilities("multi-event");
  });

  it("single event producing multiple instructions retains one identical trusted reception timestamp", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-08-01T15:00:00.000Z"));
    const signal: CoreSignal = {
      signalId: "sig-multi",
      signalType: "multi-event",
      sourceRef: "test",
      payload: {},
      tenantRef: "tenant-1",
      actorRef: "actor-1",
      authorizationScope: ["cap-1", "cap-2"],
      capabilityRef: "cap-1",
    };
    const instructions = createInstructionFromSignal(signal);
    expect(instructions.length).toBe(2);
    const receivedAts = instructions.map((i) => i.receivedAt);
    expect(receivedAts[0]).toBe(receivedAts[1]);
    expect(receivedAts[0]).toBe("2026-08-01T15:00:00.000Z");
    vi.useRealTimers();
  });
});

// ── Continuation with actual preceding result reference ──
describe("Continuation — Actual Result Reference", () => {
  let receivedData: unknown = null;
  beforeEach(() => {
    receivedData = null;
    setupCapabilityBinding();
    clearInstructionQueue();
    registerCommand("downstream.cmd", async (args) => {
      receivedData = args._continuation ?? null;
      return { received: receivedData };
    });
  });
  afterEach(() => {
    teardownCapabilityBinding();
    vi.useRealTimers();
  });

  it("continuation: downstream handler receives preceding result data", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-09-01T10:00:00.000Z"));
    // Store a preceding result
    const resultRef = "result-ref-1";
    storeResult(resultRef, "tenant-1", { value: 42 });

    // Create instruction with continuationRef pointing to the stored result
    const instr = enqueueInstruction(
      "cap-1", [], "tenant-1", "actor-1", [], resultRef, undefined,
      "2026-09-01T09:00:00.000Z", "2026-09-01T10:00:00.000Z",
    );
    expect(instr.continuationRef).toBe(resultRef);

    // Bind cap-1 to downstream.cmd for this test
    unregisterCapabilityBinding("cap-1");
    registerCapabilityBinding("cap-1", "downstream.cmd");

    const result = await scheduleInstructions([instr]);
    expect(result.terminated).toBe(true);
    expect(result.executed.length).toBe(1);
    expect(instr.state).toBe("completed");
    expect(receivedData).toEqual({ value: 42 });

    vi.useRealTimers();
  });
});

// ── Trace completion timestamps ──
describe("Trace Completion Timestamps", () => {
  it("trace records completed_at on completeTrace", () => {
    const traceId = "trace-completion-" + Date.now();
    startTrace(traceId, "test command");
    const before = getTrustedTime();
    completeTrace(traceId, "completed");
    const trace = getTrace(traceId);
    expect(trace).toBeDefined();
    expect(trace!.status).toBe("completed");
    expect(trace!.completed_at).toBeDefined();
    expect(new Date(trace!.completed_at!).getTime()).toBeGreaterThanOrEqual(new Date(before).getTime() - 5);
  });
});

// ── Retry status: MISSING ──
// No retry or retryInstruction mechanism exists in core/runtime/engine.ts.
// Verified by grep: no "retry" string in engine.ts.
// Retry is simulated by creating a new instruction with preserved timestamps.
// This is reported as MISSING per MISSION 02C-3 requirement 6.