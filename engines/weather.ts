import {
  EngineExecutionError,
  type DiagnosticErrorCode,
  type DiagnosticFailureStage,
} from "@/core/shared/types";

export class WeatherEngineError extends EngineExecutionError {
  constructor(stage: DiagnosticFailureStage, code: DiagnosticErrorCode, message: string, retryEligible = false) {
    super(stage, code, message, retryEligible);
    this.name = "WeatherEngineError";
  }
}

// Weather Engine — Open-Meteo capability surface through the Connector Run Gate.
//
// All provider communication for every documented Open-Meteo endpoint lives
// here. The caller supplies all API parameters (latitude, longitude, daily,
// hourly, timezone, forecast_days, models, start_date, end_date, etc.). There
// is no hardcoded location, no geocoding, no date interpretation, and no
// second Open-Meteo caller outside this module. Execution is gated by the
// existing "open-meteo" provider connector (core/connector-loader.ts
// requireProviderConnector). No auto-enable.

const OPEN_METEO_ENDPOINTS = {
  forecast: "https://api.open-meteo.com/v1/forecast",
  historical: "https://archive-api.open-meteo.com/v1/archive",
  historicalForecast: "https://historical-forecast-api.open-meteo.com/v1/forecast",
  marine: "https://marine-api.open-meteo.com/v1/marine",
  airQuality: "https://air-quality-api.open-meteo.com/v1/air-quality",
  flood: "https://flood-api.open-meteo.com/v1/flood",
  ensemble: "https://ensemble-api.open-meteo.com/v1/ensemble",
  climate: "https://climate-api.open-meteo.com/v1/climate",
  seasonal: "https://seasonal-api.open-meteo.com/v1/seasonal",
  elevation: "https://api.open-meteo.com/v1/elevation",
  geocoding: "https://geocoding-api.open-meteo.com/v1/search",
} as const;

async function gatedFetch(
  baseUrl: string,
  params: Record<string, unknown>,
): Promise<unknown> {
  const { requireProviderConnector } = await import("@/core/connector-loader");
  const { supabaseAdmin } = await import("@/gateway/supabase");

  let db: ReturnType<typeof supabaseAdmin>;
  try {
    db = supabaseAdmin();
  } catch (err) {
    throw new WeatherEngineError("connector_authorization", "CONNECTOR_DATABASE_UNAVAILABLE", err instanceof Error ? err.message : String(err), false);
  }
  if (!db) throw new WeatherEngineError("connector_authorization", "CONNECTOR_DATABASE_UNAVAILABLE", "CONNECTOR_DATABASE_UNAVAILABLE", false);

  try {
    await requireProviderConnector(db, "open-meteo", "engines.weather");
  } catch (err) {
    throw new WeatherEngineError("connector_authorization", "CONNECTOR_REJECTED", err instanceof Error ? err.message : String(err), false);
  }

  const url = new URL(baseUrl);

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;

    if (Array.isArray(value)) {
      url.searchParams.set(key, value.join(","));
    } else if (
      typeof value === "string" ||
      typeof value === "number" ||
      typeof value === "boolean"
    ) {
      url.searchParams.set(key, String(value));
    } else {
      throw new WeatherEngineError("engine_execution", "INVALID_PARAMETER", "INVALID_WEATHER_PARAMETER: " + key, false);
    }
  }

  let response: Response;
  try {
    response = await fetch(url, {
      signal: AbortSignal.timeout(8000),
      redirect: "error",
    });
  } catch (err) {
    if (err instanceof Error && err.name === "TimeoutError") {
      throw new WeatherEngineError("network_connection", "TIMEOUT", "OPEN_METEO_TIMEOUT", true);
    }
    throw new WeatherEngineError("network_connection", "NETWORK_FAILURE", err instanceof Error ? err.message : String(err), true);
  }

  if (!response.ok) {
    const retryEligible = response.status >= 500 || response.status === 429;
    throw new WeatherEngineError("provider_response", "PROVIDER_ERROR", "OPEN_METEO_HTTP_" + response.status, retryEligible);
  }

  let body: unknown;
  try {
    body = await response.json();
  } catch (err) {
    throw new WeatherEngineError("response_validation", "INVALID_RESPONSE", err instanceof Error ? err.message : String(err), false);
  }

  if (body === null || body === undefined) {
    throw new WeatherEngineError("response_validation", "MISSING_RESPONSE", "OPEN_METEO_EMPTY_BODY", false);
  }

  // Validate response structure per endpoint contract (valid JSON alone is not enough).
  if (typeof body !== "object" || Array.isArray(body)) {
    throw new WeatherEngineError("response_validation", "INVALID_RESPONSE", "OPEN_METEO_INVALID_BODY", false);
  }
  const obj = body as Record<string, unknown>;
  if (obj.error === true) {
    throw new WeatherEngineError("provider_response", "PROVIDER_ERROR", String(obj.reason ?? "OPEN_METEO_ERROR"), false);
  }
  if (baseUrl.includes("geocoding-api")) {
    if (obj.results !== undefined && !Array.isArray(obj.results)) {
      throw new WeatherEngineError("response_validation", "INVALID_RESPONSE", "OPEN_METEO_INVALID_GEOCODING", false);
    }
  } else if (baseUrl.includes("/v1/elevation")) {
    if (!Array.isArray(obj.elevation)) {
      throw new WeatherEngineError("response_validation", "INVALID_RESPONSE", "OPEN_METEO_INVALID_ELEVATION", false);
    }
  } else {
    if (typeof obj.latitude !== "number" || typeof obj.longitude !== "number") {
      throw new WeatherEngineError("response_validation", "INVALID_RESPONSE", "OPEN_METEO_INVALID_FORECAST", false);
    }
  }

  return body;
}

export async function fetchWeather(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.forecast, params);
}

export async function fetchHistoricalWeather(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.historical, params);
}

export async function fetchHistoricalForecast(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.historicalForecast, params);
}

export async function fetchMarine(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.marine, params);
}

export async function fetchAirQuality(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.airQuality, params);
}

export async function fetchFlood(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.flood, params);
}

export async function fetchEnsemble(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.ensemble, params);
}

export async function fetchClimate(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.climate, params);
}

export async function fetchSeasonal(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.seasonal, params);
}

export async function fetchElevation(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.elevation, params);
}

export async function fetchGeocoding(
  params: Record<string, unknown> = {},
): Promise<unknown> {
  return gatedFetch(OPEN_METEO_ENDPOINTS.geocoding, params);
}