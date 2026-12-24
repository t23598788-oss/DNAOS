import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/services/ai/gateway", () => ({
  invokeAiGateway: vi.fn()
}));

import { invokeAiGateway } from "@/services/ai/gateway";
import {
  parseInterpretedIntent,
  interpretWithLlm
} from "@/cognitive/llm-interpreter";

const valid = {
  intent: "weather.forecast",
  location: "ขอนแก่น",
  relativeTime: "tomorrow",
  requestedData: ["rain_probability", "precipitation"],
  needsClarification: false
};

const context = {
  ownerId: "test-owner",
  sessionId: "test-session"
};

const question = "พรุ่งนี้ขอนแก่นฝนจะตกไหม";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("DNA OS LLM interpretation", () => {
  it("accepts valid interpretation", () => {
    expect(parseInterpretedIntent(JSON.stringify(valid)))
      .toEqual(valid);
  });

  it("rejects malformed JSON", () => {
    expect(parseInterpretedIntent("invalid")).toBeNull();
  });

  it("rejects direct AI answers", () => {
    expect(parseInterpretedIntent("พรุ่งนี้ไม่มีฝนครับ"))
      .toBeNull();
  });

  it("rejects fabricated measurements", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, rainPercent: 80
    }))).toBeNull();
  });

  it("rejects unauthorized commands", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, intent: "document.create"
    }))).toBeNull();
  });

  it("rejects injected authority", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, ownerId: "another-owner"
    }))).toBeNull();
  });

  it("rejects unknown measurement names", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, requestedData: ["execute"]
    }))).toBeNull();
  });

  it("requires clarification for missing location", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, location: null
    }))).toBeNull();
  });

  it("accepts clarification", () => {
    expect(parseInterpretedIntent(JSON.stringify({
      ...valid, location: null, needsClarification: true
    }))).toBeTruthy();
  });

  it("blocks missing owner before gateway", async () => {
    const r = await interpretWithLlm(question, {
      ...context, ownerId: ""
    });
    expect(r.ok).toBe(false);
    expect(invokeAiGateway).not.toHaveBeenCalled();
  });

  it("routes through external gateway only", async () => {
    vi.mocked(invokeAiGateway).mockResolvedValue({
      ok: true,
      output: JSON.stringify(valid),
      provenance: { provider: "gemini" }
    } as never);

    const r = await interpretWithLlm(question, context);

    expect(r.ok).toBe(true);
    expect(invokeAiGateway).toHaveBeenCalledTimes(1);

    const [request, deps] =
      vi.mocked(invokeAiGateway).mock.calls[0];

    expect(request.capability).toBe("intent.classify");
    expect(request.effect).toBe("classification");
    expect(request.ownerId).toBe(context.ownerId);

    expect(deps?.registry?.adapters.some(
      a => a.id === "ollama"
    )).toBe(false);
  });

  it("rejects invented location", async () => {
    vi.mocked(invokeAiGateway).mockResolvedValue({
      ok: true,
      output: JSON.stringify({
        ...valid, location: "กรุงเทพมหานคร"
      }),
      provenance: { provider: "gemini" }
    } as never);

    const r = await interpretWithLlm(question, context);
    expect(r.ok).toBe(false);
  });

  it("fails safely when gateway is unavailable", async () => {
    vi.mocked(invokeAiGateway)
      .mockRejectedValue(new Error("internal failure"));

    const r = await interpretWithLlm(question, context);

    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain("internal failure");
  });
});
