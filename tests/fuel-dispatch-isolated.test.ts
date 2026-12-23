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


import {
  dispatch,
  isRegistered,
  getCommandDef
} from "@/engines/validation/dispatcher";

describe("Fuel central dispatch", () => {

  it("finds the registered command", () => {
    expect(isRegistered("fuel.price.live")).toBe(true);
    expect(getCommandDef("fuel.price.live")).toBeTruthy();
  });

  it("routes through dispatcher and connector", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json(validPayload())
    );

    const result = await dispatch(
      "fuel.price.live",
      { language: "th" }
    );

    console.log("DISPATCH RESULT:", JSON.stringify(result));

    expect(requireProviderConnector).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const output = JSON.stringify(result);
    expect(output).toContain("Benzine 95");
    expect(output).toContain("31.5");
  });

});
