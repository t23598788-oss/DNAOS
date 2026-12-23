// Fuel Price Adapter — Bangchak public retail oil price API through the
// Connector Run Gate.
//
// Reuses the existing Bangchak implementation. The caller supplies optional
// language. There is no hardcoded product list, no date interpretation, and
// no second Bangchak caller outside this module. Execution is gated by the
// existing provider connector (core/connector-loader.ts
// requireProviderConnector). No auto-enable.

import type {
  DiagnosticErrorCode,
  DiagnosticFailureStage,
} from "@/core/shared/types";
import { EngineExecutionError } from "@/core/shared/types";

export interface BangchakOilListItem {
  oilName: string;
  priceYesterday: number;
  priceToday: number;
  priceTomorrow: number;
  priceDifYesterday: number;
  priceDifTomorrow: number;
  icon: string;
  iconWeb: string;
  iconWeb2: string;
  iconWeb3: string;
  iconWeb4: string;
  iconWeb5: string;
}

export interface BangchakFuelPriceResponse {
  oilPriceId: number;
  banner: string;
  bannerUrl: string;
  bannerPoint: string;
  bannerUrlPoint: string;
  oilDateNow: string;
  oilPriceDate: string;
  oilPriceTime: string;
  oilMessageDate: string;
  oilMessageTime: string;
  screenType: number;
  oilRemark: string;
  oilRemark2: string;
  oilList: BangchakOilListItem[];
  gasList: unknown[] | null;
}

export interface FuelPriceRow {
  name: string;
  priceToday: number;
}

export interface FuelPriceResult {
  prices: FuelPriceRow[];
  effectiveDate: string;
}

const BANGCHAK_API = "https://oil-price.bangchak.co.th/ApiOilPrice2/en";

export class FuelPriceAdapterError extends EngineExecutionError {
  constructor(stage: DiagnosticFailureStage, code: DiagnosticErrorCode, message: string, retryEligible = false) {
    super(stage, code, message, retryEligible);
    this.name = "FuelPriceAdapterError";
  }
}

function requireFiniteNumber(value: unknown, fieldName: string): number {
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", `BANGCHAK_INVALID_${fieldName}`, false);
    }
    return value;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", `BANGCHAK_MISSING_${fieldName}`, false);
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed)) {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", `BANGCHAK_INVALID_${fieldName}`, false);
    }
    return parsed;
  }
  throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", `BANGCHAK_INVALID_${fieldName}`, false);
}

