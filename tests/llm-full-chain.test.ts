import {
  describe, it, expect, vi, beforeEach, afterEach
} from "vitest";

vi.mock("@/services/ai/gateway", () => ({
  invokeAiGateway: vi.fn()
}));

vi.mock("@/core/connector-loader", () => ({
  requireProviderConnector: vi.fn(async () => ({})),
  ConnectorRejectedError: class extends Error {}
}));

vi.mock("@/gateway/supabase", () => ({
  supabaseAdmin: vi.fn(() => ({}))
}));

import { runCognitivePipeline } from "@/cognitive/pipeline";
import { invokeAiGateway } from "@/services/ai/gateway";
import { requireProviderConnector } from "@/core/connector-loader";

const timeline: string[] = [];
const network = vi.fn();

const context = {
  ownerId: "isolated-owner",
  sessionId: "isolated-session"
};

const question = "พรุ่งนี้ขอนแก่นฝนจะตกไหม";

const intent = {
  intent: "weather.forecast",
  location: "ขอนแก่น",
  relativeTime: "tomorrow",
  requestedData: ["rain_probability","precipitation"],
  needsClarification: false
};

async function ask() {
  return runCognitivePipeline(
    question,
    null,
    context.sessionId,
    null,
    context,
    undefined,
    {
      allowAiFallback: false,
      allowGroundedWeather: true
    }
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  timeline.length = 0;

  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-23T18:00:00Z"));

  vi.mocked(invokeAiGateway).mockImplementation(
    async request => {
      timeline.push(request.capability);

      if (request.capability === "intent.classify") {
        return {
          ok: true,
          output: JSON.stringify(intent),
          provenance: { provider: "gemini" }
        } as never;
      }

      if (request.capability === "conversation.answer") {
        return {
          ok: true,
          output: JSON.stringify({
            opening: "checked",
            sections: ["probability","rainfall"]
          }),
          provenance: { provider: "gemini" }
        } as never;
      }

      throw new Error("UNEXPECTED_AI_CAPABILITY");
    }
  );

  network.mockReset();

  network.mockImplementation(async (input: unknown) => {
    const url = new URL(String(input));

    if (url.hostname === "geocoding-api.open-meteo.com") {
      timeline.push("weather.geocoding");

      return Response.json({
        results: [{
          name: "ขอนแก่น",
          latitude: 16.4419,
          longitude: 102.836,
          timezone: "Asia/Bangkok",
          country: "Thailand"
        }]
      });
    }

    if (url.hostname === "api.open-meteo.com") {
      timeline.push("weather.forecast");

      return Response.json({
        latitude: 16.4419,
        longitude: 102.836,
        timezone: "Asia/Bangkok",
        daily: {
          time: ["2026-12-24","2026-12-25"],
          precipitation_probability_max: [70,20],
          precipitation_sum: [5,0]
        },
        daily_units: {
          precipitation_probability_max: "%",
          precipitation_sum: "mm"
        }
      });
    }

    throw new Error("UNEXPECTED_NETWORK_DESTINATION");
  });

  vi.stubGlobal("fetch",network);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("DNA OS complete cognitive chain", () => {

  it("executes the entire weather chain in order", async () => {
    const result = await ask();

    console.log("QUESTION:",question);
    console.log("TIMELINE:",timeline);
    console.log("ANSWER:",result.text);

    expect(timeline).toEqual([
      "intent.classify",
      "weather.geocoding",
      "weather.forecast",
      "conversation.answer"
    ]);

    expect(invokeAiGateway).toHaveBeenCalledTimes(2);
    expect(network).toHaveBeenCalledTimes(2);
    expect(requireProviderConnector).toHaveBeenCalledTimes(2);

    const draft =
      vi.mocked(invokeAiGateway).mock.calls[1][0];

    const evidence = JSON.parse(draft.prompt);

    expect(evidence.date).toBe("2026-12-25");

    expect(
      evidence.facts.precipitation_probability_max
    ).toBe(20);

    expect(evidence.facts.precipitation_sum).toBe(0);

    expect(result.text).toContain("ขอนแก่น");
    expect(result.text).toContain("20%");
    expect(result.text).toContain("0 มม.");
    expect(result.text).toContain("Open-Meteo");
    expect(result.text).not.toContain("70%");
    expect(result.text).not.toContain("traceId");
  });

  it("stops before tools when AI invents a command", async () => {
    vi.mocked(invokeAiGateway).mockResolvedValueOnce({
      ok: true,
      output: JSON.stringify({
        ...intent,
        intent: "document.create"
      }),
      provenance: { provider: "gemini" }
    } as never);

    await ask();

    expect(network).not.toHaveBeenCalled();
    expect(invokeAiGateway).toHaveBeenCalledTimes(1);
  });

  it("stops before drafting when provider fails", async () => {
    network.mockRejectedValueOnce(
      new Error("SIMULATED_NETWORK_FAILURE")
    );

    const result = await ask();

    expect(invokeAiGateway).toHaveBeenCalledTimes(1);
    expect(result.text).not.toContain("20%");
    expect(result.text).not.toContain("SIMULATED_NETWORK_FAILURE");
  });

  it("rejects fabricated AI answers", async () => {
    vi.mocked(invokeAiGateway)
      .mockResolvedValueOnce({
        ok:true,
        output:JSON.stringify(intent),
        provenance:{provider:"gemini"}
      } as never)
      .mockResolvedValueOnce({
        ok:true,
        output:JSON.stringify({
          opening:"checked",
          sections:["probability","rainfall"],
          inventedRain:99
        }),
        provenance:{provider:"gemini"}
      } as never);

    const result = await ask();

    expect(invokeAiGateway).toHaveBeenCalledTimes(2);
    expect(result.text).not.toContain("99%");
    expect(result.text).not.toContain("inventedRain");
  });
});
