import {
  triggerGeocoding,
  triggerWeather
} from "@/engines/validation/dispatcher";

import {
  getTrustedDate,
  getTrustedTime
} from "@/core/runtime/time";

import {
  interpretWithLlm,
  parseInterpretedIntent,
  type InterpretedIntent,
  type InterpreterContext
} from "./llm-interpreter";

function targetDate(
  now: Date,
  timezone: string,
  offset: number
): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).formatToParts(now);

  const read = (key: string) =>
    Number(parts.find(p => p.type === key)?.value);

  return new Date(Date.UTC(
    read("year"),
    read("month") - 1,
    read("day") + offset
  )).toISOString().slice(0, 10);
}

function fail(error: string, traceId?: string) {
  return { ok: false as const, error, traceId };
}

export async function resolveWeatherEvidence(
  input: InterpretedIntent
) {
  const intent = parseInterpretedIntent(JSON.stringify(input));

  if (!intent || intent.intent !== "weather.forecast")
    return fail("UNSUPPORTED_INTENT");

  if (
    intent.needsClarification ||
    !intent.location ||
    !intent.relativeTime ||
    !intent.requestedData.length
  ) return fail("CLARIFICATION_REQUIRED");

  const offset = {
    today: 0,
    tomorrow: 1,
    day_after_tomorrow: 2
  }[intent.relativeTime];

  const now = getTrustedDate();

  const geo = await triggerGeocoding({
    name: intent.location
  }).catch(() => null);

  if (!geo?.ok)
    return fail(
      geo?.diagnostic?.errorCode ?? "GEOCODING_FAILED",
      geo?.diagnostic?.traceId
    );

  const geoData = geo.data as {
    results?: {
      name?: string;
      latitude?: number;
      longitude?: number;
      timezone?: string;
    }[];
  } | null;

  const places = geoData?.results;

  if (!Array.isArray(places) || places.length === 0)
    return fail("LOCATION_NOT_FOUND");

  if (places.length !== 1)
    return fail("AMBIGUOUS_LOCATION");

  const place = places[0];

  if (
    !place ||
    typeof place.latitude !== "number" ||
    typeof place.longitude !== "number" ||
    !Number.isFinite(place.latitude) ||
    !Number.isFinite(place.longitude) ||
    Math.abs(place.latitude) > 90 ||
    Math.abs(place.longitude) > 180
  ) return fail("INVALID_COORDINATES");

  if (
    typeof place.timezone !== "string" ||
    !place.timezone ||
    place.timezone === "auto"
  ) return fail("TIMEZONE_REQUIRED");

  let date: string;

  try {
    date = targetDate(now, place.timezone, offset);
  } catch {
    return fail("INVALID_TIMEZONE");
  }

  const fields = {
    rain_probability: ["precipitation_probability_max"],
    precipitation: ["precipitation_sum"],
    temperature: ["temperature_2m_min", "temperature_2m_max"],
    weather_condition: ["weather_code"]
  };

  const daily = [...new Set(
    intent.requestedData.flatMap(
      key => fields[key as keyof typeof fields]
    )
  )];

  const forecast = await triggerWeather({
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone,
    daily,
    forecast_days: offset + 1
  }).catch(() => null);

  if (!forecast?.ok)
    return fail(
      forecast?.diagnostic?.errorCode ?? "WEATHER_FAILED",
      forecast?.diagnostic?.traceId
    );

  const data = forecast.data as {
    timezone?: string;
    daily?: Record<string, unknown>;
    daily_units?: Record<string, string>;
  } | null;

  if (
    data?.timezone &&
    data.timezone !== place.timezone
  ) return fail("TIMEZONE_MISMATCH");

  const dates = data?.daily?.time;

  if (
    !Array.isArray(dates) ||
    dates.filter(d => d === date).length !== 1
  ) return fail("FORECAST_DATE_MISMATCH");

  const index = dates.indexOf(date);

  const facts: Record<string, number> = {};

  for (const field of daily) {
    const values = data?.daily?.[field];

    if (!Array.isArray(values))
      return fail("MISSING_EVIDENCE");

    const value = values[index];

    if (
      typeof value !== "number" ||
      !Number.isFinite(value)
    ) return fail("INVALID_EVIDENCE");

    if (
      field === "precipitation_probability_max" &&
      (value < 0 || value > 100)
    ) return fail("INVALID_PROBABILITY");

    if (
      field === "precipitation_sum" &&
      value < 0
    ) return fail("INVALID_PRECIPITATION");

    if (
      field === "weather_code" &&
      !Number.isInteger(value)
    ) return fail("INVALID_WEATHER_CODE");

    facts[field] = value;
  }

  if (
    facts.temperature_2m_min >
    facts.temperature_2m_max
  ) return fail("INVALID_TEMPERATURE_RANGE");

  return {
    ok: true as const,
    evidence: {
      source: "Open-Meteo",
      command: "weather.forecast",
      location: place.name || intent.location,
      latitude: place.latitude,
      longitude: place.longitude,
      timezone: place.timezone,
      date,
      facts,
      units: data?.daily_units ?? null,
      retrievedAt: getTrustedTime(),
      geocodingTraceId: geo.diagnostic?.traceId ?? null,
      forecastTraceId: forecast.diagnostic?.traceId ?? null
    }
  };
}

export async function interpretAndResolveWeather(
  message: string,
  context: InterpreterContext
) {
  const interpreted = await interpretWithLlm(message, context);

  if (!interpreted.ok)
    return fail(interpreted.error);

  const result = await resolveWeatherEvidence(
    interpreted.intent
  );

  if (!result.ok) return result;

  return {
    ...result,
    interpretationProvenance: interpreted.provenance
  };
}