async function gatedFetch(language: string): Promise<BangchakFuelPriceResponse> {
  const { requireProviderConnector } = await import("@/core/connector-loader");
  const { supabaseAdmin } = await import("@/gateway/supabase");

  let db: ReturnType<typeof supabaseAdmin>;
  try {
    db = supabaseAdmin();
  } catch (err) {
    throw new FuelPriceAdapterError("connector_authorization", "CONNECTOR_DATABASE_UNAVAILABLE", err instanceof Error ? err.message : String(err), false);
  }
  if (!db) throw new FuelPriceAdapterError("connector_authorization", "CONNECTOR_DATABASE_UNAVAILABLE", "CONNECTOR_DATABASE_UNAVAILABLE", false);

  try {
    await requireProviderConnector(db, "fuel-price", "engines.fuel-live");
  } catch (err) {
    throw new FuelPriceAdapterError("connector_authorization", "CONNECTOR_REJECTED", err instanceof Error ? err.message : String(err), false);
  }

  const url = BANGCHAK_API.replace(/\/en$/, `/${language}`);
  let response: Response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(5000), redirect: "error" });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new FuelPriceAdapterError("network_connection", "TIMEOUT", "BANGCHAK_TIMEOUT", true);
    }
    throw new FuelPriceAdapterError("network_connection", "NETWORK_FAILURE", err instanceof Error ? err.message : String(err), true);
  }

  if (!response.ok) {
    const retryEligible = response.status >= 500 || response.status === 429;
    throw new FuelPriceAdapterError("provider_response", "PROVIDER_ERROR", "BANGCHAK_HTTP_" + response.status, retryEligible);
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch (err) {
    throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", err instanceof Error ? err.message : String(err), false);
  }

  if (!Array.isArray(payload) || payload.length === 0) {
    throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_PAYLOAD", false);
  }

  const rowCandidate = payload[0];
  if (!rowCandidate || typeof rowCandidate !== "object" || Array.isArray(rowCandidate)) {
    throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_PROVIDER_ROW", false);
  }
  const row = rowCandidate as Record<string, unknown>;

  let oilListRaw: unknown;
  if (typeof row.OilList === "string") {
    try {
      oilListRaw = JSON.parse(row.OilList);
    } catch (err) {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", err instanceof Error ? err.message : String(err), false);
    }
  } else {
    oilListRaw = row.OilList;
  }

  if (!Array.isArray(oilListRaw)) {
    throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_OIL_LIST", false);
  }

  const oilList: BangchakOilListItem[] = oilListRaw.map((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_OIL_ITEM", false);
    }
    const o = item as Record<string, unknown>;
    return {
      oilName: String(o.OilName ?? ""),
      priceYesterday: requireFiniteNumber(o.PriceYesterday, "PriceYesterday"),
      priceToday: requireFiniteNumber(o.PriceToday, "PriceToday"),
      priceTomorrow: requireFiniteNumber(o.PriceTomorrow, "PriceTomorrow"),
      priceDifYesterday: requireFiniteNumber(o.PriceDifYesterday, "PriceDifYesterday"),
      priceDifTomorrow: requireFiniteNumber(o.PriceDifTomorrow, "PriceDifTomorrow"),
      icon: String(o.Icon ?? ""),
      iconWeb: String(o.IconWeb ?? ""),
      iconWeb2: String(o.IconWeb2 ?? ""),
      iconWeb3: String(o.IconWeb3 ?? ""),
      iconWeb4: String(o.IconWeb4 ?? ""),
      iconWeb5: String(o.IconWeb5 ?? ""),
    };
  });

  if (oilList.length === 0) {
    throw new FuelPriceAdapterError("response_validation", "MISSING_RESPONSE", "BANGCHAK_EMPTY_PRICES", false);
  }

  let gasListRaw: unknown = row.GasList;
  if (typeof gasListRaw === "string") {
    const trimmed = gasListRaw.trim();
    if (trimmed === "") {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_GAS_LIST", false);
    }
    try {
      gasListRaw = JSON.parse(trimmed);
    } catch (err) {
      throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", err instanceof Error ? err.message : String(err), false);
    }
  }
  let gasList: unknown[] | null;
  if (gasListRaw === null || gasListRaw === undefined) {
    gasList = null;
  } else if (Array.isArray(gasListRaw)) {
    gasList = gasListRaw;
  } else {
    throw new FuelPriceAdapterError("response_validation", "INVALID_RESPONSE", "BANGCHAK_INVALID_GAS_LIST", false);
  }

  return {
    oilPriceId: Number(row.OilPriceID),
    banner: String(row.Banner ?? ""),
    bannerUrl: String(row.BannerUrl ?? ""),
    bannerPoint: String(row.BannerPoint ?? ""),
    bannerUrlPoint: String(row.BannerUrlPoint ?? ""),
    oilDateNow: String(row.OilDateNow ?? ""),
    oilPriceDate: String(row.OilPriceDate ?? ""),
    oilPriceTime: String(row.OilPriceTime ?? ""),
    oilMessageDate: String(row.OilMessageDate ?? ""),
    oilMessageTime: String(row.OilMessageTime ?? ""),
    screenType: Number(row.ScreenType),
    oilRemark: String(row.OilRemark ?? ""),
    oilRemark2: String(row.OilRemark2 ?? ""),
    oilList,
    gasList,
  };
}

export async function fetchFuelPrices(params: Record<string, unknown> = {}): Promise<BangchakFuelPriceResponse> {
  const language = typeof params.language === "string" ? params.language : "en";
  if (language !== "en" && language !== "th") {
    throw new FuelPriceAdapterError("input_validation", "INVALID_PARAMETER", "INVALID_FUEL_LANGUAGE", false);
  }
  return gatedFetch(language);
}

// Backward-compatible wrapper for existing direct callers.
export async function getAllBangchakFuelPrices(): Promise<FuelPriceResult | null> {
  try {
    const data = await fetchFuelPrices({});
    return {
      prices: data.oilList.map((o) => ({ name: o.oilName, priceToday: o.priceToday })),
      effectiveDate: data.oilPriceDate,
    };
  } catch {
    return null;
  }
}