import {
  describe, it, expect, vi, beforeEach, afterEach
} from "vitest";

import * as dispatcher from "@/engines/validation/dispatcher";
import { fetchWeather } from "@/engines/weather";
import { requireProviderConnector } from "@/core/connector-loader";

vi.mock("@/core/connector-loader", () => ({
  requireProviderConnector: vi.fn(),
  ConnectorRejectedError: class extends Error {},
}));

vi.mock("@/gateway/supabase", () => ({
  supabaseAdmin: vi.fn(() => ({})),
}));

const mockFetch = vi.fn();

beforeEach(() => {
  vi.clearAllMocks();
  mockFetch.mockReset();
  vi.mocked(requireProviderConnector).mockResolvedValue({} as never);
  vi.stubGlobal("fetch", mockFetch);
});

afterEach(() => vi.unstubAllGlobals());

const routes = [
  ["forecast","triggerWeather","api","forecast"],
  ["historical","triggerHistoricalWeather","archive-api","archive"],
  ["historical_forecast","triggerHistoricalForecast","historical-forecast-api","forecast"],
  ["marine","triggerMarineWeather","marine-api","marine"],
  ["air_quality","triggerAirQuality","air-quality-api","air-quality"],
  ["flood","triggerFlood","flood-api","flood"],
  ["ensemble","triggerEnsemble","ensemble-api","ensemble"],
  ["climate","triggerClimate","climate-api","climate"],
  ["seasonal","triggerSeasonal","seasonal-api","seasonal"],
  ["elevation","triggerElevation","api","elevation"],
  ["geocoding","triggerGeocoding","geocoding-api","search"],
] as const;

describe("Weather central routing", () => {
  for (const [name, trigger, host, path] of routes) {
    it("weather." + name, async () => {
      const command = "weather." + name;

      expect(dispatcher.isRegistered(command)).toBe(true);

      const params = name === "geocoding"
        ? { name: "Khon Kaen" }
        : { latitude: 16.4419, longitude: 102.835 };

      const body = name === "geocoding"
        ? { results: [{ name: "Khon Kaen" }] }
        : name === "elevation"
        ? { elevation: [150] }
        : { latitude: 16.4419, longitude: 102.835 };

      mockFetch.mockResolvedValueOnce(Response.json(body));

      const result = await dispatcher[trigger](params);

      expect(result.ok, JSON.stringify(result)).toBe(true);
      expect(result.command).toBe(command);
      expect(result.data).toEqual(body);
      expect(requireProviderConnector).toHaveBeenCalledTimes(1);
      expect(requireProviderConnector).toHaveBeenCalledWith(
        expect.anything(), "open-meteo", "engines.weather"
      );
      expect(mockFetch).toHaveBeenCalledTimes(1);

      const url = new URL(String(mockFetch.mock.calls[0][0]));
      expect(url.origin).toBe("https://" + host + ".open-meteo.com");
      expect(url.pathname).toBe("/v1/" + path);

      for (const [key,value] of Object.entries(params)) {
        expect(url.searchParams.get(key)).toBe(String(value));
      }
    });
  }
});

describe("Weather protection and diagnostics", () => {
  it("rejects disabled connector before network", async () => {
    vi.mocked(requireProviderConnector)
      .mockRejectedValueOnce(new Error("DISABLED"));

    await expect(fetchWeather({})).rejects.toMatchObject({
      code: "CONNECTOR_REJECTED"
    });

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects invalid response", async () => {
    mockFetch.mockResolvedValueOnce(Response.json({}));

    await expect(fetchWeather({})).rejects.toMatchObject({
      code: "INVALID_RESPONSE"
    });
  });

  it("rejects missing response", async () => {
    mockFetch.mockResolvedValueOnce(Response.json(null));

    await expect(fetchWeather({})).rejects.toMatchObject({
      code: "MISSING_RESPONSE"
    });
  });

  it("handles provider rate limit", async () => {
    mockFetch.mockResolvedValueOnce(
      new Response("", { status: 429 })
    );

    await expect(fetchWeather({})).rejects.toMatchObject({
      code: "PROVIDER_ERROR",
      retryEligible: true
    });
  });

  it("handles timeout", async () => {
    const error = new Error("timeout");
    error.name = "TimeoutError";

    mockFetch.mockRejectedValueOnce(error);

    await expect(fetchWeather({})).rejects.toMatchObject({
      code: "TIMEOUT",
      retryEligible: true
    });
  });

  it("rejects invalid parameter objects", async () => {
    await expect(fetchWeather({
      latitude: { invalid: true }
    })).rejects.toMatchObject({
      code: "INVALID_PARAMETER"
    });

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("preserves timezone and array parameters", async () => {
    mockFetch.mockResolvedValueOnce(Response.json({
      latitude: 16.4, longitude: 102.8
    }));

    await fetchWeather({
      timezone: "Asia/Bangkok",
      daily: ["rain_sum", "temperature_2m_max"]
    });

    const url = new URL(String(mockFetch.mock.calls[0][0]));

    expect(url.searchParams.get("timezone")).toBe("Asia/Bangkok");
    expect(url.searchParams.get("daily"))
      .toBe("rain_sum,temperature_2m_max");
  });
});
