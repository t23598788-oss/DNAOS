import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// Infrastructure mocks only.
vi.mock("@/core/connector-loader", () => ({
  requireProviderConnector: vi.fn(async () => ({})),
  ConnectorRejectedError: class extends Error {},
}));

vi.mock("@/gateway/supabase", () => ({
  supabaseAdmin: vi.fn(() => ({})),
}));

vi.mock("@/services/supabase/queries", () => ({
  getCustomerGps: vi.fn(),
}));

import { answerExternalFact } from "@/cognitive/pipeline";
import { triggerWeather, triggerGeocoding } from "@/engines/validation/dispatcher";

const fetchMock = vi.fn();

const geocodingResponse = {
  results: [
    {
      id: 1,
      name: "Khon Kaen",
      latitude: 16.4419,
      longitude: 102.836,
      timezone: "Asia/Bangkok",
      country: "Thailand",
      admin1: "Khon Kaen",
    },
  ],
};

const weatherResponse = {
  latitude: 16.4419,
  longitude: 102.836,
  timezone: "Asia/Bangkok",
  current: { temperature_2m: 29, weather_code: 61, precipitation: 1.2 },
  daily: {
    time: ["2026-01-15", "2026-01-16"],
    weather_code: [61, 3],
    precipitation_probability_max: [70, 20],
    precipitation_sum: [5.0, 0.0],
    temperature_2m_max: [31, 32],
    temperature_2m_min: [23, 24],
  },
};

const ambiguousGeocodingResponse = {
  results: [
    { id: 1, name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok", country: "Thailand" },
    { id: 2, name: "Bangkok", latitude: 40.0, longitude: -75.0, timezone: "America/New_York", country: "USA" },
  ],
};

const emptyGeocodingResponse = { results: [] };

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

function mockFetchFor(geo: unknown, weather: unknown, weatherOk = true) {
  fetchMock.mockImplementation(async (url: any) => {
    const u = String(url);
    if (u.includes("geocoding-api")) {
      return new Response(JSON.stringify(geo), { status: 200, headers: { "content-type": "application/json" } });
    }
    if (u.includes("open-meteo.com")) {
      if (!weatherOk) {
        return new Response("server error", { status: 500 });
      }
      return new Response(JSON.stringify(weather), { status: 200, headers: { "content-type": "application/json" } });
    }
    return new Response("not found", { status: 404 });
  });
}

describe("weather location and time integration (real dispatcher/engine)", () => {
  it("verifies exact input: พรุ่งนี้ขอนแก่นฝนจะตกไหม", async () => {
    mockFetchFor(geocodingResponse, weatherResponse);

    const reply = await answerExternalFact("พรุ่งนี้ขอนแก่นฝนจะตกไหม");

    // Location resolution: geocoding called with Khon Kaen.
    const geoCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("geocoding-api"));
    expect(geoCalls.length).toBeGreaterThan(0);
    // Location query extracted as Thai "ขอนแก่น".
    expect(String(geoCalls[0][0])).toContain(encodeURIComponent("ขอนแก่น"));
    // And final response uses resolved place label Khon Kaen.
    expect(reply!.text).toContain("Khon Kaen");

    // Weather forecast called.
    const forecastCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("v1/forecast"));
    expect(forecastCalls.length).toBeGreaterThan(0);
    const forecastUrl = new URL(String(forecastCalls[0][0]));
    expect(forecastUrl.searchParams.get("latitude")).toBe("16.4419");
    expect(forecastUrl.searchParams.get("longitude")).toBe("102.836");
    expect(forecastUrl.searchParams.get("timezone")).toBe("Asia/Bangkok");
    expect(forecastUrl.searchParams.get("forecast_days")).toBe("2");
    // current & daily as comma-joined string arrays.
    expect(forecastUrl.searchParams.get("current")).toBe("temperature_2m,precipitation,weather_code");
    expect(forecastUrl.searchParams.get("daily")).toBe("weather_code,precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min");

    // Final human-readable response.
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("Khon Kaen");
    expect(reply!.text).toContain("พรุ่งนี้");
    // Meaningful rain answer, not just temperature/cloud.
    expect(reply!.text).toContain("โอกาสฝนตก 20%");
    expect(reply!.text).toContain("0 มม.");
    expect(reply!.text).toContain("°C");
  });

  it("connector rejection returns a friendly message", async () => {
    // Force connector rejection by making requireProviderConnector throw.
    const { requireProviderConnector } = await import("@/core/connector-loader");
    vi.mocked(requireProviderConnector).mockRejectedValueOnce(new Error("connector rejected"));

    mockFetchFor(geocodingResponse, weatherResponse);
    const reply = await answerExternalFact("พรุ่งนี้ขอนแก่นฝนจะตกไหม");
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("ไม่สำเร็จ");
    // No technical details.
    expect(reply!.text).not.toContain("connector rejected");
  });

  it("ambiguous location requests clarification", async () => {
    mockFetchFor(ambiguousGeocodingResponse, weatherResponse);
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("หลายสถานที่");
    // Weather should not be fetched.
    const forecastCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("v1/forecast"));
    expect(forecastCalls.length).toBe(0);
  });

  it("empty search results", async () => {
    mockFetchFor(emptyGeocodingResponse, weatherResponse);
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("ไม่พบสถานที่");
    const forecastCalls = fetchMock.mock.calls.filter((c) => String(c[0]).includes("v1/forecast"));
    expect(forecastCalls.length).toBe(0);
  });

  it("provider failure returns a friendly message", async () => {
    mockFetchFor(geocodingResponse, weatherResponse, false);
    const reply = await answerExternalFact("สภาพอากาศ ขอนแก่น");
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("ไม่สำเร็จ");
  });

  it("geocoding service failure is distinguished from empty results", async () => {
    // Make geocoding endpoint return 500.
    fetchMock.mockImplementation(async (url: any) => {
      const u = String(url);
      if (u.includes("geocoding-api")) {
        return new Response("server error", { status: 500 });
      }
      return new Response(JSON.stringify(weatherResponse), { status: 200, headers: { "content-type": "application/json" } });
    });
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply).not.toBeNull();
    expect(reply!.text).toContain("เรียกข้อมูลสถานที่ไม่สำเร็จ");
  });
});
