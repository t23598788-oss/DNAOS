import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fetchFuelPrices, getAllBangchakFuelPrices, FuelPriceAdapterError } from "@/engines/fuel-live";
import { requireProviderConnector } from "@/core/connector-loader";
import { supabaseAdmin } from "@/gateway/supabase";

vi.mock("@/core/connector-loader", () => ({
  requireProviderConnector: vi.fn(),
  ConnectorRejectedError: class extends Error {},
}));

vi.mock("@/gateway/supabase", () => ({
  supabaseAdmin: vi.fn(() => ({})),
}));

const fetchMock = vi.fn();

function validItem(overrides: Record<string, unknown> = {}) {
  return {
    OilName: "Benzine 95",
    PriceYesterday: 30,
    PriceToday: 31.5,
    PriceTomorrow: 32,
    PriceDifYesterday: 1.5,
    PriceDifTomorrow: 0.5,
    Icon: "",
    IconWeb: "",
    IconWeb2: "",
    IconWeb3: "",
    IconWeb4: "",
    IconWeb5: "",
    ...overrides,
  };
}

function validPayload(gasList: unknown = null, itemOverrides: Record<string, unknown> = {}) {
  return [
    {
      OilPriceID: 123,
      Banner: "banner",
      BannerUrl: "https://example.test/banner",
      BannerPoint: "",
      BannerUrlPoint: "",
      OilDateNow: "2026-12-23",
      OilPriceDate: "2026-12-23",
      OilPriceTime: "10:00",
      OilMessageDate: "2026-12-23",
      OilMessageTime: "10:00",
      ScreenType: 1,
      OilRemark: "remark",
      OilRemark2: "remark2",
      OilList: JSON.stringify([validItem(itemOverrides)]),
      GasList: gasList,
    },
  ];
}

beforeEach(() => {
  vi.mocked(supabaseAdmin).mockReturnValue({} as never);
  vi.mocked(requireProviderConnector).mockResolvedValue({} as never);
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("fuel-live adapter", () => {
  it("returns a valid Bangchak response", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(validPayload()));
    const result = await fetchFuelPrices({});
    expect(result.oilPriceId).toBe(123);
    expect(result.oilList).toHaveLength(1);
    expect(result.oilList[0]).toMatchObject({ oilName: "Benzine 95", priceToday: 31.5 });
    expect(result.gasList).toBeNull();
  });

  it("parses GasList supplied as a JSON array string", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(validPayload(JSON.stringify([{ name: "LPG" }]))));
    const result = await fetchFuelPrices({});
    expect(result.gasList).toEqual([{ name: "LPG" }]);
  });

  it("preserves null GasList when it is genuinely absent", async () => {
    const payload = validPayload();
    delete (payload[0] as Record<string, unknown>).GasList;
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    const result = await fetchFuelPrices({});
    expect(result.gasList).toBeNull();
  });

  it("rejects an empty provider payload", async () => {
    fetchMock.mockResolvedValueOnce(Response.json([]));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects a null provider row", async () => {
    fetchMock.mockResolvedValueOnce(Response.json([null]));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects an invalid oil item", async () => {
    const payload = validPayload();
    (payload[0] as Record<string, unknown>).OilList = JSON.stringify([null]);
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects a null price", async () => {
    const payload = validPayload(null, { PriceToday: null });
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects an empty price", async () => {
    const payload = validPayload(null, { PriceToday: "" });
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects a non-finite price", async () => {
    const payload = validPayload(null, { PriceToday: "not-a-number" });
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects an invalid numeric price string", async () => {
    const payload = validPayload(null, { PriceToday: "Infinity" });
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "response_validation",
      code: "INVALID_RESPONSE",
    });
  });

  it("rejects an invalid fuel language", async () => {
    await expect(fetchFuelPrices({ language: "fr" })).rejects.toMatchObject({
      stage: "input_validation",
      code: "INVALID_PARAMETER",
    });
  });

  it("wraps connector rejection", async () => {
    vi.mocked(requireProviderConnector).mockRejectedValueOnce(new Error("connector rejected"));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "connector_authorization",
      code: "CONNECTOR_REJECTED",
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("wraps a missing Supabase database", async () => {
    vi.mocked(supabaseAdmin).mockImplementationOnce(() => {
      throw new Error("supabaseUrl is required.");
    });
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "connector_authorization",
      code: "CONNECTOR_DATABASE_UNAVAILABLE",
    });
  });

  it("wraps a timeout", async () => {
    fetchMock.mockRejectedValueOnce(Object.assign(new Error("timeout"), { name: "TimeoutError" }));
    await expect(fetchFuelPrices({})).rejects.toMatchObject({
      stage: "network_connection",
      code: "TIMEOUT",
      retryEligible: true,
    });
  });

  it("keeps getAllBangchakFuelPrices backward compatible on success", async () => {
    fetchMock.mockResolvedValueOnce(Response.json(validPayload()));
    const result = await getAllBangchakFuelPrices();
    expect(result).toEqual({
      prices: [{ name: "Benzine 95", priceToday: 31.5 }],
      effectiveDate: "2026-12-23",
    });
  });

  it("returns null from getAllBangchakFuelPrices on invalid prices", async () => {
    const payload = validPayload(null, { PriceToday: null });
    fetchMock.mockResolvedValueOnce(Response.json(payload));
    expect(await getAllBangchakFuelPrices()).toBeNull();
  });
});
