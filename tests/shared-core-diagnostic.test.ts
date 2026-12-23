import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/core/connector-loader", () => ({
  requireProviderConnector: vi.fn(async () => ({})),
  ConnectorRejectedError: class extends Error {},
}));
vi.mock("@/gateway/supabase", () => ({
  supabaseAdmin: vi.fn(() => ({})),
}));

import { dispatch } from "@/engines/validation/dispatcher";
import { withExecutionContext, startTrace, getTrace, getCurrentTraceId } from "@/core/runtime/trace";


const executorMock = vi.hoisted(() => ({
  execute: vi.fn(async (..._args: unknown[]) => ({
    ok: true,
    data: {},
    error: "",
  })),
}));

vi.mock("@/core/executor/engine", () => ({
  getWorkflow: vi.fn((name: string) =>
    name === "system.status" ? { id: name } : undefined
  ),
  execute: executorMock.execute,
}));

describe("shared core diagnostic integrity", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(() => {});

  it("success returns a diagnostic", async () => {
    const r = await dispatch("computer.system.status", {});
    expect(r.ok).toBe(true);
    expect(r.diagnostic?.status).toBe("success");
    expect(r.diagnostic?.traceId).toBeTruthy();
  });

  it("missing handler is explicitly unsuccessful", async () => {
    const r = await dispatch("debt.find", { keyword: "x" });
    expect(r.ok).toBe(false);
    expect(r.diagnostic?.errorCode).toBe("HANDLER_NOT_IMPLEMENTED");
  });

  it("invalid input returns INPUT_INVALID", async () => {
    const r = await dispatch("material.quote", {});
    expect(r.ok).toBe(false);
    expect(r.diagnostic?.errorCode).toBe("INPUT_INVALID");
  });

  it("authority denial returns SCOPE_DENIED", async () => {
    const r = await dispatch("receipt.list", {});
    expect(r.ok).toBe(false);
    expect(r.diagnostic?.errorCode).toBe("SCOPE_DENIED");
  });

  it("confirmation required returns CONFIRMATION_REQUIRED", async () => {
    const r = await dispatch("debt.create", {}, false);
    expect(r.ok).toBe(false);
    expect(r.diagnostic?.errorCode).toBe("CONFIRMATION_REQUIRED");
  });

  it("engine failure preserves diagnostics without leaking internal errors", async () => {
    executorMock.execute.mockRejectedValueOnce(
      new Error("PRIVATE_INTERNAL_ERROR_OSASCRIPT_10004")
    );

    const r = await dispatch("computer.system.status", {});

    expect(executorMock.execute).toHaveBeenCalledTimes(1);
    expect(r.ok).toBe(false);
    expect(r.data).toBeNull();
    expect(r.diagnostic?.status).toBe("failed");
    expect(r.diagnostic?.errorCode).toBe("ENGINE_EXECUTION_FAILED");
    expect(r.diagnostic?.traceId).toBeTruthy();
    expect(JSON.stringify(r)).not.toContain(
      "PRIVATE_INTERNAL_ERROR_OSASCRIPT_10004"
    );
  });

  it("trace continuity: reuse one trace identity throughout execution", async () => {
    const traceId = crypto.randomUUID();
    startTrace(traceId, "test");
    let captured: string | null = null;
    withExecutionContext({ traceId, actorId: "tester", scopeMode: "platform", organizationIds: [], onEvent: () => {} }, () => {
      // synchronous not enough; dispatch is async, so call inside async IIFE
    });
    // Use async execution
    await withExecutionContext({ traceId, actorId: "tester", scopeMode: "platform", organizationIds: [], onEvent: () => {} }, async () => {
      const r = await dispatch("computer.system.status", {});
      captured = r.diagnostic?.traceId ?? null;
    });
    expect(captured).toBe(traceId);
    const t = getTrace(traceId);
    expect(t).toBeTruthy();
  });
});
