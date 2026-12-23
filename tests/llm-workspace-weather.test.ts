import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/cognitive/weather-grounded-answer", () => ({
  answerGroundedWeather: vi.fn()
}));

vi.mock("@/services/ai/gateway", () => ({
  invokeAiGateway: vi.fn()
}));

import { runCognitivePipeline } from "@/cognitive/pipeline";

import {
  answerGroundedWeather
} from "@/cognitive/weather-grounded-answer";

import { invokeAiGateway } from "@/services/ai/gateway";

const context = {
  ownerId: "verified-test-owner",
  sessionId: "verified-test-session"
};

const question = "พรุ่งนี้ขอนแก่นฝนจะตกไหม";

const opts = {
  allowAiFallback: false,
  allowGroundedWeather: true
};

async function ask(message: string) {
  return runCognitivePipeline(
    message,
    null,
    "isolated-weather-test",
    null,
    context,
    undefined,
    opts
  );
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe("Workspace grounded weather connection", () => {
  it("routes Thai weather question through grounded weather", async () => {
    vi.mocked(answerGroundedWeather).mockResolvedValue({
      ok:true,
      text:"ขอนแก่น โอกาสฝนตก 20% ปริมาณฝน 0 มม.",
      evidence:{},
      interpretationProvenance:{},
      draftProvenance:{}
    } as never);

    const result = await ask(question);

    expect(answerGroundedWeather).toHaveBeenCalledTimes(1);
    expect(answerGroundedWeather).toHaveBeenCalledWith(
      question,context
    );
    expect(result.text).toContain("20%");
    expect(result.text).toContain("0 มม.");
    expect(invokeAiGateway).not.toHaveBeenCalled();

    console.log("PIPELINE RESPONSE:",result.text);
  });

  it("does not expose internal diagnostics", async () => {
    vi.mocked(answerGroundedWeather).mockResolvedValue({
      ok:false,
      error:"INTERNAL_SECRET_TEST"
    } as never);

    const result = await ask(question);

    expect(result.text).not.toContain("INTERNAL_SECRET_TEST");
    expect(result.text).not.toContain("traceId");
    expect(result.text).not.toContain("dispatcher");
    expect(invokeAiGateway).not.toHaveBeenCalled();
  });

  it("asks for clarification", async () => {
    vi.mocked(answerGroundedWeather).mockResolvedValue({
      ok:false,
      error:"CLARIFICATION_REQUIRED"
    } as never);

    const result = await ask("พรุ่งนี้ฝนจะตกไหม");

    expect(result.text).toContain("จังหวัด");
    expect(invokeAiGateway).not.toHaveBeenCalled();
  });

  it("does not use unrestricted AI after failure", async () => {
    vi.mocked(answerGroundedWeather).mockRejectedValue(
      new Error("PRIVATE_PROVIDER_ERROR")
    );

    const result = await ask(question);

    expect(result.text).not.toContain("PRIVATE_PROVIDER_ERROR");
    expect(invokeAiGateway).not.toHaveBeenCalled();
  });

  it("keeps navigation outside grounded weather", async () => {
    await ask("กลับหน้าหลัก");
    expect(answerGroundedWeather).not.toHaveBeenCalled();
    expect(invokeAiGateway).not.toHaveBeenCalled();
  });

  it("preserves disabled AI fallback in workspace source", async () => {
    const { readFileSync } = await import("node:fs");
    const source = readFileSync(
      "app/api/chat/route.ts","utf8"
    );

    expect(source).toContain("allowAiFallback: false");
    expect(source).toContain("DNA_LLM_WEATHER_ENABLED");
    expect(source).not.toContain("allowAiFallback: true");
  });
});
