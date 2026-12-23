import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { answerExternalFact } from "@/cognitive/pipeline";
import { triggerWeather, triggerGeocoding } from "@/engines/validation/dispatcher";
import { getCustomerGps } from "@/services/supabase/queries";
import { getTrustedDate, getBusinessTimezone } from "@/core/runtime/time";

vi.mock("@/engines/validation/dispatcher", () => ({
  triggerWeather: vi.fn(),
  triggerGeocoding: vi.fn(),
  dispatch: vi.fn(),
}));

vi.mock("@/services/supabase/queries", () => ({
  getCustomerGps: vi.fn(),
}));

vi.mock("@/core/runtime/time", () => ({
  getTrustedDate: vi.fn(() => new Date("2026-01-15T03:00:00.000Z")),
  getBusinessTimezone: vi.fn(() => "Asia/Bangkok"),
  getTrustedTime: vi.fn(() => "2026-01-15T03:00:00.000Z"),
}));

function okGeo(results: unknown[]) {
  return { ok: true, command: "weather.geocoding", data: { results }, requires_confirmation: false, violations: [] } as any;
}

function okWeather(data: unknown) {
  return { ok: true, command: "weather.forecast", data, requires_confirmation: false, violations: [] } as any;
}

const weatherData = {
  current: { temperature_2m: 30, weather_code: 0, precipitation: 0 },
  daily: {
    time: ["2026-01-15", "2026-01-16"],
    weather_code: [0, 1],
    precipitation_probability_max: [10, 20],
    precipitation_sum: [0, 1],
    temperature_2m_max: [32, 33],
    temperature_2m_min: [24, 25],
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(getTrustedDate).mockReturnValue(new Date("2026-01-15T03:00:00.000Z"));
  vi.mocked(getBusinessTimezone).mockReturnValue("Asia/Bangkok");
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("weather location and time integration", () => {
  it("resolves a named location via triggerGeocoding", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockResolvedValueOnce(okWeather(weatherData));

    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");

    expect(triggerGeocoding).toHaveBeenCalled();
    expect(triggerWeather).toHaveBeenCalled();
    const params = vi.mocked(triggerWeather).mock.calls[0][0] as any;
    expect(params.latitude).toBe(13.75);
    expect(params.longitude).toBe(100.5);
    expect(params.current).toEqual(["temperature_2m", "precipitation", "weather_code"]);
    expect(params.daily).toEqual(["weather_code", "precipitation_probability_max", "precipitation_sum", "temperature_2m_max", "temperature_2m_min"]);
    expect(reply?.text).toContain("Bangkok");
  });

  it("asks for location when customer GPS is missing", async () => {
    vi.mocked(getCustomerGps).mockResolvedValueOnce(null as any);
    const reply = await answerExternalFact("สภาพอากาศ", { id: "c1", name: "Customer One" });
    expect(reply?.text).toContain("ต้องการตรวจสอบสภาพอากาศที่จังหวัดหรือเมืองไหนครับ");
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("asks for location when there is no known customer", async () => {
    const reply = await answerExternalFact("สภาพอากาศ");
    expect(reply?.text).toContain("ต้องการตรวจสอบสภาพอากาศที่จังหวัดหรือเมืองไหนครับ");
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("handles ambiguous locations with clarification", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([
        { name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok", country: "Thailand" },
        { name: "Bangkok", latitude: 40.0, longitude: -75.0, timezone: "America/New_York", country: "USA" },
      ]),
    );
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply?.text).toContain("หลายสถานที่");
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("uses tomorrow offset", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockResolvedValueOnce(okWeather(weatherData));
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ พรุ่งนี้");
    const params = vi.mocked(triggerWeather).mock.calls[0][0] as any;
    expect(params.forecast_days).toBe(2);
    expect(reply?.text).toContain("พรุ่งนี้");
  });

  it("rolls over month boundary within horizon", async () => {
    vi.mocked(getTrustedDate).mockReturnValue(new Date("2026-01-28T03:00:00.000Z"));
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockResolvedValueOnce(okWeather(weatherData));
    await answerExternalFact("สภาพอากาศ กรุงเทพ วันที่ 2");
    const params = vi.mocked(triggerWeather).mock.calls[0][0] as any;
    expect(params.forecast_days).toBe(6); // Jan28 -> Feb2 = 5 days + 1
  });

  it("resolves month boundaries for a future day", async () => {
    // now = Jan 15; asking day 20 -> same month, offset 5
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockResolvedValueOnce(okWeather(weatherData));
    await answerExternalFact("สภาพอากาศ กรุงเทพ วันที่ 20");
    const params = vi.mocked(triggerWeather).mock.calls[0][0] as any;
    expect(params.forecast_days).toBe(6); // offset 5 + 1
  });

  it("rolls over to next month at boundary", async () => {
    // now = Jan 15; asking day 2 -> Feb 2, offset 18? Jan15->Feb2 = 18 days (>15) => invalid
    // Use day 20? already. Use a case that rolls: day 5 in Feb is 21 days away -> invalid message.
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ วันที่ 5");
    // Jan 15 -> Feb 5 = 21 days, beyond 16-day horizon
    expect(reply?.text).toContain("ไม่ถูกต้องหรืออยู่นอกช่วง");
  });

  it("rejects invalid dates", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ วันที่ 32");
    expect(reply?.text).toContain("ไม่ถูกต้องหรืออยู่นอกช่วง");
    expect(triggerWeather).not.toHaveBeenCalled();
  });

  it("handles connector rejection with a friendly message", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockResolvedValueOnce({
      ok: false, command: "weather.forecast", data: null, requires_confirmation: false,
      violations: ["CONNECTOR_REJECTED"], diagnostic: { errorCode: "CONNECTOR_REJECTED" },
    } as any);
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply?.text).toContain("เรียกข้อมูลอากาศไม่สำเร็จ");
    expect(reply?.text).not.toContain("CONNECTOR_REJECTED");
  });

  it("handles triggerWeather throwing", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce(
      okGeo([{ name: "Bangkok", latitude: 13.75, longitude: 100.5, timezone: "Asia/Bangkok" }]),
    );
    vi.mocked(triggerWeather).mockRejectedValueOnce(new Error("boom"));
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply?.text).toContain("เรียกข้อมูลอากาศไม่สำเร็จ");
  });

  it("handles geocoding connector rejection", async () => {
    vi.mocked(triggerGeocoding).mockResolvedValueOnce({
      ok: false, command: "weather.geocoding", data: null, requires_confirmation: false,
      violations: ["CONNECTOR_REJECTED"],
    } as any);
    const reply = await answerExternalFact("สภาพอากาศ กรุงเทพ");
    expect(reply?.text).toContain("เรียกข้อมูลสถานที่ไม่สำเร็จ");
    expect(triggerWeather).not.toHaveBeenCalled();
  });
});
