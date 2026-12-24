import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/services/ai/gateway", () => ({
  invokeAiGateway: vi.fn()
}));

vi.mock("@/engines/validation/dispatcher", () => ({
  triggerGeocoding: vi.fn(),
  triggerWeather: vi.fn()
}));

vi.mock("@/core/runtime/time", () => ({
  getTrustedDate: () => new Date("2026-12-23T18:00:00Z"),
  getTrustedTime: () => "2026-12-23T18:00:00Z"
}));

import { invokeAiGateway } from "@/services/ai/gateway";

import {
  triggerWeather,
  triggerGeocoding
} from "@/engines/validation/dispatcher";

import {
  answerGroundedWeather,
  renderVerifiedWeatherAnswer,
  type WeatherEvidence
} from "@/cognitive/weather-grounded-answer";

const question = "พรุ่งนี้ขอนแก่นฝนจะตกไหม";

const context = {
  ownerId: "test-owner",
  sessionId: "test-session"
};

const intent = {
  intent: "weather.forecast",
  location: "ขอนแก่น",
  relativeTime: "tomorrow",
  requestedData: ["rain_probability","precipitation"],
  needsClarification: false
};

const plan = {
  opening: "checked",
  sections: ["probability","rainfall"]
};

const evidence: WeatherEvidence = {
  source: "Open-Meteo",
  command: "weather.forecast",
  location: "ขอนแก่น",
  latitude: 16.4419,
  longitude: 102.836,
  timezone: "Asia/Bangkok",
  date: "2026-12-25",
  facts: {
    precipitation_probability_max: 20,
    precipitation_sum: 0
  },
  units: {
    precipitation_probability_max: "%",
    precipitation_sum: "mm"
  },
  retrievedAt: "2026-12-23T18:00:00Z",
  geocodingTraceId: "geo-1",
  forecastTraceId: "weather-1"
};

function ai(value: unknown) {
  vi.mocked(invokeAiGateway).mockResolvedValueOnce({
    ok: true,
    output: JSON.stringify(value),
    provenance: { provider: "gemini" }
  } as never);
}

beforeEach(() => {
  vi.resetAllMocks();

  vi.mocked(triggerGeocoding).mockResolvedValue({
    ok: true,
    data: {
      results: [{
        name: "ขอนแก่น",
        latitude: 16.4419,
        longitude: 102.836,
        timezone: "Asia/Bangkok"
      }]
    },
    diagnostic: { traceId: "geo-1" }
  } as never);

  vi.mocked(triggerWeather).mockResolvedValue({
    ok: true,
    data: {
      timezone: "Asia/Bangkok",
      daily: {
        time: ["2026-12-24","2026-12-25"],
        precipitation_probability_max: [70,20],
        precipitation_sum: [5,0]
      },
      daily_units: evidence.units
    },
    diagnostic: { traceId: "weather-1" }
  } as never);
});

describe("DNA OS two-round grounded answer", () => {
  it("completes both AI rounds through central evidence", async () => {
    ai(intent);
    ai(plan);

    const r = await answerGroundedWeather(question,context);

    expect(r.ok).toBe(true);
    expect(invokeAiGateway).toHaveBeenCalledTimes(2);

    const calls = vi.mocked(invokeAiGateway).mock.calls;

    expect(calls[0][0].capability).toBe("intent.classify");
    expect(calls[1][0].capability).toBe("conversation.answer");

    expect(calls[1][0].ownerId).toBe(context.ownerId);
    expect(calls[1][0].sessionId).toBe(context.sessionId);

    expect(triggerGeocoding).toHaveBeenCalledTimes(1);
    expect(triggerWeather).toHaveBeenCalledTimes(1);

    expect(
      JSON.parse(calls[1][0].prompt).facts
    ).toEqual(evidence.facts);

    if (r.ok) {
      console.log("=== VERIFIED SIMULATED ANSWER ===");
      console.log(r.text);
      expect(r.text).toContain("20%");
      expect(r.text).toContain("0 มม.");
      expect(r.text).toContain("ขอนแก่น");
      expect(r.text).toContain("Open-Meteo");
      expect(r.text).not.toContain("geo-1");
      expect(r.text).not.toContain("weather-1");
    }
  });

  it("rejects invented numbers", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify({...plan,rainPercent:90}),evidence
    )).toBeNull();
  });

  it("rejects unsupported claims", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify({...plan,text:"ไม่มีฝนแน่นอน"}),evidence
    )).toBeNull();
  });

  it("rejects missing evidence sections", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify({...plan,sections:["rainfall"]}),evidence
    )).toBeNull();
  });

  it("rejects duplicated evidence sections", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify({
        ...plan,sections:["rainfall","rainfall"]
      }),evidence
    )).toBeNull();
  });

  it("rejects invalid measurement units", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify(plan),
      {...evidence,units:{precipitation_sum:"inch"}}
    )).toBeNull();
  });

  it("preserves zero rainfall", () => {
    expect(renderVerifiedWeatherAnswer(
      JSON.stringify(plan),evidence
    )).toContain("0 มม.");
  });

  it("rejects free-form AI output", () => {
    expect(renderVerifiedWeatherAnswer(
      "พรุ่งนี้ขอนแก่นฝนไม่ตกครับ",evidence
    )).toBeNull();
  });

  it("does not draft without weather evidence", async () => {
    ai(intent);

    vi.mocked(triggerWeather).mockResolvedValue({
      ok:false,data:null
    } as never);

    const r = await answerGroundedWeather(question,context);

    expect(r.ok).toBe(false);
    expect(invokeAiGateway).toHaveBeenCalledTimes(1);
  });

  it("rejects fabricated second-round response", async () => {
    ai(intent);
    ai({...plan,temperature:45});

    const r = await answerGroundedWeather(question,context);

    expect(r.ok).toBe(false);
    expect(invokeAiGateway).toHaveBeenCalledTimes(2);
  });

  it("stops when interpretation fails", async () => {
    ai({intent:"document.create"});

    const r = await answerGroundedWeather(question,context);

    expect(r.ok).toBe(false);
    expect(invokeAiGateway).toHaveBeenCalledTimes(1);
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("handles second AI round failure", async () => {
    ai(intent);

    vi.mocked(invokeAiGateway).mockRejectedValueOnce(
      new Error("internal provider failure")
    );

    const r = await answerGroundedWeather(question,context);

    expect(r.ok).toBe(false);
    expect(JSON.stringify(r)).not.toContain(
      "internal provider failure"
    );
  });
});
