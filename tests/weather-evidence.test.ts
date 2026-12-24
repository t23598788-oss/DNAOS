import { describe, it, expect, vi, beforeEach } from "vitest";

vi.mock("@/engines/validation/dispatcher", () => ({
  triggerWeather: vi.fn(),
  triggerGeocoding: vi.fn()
}));

vi.mock("@/services/ai/gateway", () => ({
  invokeAiGateway: vi.fn()
}));

vi.mock("@/core/runtime/time", () => ({
  getTrustedDate: () => new Date("2026-12-23T18:00:00Z"),
  getTrustedTime: () => "2026-12-23T18:00:00Z"
}));

import {
  triggerWeather,
  triggerGeocoding
} from "@/engines/validation/dispatcher";

import { invokeAiGateway } from "@/services/ai/gateway";

import {
  resolveWeatherEvidence,
  interpretAndResolveWeather
} from "@/cognitive/weather-evidence";

import type { InterpretedIntent } from "@/cognitive/llm-interpreter";

const intent: InterpretedIntent = {
  intent: "weather.forecast",
  location: "ขอนแก่น",
  relativeTime: "tomorrow",
  requestedData: ["rain_probability", "precipitation"],
  needsClarification: false
};

const place = {
  name: "Khon Kaen",
  latitude: 16.4419,
  longitude: 102.836,
  timezone: "Asia/Bangkok"
};

function geo(results: unknown[]) {
  vi.mocked(triggerGeocoding).mockResolvedValue({
    ok: true,
    data: { results },
    diagnostic: { traceId: "geo-1" }
  } as never);
}

function weather(
  dates = ["2026-12-24", "2026-12-25"],
  probability: unknown = 20,
  rain: unknown = 0
) {
  vi.mocked(triggerWeather).mockResolvedValue({
    ok: true,
    data: {
      timezone: "Asia/Bangkok",
      daily: {
        time: dates,
        precipitation_probability_max: [70, probability],
        precipitation_sum: [5, rain]
      },
      daily_units: {
        precipitation_probability_max: "%",
        precipitation_sum: "mm"
      }
    },
    diagnostic: { traceId: "weather-1" }
  } as never);
}

beforeEach(() => {
  vi.resetAllMocks();
  geo([place]);
  weather();
});

describe("DNA OS weather evidence", () => {
  it("connects AI interpretation to central tools", async () => {
    vi.mocked(invokeAiGateway).mockResolvedValue({
      ok: true,
      output: JSON.stringify(intent),
      provenance: { provider: "gemini" }
    } as never);

    const r = await interpretAndResolveWeather(
      "พรุ่งนี้ขอนแก่นฝนจะตกไหม",
      { ownerId: "test-owner", sessionId: "test-session" }
    );

    expect(r.ok).toBe(true);
    expect(invokeAiGateway).toHaveBeenCalledTimes(1);
    expect(triggerGeocoding).toHaveBeenCalledTimes(1);
    expect(triggerWeather).toHaveBeenCalledTimes(1);

    if (r.ok) {
      console.log("EVIDENCE:", JSON.stringify(r.evidence,null,2));
      expect(r.evidence.date).toBe("2026-12-25");
      expect(r.evidence.facts.precipitation_probability_max).toBe(20);
      expect(r.evidence.facts.precipitation_sum).toBe(0);
      expect(r.evidence.forecastTraceId).toBe("weather-1");
    }
  });

  it("uses provider coordinates", async () => {
    await resolveWeatherEvidence(intent);
    expect(triggerWeather).toHaveBeenCalledWith(
      expect.objectContaining({
        latitude: place.latitude,
        longitude: place.longitude,
        timezone: place.timezone
      })
    );
  });

  it("blocks ambiguous locations", async () => {
    geo([place, place]);
    const r = await resolveWeatherEvidence(intent);
    expect(r.ok).toBe(false);
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("blocks missing locations", async () => {
    geo([]);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("blocks invalid coordinates", async () => {
    geo([{ ...place, latitude: 120 }]);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("blocks missing timezone", async () => {
    geo([{ ...place, timezone: "auto" }]);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("blocks wrong forecast date", async () => {
    weather(["2026-01-15","2026-01-16"]);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("blocks duplicate forecast dates", async () => {
    weather(["2026-12-25","2026-12-25"]);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("rejects invalid probability", async () => {
    weather(undefined, 120);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("rejects missing evidence", async () => {
    weather(undefined, null);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("rejects negative rainfall", async () => {
    weather(undefined, 20, -5);
    expect((await resolveWeatherEvidence(intent)).ok).toBe(false);
  });

  it("stops when clarification is required", async () => {
    const r = await resolveWeatherEvidence({
      ...intent,
      needsClarification: true
    });
    expect(r.ok).toBe(false);
    expect(triggerGeocoding).not.toHaveBeenCalled();
  });

  it("stops if AI gateway fails", async () => {
    vi.mocked(invokeAiGateway).mockRejectedValue(
      new Error("gateway failure")
    );

    const r = await interpretAndResolveWeather(
      "พรุ่งนี้ขอนแก่นฝนจะตกไหม",
      { ownerId: "test-owner", sessionId: "test-session" }
    );

    expect(r.ok).toBe(false);
    expect(triggerGeocoding).not.toHaveBeenCalled();
    expect(triggerWeather).not.toHaveBeenCalled();
  });
});
