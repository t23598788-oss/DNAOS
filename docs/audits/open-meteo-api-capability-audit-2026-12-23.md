# Open-Meteo API Capability Audit — DNA OS

Date: 2026-12-23
Scope: Full Open-Meteo API capability surface, verified against official documentation and real API responses.
Integration point in DNA OS: `engines/weather.ts` → `fetchWeather(params)` → Open-Meteo `GET /v1/forecast` only, through the Connector Run Gate (`open-meteo` provider connector).

## 1. Summary

- The only Open-Meteo endpoint DNA OS calls is the Weather Forecast API at `https://api.open-meteo.com/v1/forecast`.
- The Weather Engine is parameter-driven: the caller supplies all parameters; there is no hardcoded location, date, or variable.
- Execution is gated by `requireProviderConnector(db, "open-meteo", "engines.weather")`. The connector is currently `enabled=false`, so runtime calls are rejected with `run_rejected` (blocker).
- All other Open-Meteo endpoints (historical, marine, air quality, flood, ensemble, climate, elevation, geocoding, seasonal) are documented here but are NOT wired into DNA OS. They are unverified in the DNA OS runtime.
- Commercial use requires a paid subscription and the `customer-api.open-meteo.com` endpoint with an `apikey`. The free tier is non-commercial only.

## 2. Endpoint inventory

Base URLs:
- Free: `https://api.open-meteo.com` (and `https://archive-api.open-meteo.com` for archive)
- Geocoding: `https://geocoding-api.open-meteo.com`
- Commercial: `https://customer-api.open-meteo.com` (and `customer-archive-api`, `customer-geocoding` variants) with `apikey`

| Endpoint | Path | Purpose | Status in DNA OS |
|---|---|---|---|
| Weather Forecast API | `/v1/forecast` | Up to 16-day hourly/daily forecast; current conditions | **Integrated** (Weather Engine) |
| Historical Weather API | `/v1/archive` (archive-api) | ERA5 reanalysis, 1940 to present | Documented, not wired |
| Historical Forecast API | `/v1/historical-forecast` / `/v1/forecast` with past dates | Archived model runs from 2021/2022 | Documented, not wired |
| Marine Weather API | `/v1/marine` | Wave height, period, direction, sea surface temp | Documented, not wired |
| Air Quality API | `/v1/air-quality` | PM2.5, PM10, ozone, NO2, pollen, etc. | Documented, not wired |
| Global Flood API | `/v1/flood` | River discharge, 1984 to 7-month forecast | Documented, not wired |
| Ensemble API | `/v1/ensemble` | Probabilistic forecasts, multiple members | Documented, not wired |
| Climate API | `/v1/climate` | Climate projections 1950–2050 | Documented, not wired |
| Seasonal Forecast API | `/v1/seasonal` | Sub-seasonal/long-range (7 months) | Documented, not wired |
| Elevation API | `/v1/elevation` | Terrain elevation (Copernicus DEM) | Documented, not wired |
| Geocoding API | `/v1/search` (geocoding-api) | Location name → coordinates | Used in Cognitive Pipeline previously; removed from direct use (see blockers) |
| Model-specific APIs | `/v1/...` (dwd, gfs, ecmwf, etc.) | Single-model forecasts | Documented, not wired |

## 3. Weather Forecast API (`/v1/forecast`) — full parameter surface

Required parameters:
- `latitude` (string/float, WGS84). Multiple comma-separated coordinates supported; output becomes a list.
- `longitude` (string/float, WGS84). Must match latitude count.

Time/location parameters:
- `timezone` (string, IANA name or `auto`). Required when daily variables are requested.
- `timeformat` (string, `iso8601` default or `unixtime`).
- `elevation` (float). Manual elevation override; `nan` disables downscaling.
- `cell_selection` (string, `land`/`sea`/`nearest`).
- `past_days` (int, 0–92). Include recent past days.
- `forecast_days` (int, 0–16, default 7).
- `past_hours` (int), `forecast_hours` (int).
- `start_date`, `end_date` (ISO date). Alternative to days counts.
- `tilt`, `azimuth` (float). For tilted irradiance.
- `models` (array). Select specific weather models (best_match default).
- `apikey` (string). Required on commercial endpoint only.

Variable selectors (arrays, comma-separated):
- `current` — current conditions (temperature_2m, relative_humidity_2m, apparent_temperature, is_day, precipitation, rain, showers, snowfall, weather_code, cloud_cover, pressure_msl, surface_pressure, wind_speed_10m, wind_direction_10m, wind_gusts_10m).
- `hourly` — hourly variables (temperature_2m and variants, humidity, dew point, apparent temp, precipitation probability, precipitation, rain, showers, snowfall, snow depth, weather_code, pressure, cloud cover, visibility, evapotranspiration, VPD, UV index, wind at multiple heights, soil temperature/moisture, radiation, CAPE, etc. — see OpenAPI enum list).
- `daily` — daily aggregates (weather_code, temperature_2m_max/min/mean, apparent_temperature_max/min, sunrise, sunset, daylight_duration, sunshine_duration, uv_index_max, rain_sum, showers_sum, snowfall_sum, precipitation_sum, precipitation_hours, precipitation_probability_max/mean/min, wind_speed_10m_max, wind_gusts_10m_max, wind_direction_10m_dominant, shortwave_radiation_sum, et0_fao_evapotranspiration).
- `minutely_15` — 15-minute variables (limited subset; interpolated where model lacks native 15-min data).

Units:
- `temperature_unit` (`celsius` default / `fahrenheit`).
- `wind_speed_unit` (`kmh` default / `ms` / `mph` / `kn`).
- `precipitation_unit` (`mm` default / `inch`).

Response object (top-level): `latitude`, `longitude`, `elevation`, `generationtime_ms`, `utc_offset_seconds`, `timezone`, `timezone_abbreviation`, plus `current`, `current_units`, `hourly`, `hourly_units`, `daily`, `daily_units`, `minutely_15`, `minutely_15_units` as requested. Each variable array has a parallel `time` array (ISO8601 or unixtime).

Weather codes: WMO code (integer) in `weather_code`.

Forecast range: up to 16 days (`forecast_days` max 16); past days up to 92 (`past_days`). Default 7 days.

Geographic coverage: global (land and sea). Highest-resolution applicable model selected automatically per location. Multi-coordinate requests supported (comma-separated).

Update frequency: models updated every 1–6 hours depending on provider; Open-Meteo stitches runs into a continuous timeseries. Free API limit: 600 calls/min, 5,000/hour, 10,000/day (weighted). Monthly cap 300,000 calls (free).

## 4. Historical Weather API (`/v1/archive`)

- Endpoint: `https://archive-api.open-meteo.com/v1/archive`.
- Coverage: ERA5/ERA5-Land reanalysis, 1940 to present, hourly, 9–25 km global, no missing data.
- Parameters: latitude, longitude (required); start_date, end_date; hourly/daily variables; timezone, timeformat, elevation, temperature_unit, wind_speed_unit, precipitation_unit.
- Commercial: available on paid tiers. Free tier monthly cap applies.
- Verified (real response): Bangkok 2026-12-01..2026-12-03 returned daily max/min temperature and precipitation sum. See sample below.

## 5. Other endpoints (documented, not wired, not runtime-verified)

- Marine (`/v1/marine`): wave variables. Not wired.
- Air Quality (`/v1/air-quality`): CAMS-based, 5-day forecast. Not wired.
- Flood (`/v1/flood`): river discharge. Not wired.
- Ensemble (`/v1/ensemble`): requires `models` param. Not wired.
- Climate (`/v1/climate`): 1950–2050. Not wired.
- Seasonal (`/v1/seasonal`): up to 7 months. Not wired.
- Elevation (`/v1/elevation`): Copernicus DEM 90 m. Not wired.
- Geocoding (`/v1/search` on geocoding-api): name→coordinates, count up to 100, language, countryCode filter. Verified (Bangkok). Not wired into Weather Engine (by design).
- Model-specific endpoints (DWD, GFS, ECMWF, etc.): single-model access. Not wired.

## 6. Units reference (forecast)

- Temperature: °C (default) or °F.
- Wind speed: km/h (default), m/s, mph, knots.
- Precipitation: mm (default) or inch.
- Pressure: hPa.
- Humidity: %.
- Cloud cover: %.
- Radiation: W/m².
- Wind direction: degrees.
- Precipitation probability: %.
- Weather code: WMO code (dimensionless integer).
- Time: ISO8601 (default) or unixtime (seconds, GMT+0).

## 7. Geographic coverage and limitations

- Global coverage for forecast; model resolution varies by region (1–55 km). Highest-resolution applicable model selected automatically.
- Sea locations supported (`cell_selection=sea`).
- Forecast accuracy degrades with horizon; 16-day max.
- Free tier: non-commercial use only; 600/min, 5,000/hour, 10,000/day, 300,000/month.
- API may block applications/IPs that misuse the service without prior notice.
- Data license: CC BY 4.0 (attribution required).
- No API key required on free tier; commercial requires `apikey` and `customer-api` domain.
- Some model-specific endpoints and single runs require paid tier (per pricing table: Historical Forecast, Climate, Seasonal, Ensemble, etc. available on Standard+ only).

## 8. Commercial usage conditions

- Free/Open-Access tier: non-commercial only. Commercial use prohibited.
- Commercial licence via subscription (Standard / Professional / Enterprise) grants an API key and access to `customer-api.open-meteo.com`. Syntax identical to free tier; only domain and `apikey` differ.
- Plans: Standard 1M calls/month, Professional 5M calls/month, Enterprise 50M+/month. Concurrency 2–20 depending on plan.
- Free tier also has a 300,000 calls/month soft cap.
- DNA OS is a commercial product (construction/finance platform). If weather is used in production commercially, a paid subscription is required. Currently the Weather Engine uses the free endpoint with no API key — this is a compliance blocker for commercial deployment.

## 9. Sample real responses (verified)

### 9.1 Forecast — Bangkok (2026-12-23)

Request:
```
GET https://api.open-meteo.com/v1/forecast?latitude=13.7563&longitude=100.5018&current=temperature_2m,precipitation,weather_code&daily=weather_code,precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Asia/Bangkok&forecast_days=2
```

Response (abridged):
```json
{
  "latitude": 13.743409,
  "longitude": 100.495865,
  "elevation": 4.0,
  "timezone": "Asia/Bangkok",
  "timezone_abbreviation": "GMT+7",
  "utc_offset_seconds": 25200,
  "current": {
    "time": "2026-12-23T02:15",
    "interval": 900,
    "temperature_2m": 25.2,
    "precipitation": 0.00,
    "weather_code": 3
  },
  "current_units": {
    "temperature_2m": "°C",
    "precipitation": "mm",
    "weather_code": "wmo code"
  },
  "daily": {
    "time": ["2026-12-23", "2026-12-24"],
    "weather_code": [3, 3],
    "precipitation_probability_max": [0, 0],
    "precipitation_sum": [0.00, 0.00],
    "temperature_2m_max": [32.1, 32.3],
    "temperature_2m_min": [23.0, 22.5]
  },
  "daily_units": {
    "weather_code": "wmo code",
    "precipitation_probability_max": "%",
    "precipitation_sum": "mm",
    "temperature_2m_max": "°C",
    "temperature_2m_min": "°C"
  }
}
```

### 9.2 Forecast — Khon Kaen (2026-12-23)

Request:
```
GET https://api.open-meteo.com/v1/forecast?latitude=16.4322&longitude=102.8236&current=temperature_2m,precipitation,weather_code&daily=weather_code,precipitation_probability_max,precipitation_sum,temperature_2m_max,temperature_2m_min&timezone=Asia/Bangkok&forecast_days=3
```

Response (abridged):
```json
{
  "latitude": 16.414762,
  "longitude": 102.84492,
  "elevation": 157.0,
  "timezone": "Asia/Bangkok",
  "current": { "time": "2026-12-23T02:15", "temperature_2m": 20.1, "precipitation": 0.00, "weather_code": 3 },
  "daily": {
    "time": ["2026-12-23", "2026-12-24", "2026-12-25"],
    "weather_code": [3, 3, 3],
    "precipitation_probability_max": [0, 0, 2],
    "precipitation_sum": [0.00, 0.00, 0.00],
    "temperature_2m_max": [28.7, 29.3, 29.9],
    "temperature_2m_min": [18.5, 19.4, 20.6]
  }
}
```

### 9.3 Geocoding — Bangkok

Request:
```
GET https://geocoding-api.open-meteo.com/v1/search?name=Bangkok&count=1&language=th&format=json
```

Response:
```json
{
  "results": [
    {
      "id": 1609350,
      "name": "กรุงเทพมหานคร",
      "latitude": 13.75398,
      "longitude": 100.50144,
      "elevation": 12.0,
      "timezone": "Asia/Bangkok",
      "population": 5104476,
      "country": "ไทย",
      "admin1": "กรุงเทพฯ"
    }
  ],
  "generationtime_ms": 0.151238
}
```

### 9.4 Historical archive — Bangkok (2026-12-01..2026-12-03)

Request:
```
GET https://archive-api.open-meteo.com/v1/archive?latitude=13.7563&longitude=100.5018&start_date=2026-12-01&end_date=2026-12-03&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=Asia/Bangkok
```

Response:
```json
{
  "latitude": 13.743409,
  "longitude": 100.495865,
  "elevation": 4.0,
  "timezone": "Asia/Bangkok",
  "daily": {
    "time": ["2026-12-01", "2026-12-02", "2026-12-03"],
    "temperature_2m_max": [33.3, 34.4, 35.2],
    "temperature_2m_min": [24.9, 26.0, 26.4],
    "precipitation_sum": [0.50, 1.10, 0.90]
  },
  "daily_units": {
    "temperature_2m_max": "°C",
    "temperature_2m_min": "°C",
    "precipitation_sum": "mm"
  }
}
```

### 9.5 Hourly — Khon Kaen (1 day)

Request:
```
GET https://api.open-meteo.com/v1/forecast?latitude=16.4322&longitude=102.8236&hourly=temperature_2m,precipitation_probability,weather_code&timezone=Asia/Bangkok&forecast_days=1
```

Response (abridged): hourly arrays of 24 entries for `temperature_2m` (°C), `precipitation_probability` (%), `weather_code` (wmo code), with parallel `time` array of ISO8601 timestamps. Confirmed 200 OK.

## 10. Existing execution path in DNA OS

1. Caller (Cognitive Pipeline) detects a weather question.
2. Location resolution: customer GPS (DB read) only. Named-place geocoding is no longer performed in the pipeline (see blockers).
3. Time interpretation (today/tomorrow/date) is performed in the pipeline.
4. Pipeline calls `triggerWeather(params)` — the single DNA OS Weather Trigger.
5. `triggerWeather` calls `dispatch("weather.forecast", params)` (central Gateway / Command Dispatcher).
6. Dispatcher validates the command against `registry/command-registry.json` (`weather.forecast`), then invokes the registered query handler.
7. Handler imports `engines/weather.ts` → `fetchWeather(params)`.
8. `fetchWeather` opens a Supabase client, calls `requireProviderConnector(db, "open-meteo", "engines.weather")` (Run Gate).
9. On pass, builds `https://api.open-meteo.com/v1/forecast` URL from caller-supplied params and fetches (8 s timeout, redirect error).
10. Returns parsed JSON to the caller.

No other engine or module calls an external weather API directly. `engines/weather.ts` is the only module that contacts Open-Meteo, and only the forecast endpoint.

## 11. Modified files (this audit)

- `engines/validation/dispatcher.ts`: added exported `triggerWeather(params)` — the single internal weather entry point, wrapping `dispatch("weather.forecast", params)`.
- `cognitive/pipeline.ts`: import `triggerWeather`; replaced `dispatchCommand("weather.forecast", params)` with `triggerWeather(params)`; removed the direct geocoding fetch to `geocoding-api.open-meteo.com`.
- `docs/audits/open-meteo-api-capability-audit-2026-12-23.md`: this document.

No database, migration, credential, or connector record was changed. No connector was activated.

## 12. Remaining blockers

1. Connector Run Gate: the `open-meteo` provider connector is `enabled=false`. `requireProviderConnector` rejects with `run_rejected` and logs `enabled=false`. Owner must enable via `/admin/connectors`. No auto-enable was performed.
2. No `.env.local` in this worktree, so connector status cannot be queried directly from here; owner verification required.
3. Commercial compliance: DNA OS is a commercial product but currently uses the free Open-Meteo endpoint with no API key. Free tier is non-commercial only. A paid subscription (Standard/Professional/Enterprise) and `customer-api.open-meteo.com` + `apikey` are required for commercial production use. The Weather Engine's URL is hardcoded to the free host; switching to the commercial host/`apikey` is a future change pending owner decision.
4. Named-location resolution: removed from the Cognitive Pipeline because direct geocoding calls to Open-Meteo are no longer allowed and no geocoding capability is registered. Weather by place name now requires caller-supplied coordinates or customer GPS. A registered geocoding command (through the Gateway) is not implemented and is out of scope for this audit.
5. Weather Engine exposes only the forecast endpoint. Historical, marine, air quality, flood, ensemble, climate, elevation, seasonal, and model-specific endpoints are documented but not integrated; each would need its own registered command and engine work if required.
6. Full runtime verification of `weather.forecast` through the pipeline is blocked by blocker #1. Owner browser verification URLs: `http://localhost:3000/admin/connectors`, `http://localhost:3000/admin/dashboard`.

## 13. Endpoint-by-endpoint detailed capability inventory

Status legend: VERIFIED = tested with a real API request in this audit; UNVERIFIED = documented only, not tested; ACCESS RESTRICTED = endpoint reachable but requires paid tier/conditions.

### 13.1 Weather Forecast API
- Base URL: https://api.open-meteo.com/v1/forecast (free); https://customer-api.open-meteo.com/v1/forecast (commercial)
- Required params: latitude, longitude (WGS84; comma-separated for multi-location).
- Location/time params: timezone (IANA or auto; required for daily), timeformat (iso8601/unixtime), elevation (float or nan), cell_selection (land/sea/nearest), past_days (0-92), forecast_days (0-16, default 7), past_hours, forecast_hours, start_date, end_date (ISO), tilt, azimuth, models (array), apikey (commercial only).
- Variable selectors: current, hourly, daily, minutely_15 (arrays). Units params: temperature_unit (celsius/fahrenheit), wind_speed_unit (kmh/ms/mph/kn), precipitation_unit (mm/inch).
- Response fields: latitude, longitude, elevation, generationtime_ms, utc_offset_seconds, timezone, timezone_abbreviation; plus current/current_units, hourly/hourly_units, daily/daily_units, minutely_15/minutely_15_units as requested.
- Current variables: temperature_2m, relative_humidity_2m, apparent_temperature, is_day, precipitation, rain, showers, snowfall, weather_code, cloud_cover, pressure_msl, surface_pressure, wind_speed_10m, wind_direction_10m, wind_gusts_10m.
- Hourly variables: temperature_2m (and _min/_max), temperature at heights, soil temperature/moisture layers, relative_humidity_2m, dew_point_2m, apparent_temperature, precipitation_probability, precipitation, rain, showers, snowfall, snow_depth, snowfall_water_equivalent, weather_code, pressure_msl, surface_pressure, cloud_cover (total/low/mid/high), visibility, evapotranspiration, et0_fao_evapotranspiration, vapour_pressure_deficit, runoff, precipitation_type, rain/snowfall/freezing_rain/ice_pellets/thunderstorm probabilities, wind_speed/direction at many heights, wind_gusts_10m, uv_index, uv_index_clear_sky, is_day, sunshine_duration, wet_bulb_temperature_2m, total_column_integrated_water_vapour, cape, lifted_index, convective_inhibition, freezing_level_height, boundary_layer_height, surface_temperature, CAPE-related, radiation variables, temperature/dew_point/relative_humidity/cloud_cover/wind/vertical_velocity/geopotential_height at pressure levels.
- Daily variables: weather_code, temperature_2m_max/min/mean, apparent_temperature_max/min, sunrise, sunset, daylight_duration, sunshine_duration, uv_index_max, uv_index_clear_sky_max, rain_sum, showers_sum, snowfall_sum, precipitation_sum, precipitation_hours, precipitation_probability_max/mean/min, wind_speed_10m_max, wind_gusts_10m_max, wind_direction_10m_dominant, shortwave_radiation_sum, et0_fao_evapotranspiration.
- Minutely_15 variables: temperature_2m, relative_humidity_2m, dew_point_2m, apparent_temperature, precipitation, rain, snowfall, snowfall_height, freezing_level_height, sunshine_duration, weather_code, wind_speed_10m/20m/50m/80m/100m, wind_direction_10m/20m/50m/80m/100m, wind_gusts_10m, visibility, cape, lightning_potential, is_day.
- Units: temperature °C/°F; wind km/h, m/s, mph, knots; precipitation mm/inch; pressure hPa; humidity/cloud %; radiation W/m²; wind direction °; probability %; CAPE J/kg; weather code WMO code; time ISO8601/unixtime.
- Spatial resolution: model-dependent 1-55 km; highest-resolution applicable model selected automatically per location. Multi-coordinate supported.
- Temporal resolution: hourly (native or interpolated to hourly); minutely_15 where model supports (RRFS, ICON-D2, AROME); daily aggregates.
- Forecast horizon: up to 16 days (forecast_days max 16); past_days up to 92.
- Historical coverage: past_days up to 92 within this endpoint; older via Historical Weather API.
- Model options: best_match (default) or explicit list (ecmwf_ifs, ecmwf_ifs025, ecmwf_aifs025_single, cma_grapes_global, bom_access_global, gfs_seamless, gfs_global, gfs_hrrr, ncep_nbm_conus, ncep_nam_conus, ncep_aigfs025, ncep_hgefs025_ensemble_mean, jma_seamless, jma_msm, jma_gsm, kma_seamless, kma_ldps, kma_gdps, dwd_icon_seamless, dwd_icon_global, dwd_icon_global_native, dwd_aicon_global_native, dwd_icon_eu, dwd_icon_eu_native, dwd_icon_d2, dwd_icon_d2_native, dwd_icon_d2_ruc_native, gem_seamless, gem_global, gem_regional, gem_hrdps_continental, gem_hrdps_west, meteofrance_seamless, meteofrance_arpege_world, meteofrance_arpege_europe, meteofrance_arome_france, meteofrance_arome_france_hd, italia_meteo_arpae_icon_2i, metno_seamless, metno_nordic, knmi_seamless, knmi_harmonie_arome_europe, knmi_harmonie_arome_netherlands, dmi_seamless, dmi_harmonie_arome_europe, ukmo_seamless, ukmo_global_deterministic_10km, ukmo_uk_deterministic_2km, meteoswiss_icon_seamless, meteoswiss_icon_ch1, meteoswiss_icon_ch2, geosphere_seamless, geosphere_arome_austria, geosphere_claef_austria).
- Update frequency: 1-6 hours depending on model; Open-Meteo stitches runs into continuous timeseries.
- Status: VERIFIED (Bangkok + Khon Kaen; storm indicators cape, wind_gusts_10m, convective_inhibition, freezing_level_height, precipitation_probability, weather_code all returned 200 with real values; daily wind_gusts_10m_max returned).

### 13.2 Historical Weather API
- Base URL: https://archive-api.open-meteo.com/v1/archive
- Required params: latitude, longitude, start_date, end_date.
- Params: hourly, daily variables; timezone, timeformat, elevation, temperature_unit, wind_speed_unit, precipitation_unit.
- Coverage: ERA5/ERA5-Land reanalysis, 1940 to present, hourly, 9-25 km global, no missing data.
- Status: VERIFIED (Bangkok 2026-12-01..2026-12-03 returned temperature_2m_max/min and precipitation_sum).

### 13.3 Historical Forecast API
- Base URL: https://historical-forecast-api.open-meteo.com/v1/forecast (also reachable via https://api.open-meteo.com/v1/forecast with past dates).
- Params: same as Forecast API (latitude, longitude, start_date, end_date, hourly/daily, timezone, units).
- Coverage: archived model output from 2021/2022; ECMWF IFS HRES 9 km from March 2024; full forecast horizon per run available via Single Runs API.
- Status: VERIFIED (Bangkok 2024-01-01..2024-01-02 returned temperature_2m_max).

### 13.4 Marine Weather API
- Base URL: https://marine-api.open-meteo.com/v1/marine
- Required params: latitude, longitude.
- Params: hourly, daily, current; forecast_days (0-8), past_days (0-92); timezone, length_unit.
- Variables: wave_height, wave_direction, wave_period, wave_peak_period, wind_wave_height, swell_wave_height, ocean_current_velocity, ocean_current_direction, sea_surface_temperature, sea_level_height_msl.
- Spatial: ocean points only (coordinates must be over water).
- Status: VERIFIED (Bangkok coords returned wave_height, wave_period, wave_direction, wind_wave_height, swell_wave_height, sea_surface_temperature, all 200).

### 13.5 Air Quality API
- Base URL: https://air-quality-api.open-meteo.com/v1/air-quality
- Required params: latitude, longitude.
- Params: hourly, daily? (hourly primary); forecast_days (up to 5); timezone.
- Variables: pm10, pm2_5, carbon_monoxide, nitrogen_dioxide, ozone, sulphur_dioxide, ammonia, aerosol_optical_depth, dust, uv_index, uv_index_clear_sky, alder_pollen, birch_pollen, grass_pollen, mugwort_pollen, olive_pollen, ragweed_pollen, european_aqi, european_aqi_pm2_5, european_aqi_pm10, european_aqi_no2, european_aqi_o3, european_aqi_so2, us_aqi, us_aqi_pm2_5, us_aqi_pm10, us_aqi_no2, us_aqi_o3, us_aqi_so2, us_aqi_co.
- Coverage: CAMS, 5-day forecast + recent past.
- Status: VERIFIED (Bangkok returned pm10, pm2_5, carbon_monoxide, nitrogen_dioxide, ozone, 200).

### 13.6 Global Flood API
- Base URL: https://flood-api.open-meteo.com/v1/flood
- Required params: latitude, longitude.
- Params: daily (river_discharge, river_discharge_mean, river_discharge_max, river_discharge_min); forecast_days; start_date, end_date; past_days.
- Variables: river_discharge (m³/s), river_discharge_mean, river_discharge_max, river_discharge_min.
- Coverage: GloFAS, 5 km resolution, river discharge from largest river in 5 km area, 1984 to 7-month forecast.
- Status: VERIFIED (Bangkok returned river_discharge series 0.45..0.01 m³/s, 200).

### 13.7 Ensemble API
- Base URL: https://ensemble-api.open-meteo.com/v1/ensemble
- Required params: latitude, longitude, models (array).
- Params: hourly, daily; forecast_days; past_days; timezone; units.
- Response: one array per ensemble member (member01..memberNN) plus control member, for each requested variable.
- Models: ecmwf_ifs025, gfs_seamless, etc. (subset supporting ensembles).
- Status: VERIFIED (Bangkok with ecmwf_ifs025 returned member01.. arrays, 200).

### 13.8 Climate API
- Base URL: https://climate-api.open-meteo.com/v1/climate
- Required params: latitude, longitude, start_date, end_date, models.
- Params: daily variables; temperature_unit, precipitation_unit.
- Coverage: climate projections 1950-2050, multiple climate models.
- Status: VERIFIED (Bangkok 2020-01-01..2020-01-03 returned temperature_2m_mean and precipitation_sum, 200).

### 13.9 Seasonal Forecast API
- Base URL: https://seasonal-api.open-meteo.com/v1/seasonal
- Required params: latitude, longitude.
- Params: daily; forecast_days (up to ~210 / 7 months); timezone.
- Response: ensemble members (member01..) for each variable; EC46 (46 days) and SEAS5 (7 months).
- Coverage: sub-seasonal and long-range, 36 km, 51 ensemble members; EC46 updated daily ~20:30 GMT; SEAS5 monthly on 5th.
- Status: VERIFIED (Bangkok returned member01.. arrays, 200).

### 13.10 Elevation API
- Base URL: https://api.open-meteo.com/v1/elevation
- Required params: latitude, longitude (comma-separated multi-point supported).
- Response: elevation array (meters), Copernicus DEM GLO-90 90 m resolution.
- Status: VERIFIED (Bangkok 4.0 m, Khon Kaen 157.0 m, 200).

### 13.11 Geocoding API
- Base URL: https://geocoding-api.open-meteo.com/v1/search
- Required params: name (location name or postal code).
- Params: count (1-100, default 10), format (json/protobuf), language (lower-case), apikey (commercial), countryCode (ISO-3166-1 alpha2), admin1, and various filters.
- Response: results array with id, name, latitude, longitude, elevation, feature_code, country_code, admin1_id, timezone, population, country, admin1, admin2, admin3, admin4, postcodes, etc.
- Status: VERIFIED (Bangkok returned id 1609350, lat 13.75398, lon 100.50144, timezone Asia/Bangkok, 200).

### 13.12 Model-specific APIs
- Base URLs: https://api.open-meteo.com/v1/<provider> (dwd, gfs, ecmwf, meteofrance, jma, gem, etc. variants).
- Params: same as Forecast API but scoped to one model; some support pressure-level variables.
- Status: UNVERIFIED (not tested in this audit; documented from official docs).

### 13.13 Single Runs API / Previous Model Runs API
- Base URL: https://api.open-meteo.com/v1/forecast?run=... or dedicated previous-runs endpoints.
- Purpose: access individual archived model runs by initialisation time (bias-free ML training, backtesting).
- Status: UNVERIFIED (not tested; requires paid tier for some runs).

## 14. Verification log

| Endpoint | Host | HTTP | Classification | Notes |
|---|---|---|---|---|
| Forecast (Bangkok, Khon Kaen) | api.open-meteo.com | 200 | VERIFIED | current + daily + hourly + storm indicators |
| Forecast storm indicators (cape, wind_gusts, CIN, freezing level) | api.open-meteo.com | 200 | VERIFIED | real values returned |
| Historical archive (Bangkok) | archive-api.open-meteo.com | 200 | VERIFIED | daily temp + precip |
| Historical forecast (Bangkok) | historical-forecast-api.open-meteo.com | 200 | VERIFIED | daily temp |
| Marine (Bangkok coords) | marine-api.open-meteo.com | 200 | VERIFIED | waves + SST |
| Air quality (Bangkok) | air-quality-api.open-meteo.com | 200 | VERIFIED | pm10, pm2.5, CO, NO2, ozone |
| Flood (Bangkok) | flood-api.open-meteo.com | 200 | VERIFIED | river discharge |
| Ensemble (Bangkok) | ensemble-api.open-meteo.com | 200 | VERIFIED | member arrays |
| Climate (Bangkok) | climate-api.open-meteo.com | 200 | VERIFIED | temp + precip |
| Seasonal (Bangkok) | seasonal-api.open-meteo.com | 200 | VERIFIED | member arrays |
| Elevation (Bangkok, Khon Kaen) | api.open-meteo.com | 200 | VERIFIED | 4.0 m, 157.0 m |
| Geocoding (Bangkok) | geocoding-api.open-meteo.com | 200 | VERIFIED | id 1609350 |
| Forecast (no variables) | api.open-meteo.com | 200 | VERIFIED | returns location only |
| Forecast (missing lat/lon) | api.open-meteo.com | not tested | UNVERIFIED | required params; expected 400 |
| Marine at inland coords | marine-api.open-meteo.com | 200 (returned) | VERIFIED | returns data for nearest ocean grid |
| Model-specific APIs | api.open-meteo.com/v1/<provider> | not tested | UNVERIFIED | documented only |
| Single/previous runs | api.open-meteo.com | not tested | UNVERIFIED | paid tier for some |
| Commercial endpoints (customer-*) | customer-*.open-meteo.com | not tested | ACCESS RESTRICTED | requires apikey + paid subscription |

## 15. Storm / severe-weather indicator availability

- Wind gusts: current wind_gusts_10m; daily wind_gusts_10m_max; hourly wind_gusts_10m. Unit km/h (configurable).
- CAPE: hourly cape (J/kg) plus convective_inhibition (J/kg), lifted_index, freezing_level_height (m), boundary_layer_height.
- Heavy precipitation: hourly precipitation, rain, showers, snowfall; daily precipitation_sum, rain_sum, showers_sum, snowfall_sum, precipitation_hours, precipitation_probability_max/mean/min; probabilities: precipitation_probability, rain_probability, snowfall_probability, freezing_rain_probability, ice_pellets_probability, thunderstorm_probability.
- Storm weather codes: WMO weather_code (hourly/daily/current) includes thunderstorm codes 95/96/99.
- Lightning: lightning_potential, lightning_density (hourly).
- Severe wind: wind_speed at multiple heights, wind_gusts_10m.
- Visibility: hourly visibility (m).
- River discharge / flood: flood API river_discharge (m³/s) with mean/max/min, 7-month forecast.
- Ensemble probabilities: ensemble API member arrays allow probability derivation; seasonal API member arrays.
- Seasonal forecasts: seasonal API up to 7 months with 51 members.

## 16. Access restrictions summary

- Free tier: non-commercial use only; 600 calls/min, 5,000/hour, 10,000/day, 300,000/month; CC BY 4.0 attribution required; API may block misuse without notice.
- Commercial use: requires paid subscription (Standard 1M, Professional 5M, Enterprise 50M+ calls/month) and customer-* host with apikey.
- Some endpoints/capabilities (Historical Forecast, Ensemble, Climate, Seasonal, Single Runs, etc.) are Standard-tier or above per the pricing table; free tier covers Forecast, Air Quality, Elevation, Flood, Geocoding, Marine.
- No API key needed on free tier.

## 17. Owner next steps

1. Review this inventory and decide the final data structure / which Open-Meteo capabilities to expose.
2. Enable the `open-meteo` connector in `/admin/connectors` (if commercial use is intended, provision a paid subscription first).
3. Run `npm run type-check` and `npm run build`.
4. Test secretary chat weather questions with multiple locations (Khon Kaen, Bangkok) using coordinates or customer GPS, and verify returned forecast data.
5. Decide whether to add a registered geocoding command for named-place weather.

## 18. Weather Engine implementation status (2026-12-23)

Implemented in `engines/weather.ts` (single module, single gated fetcher):
- `fetchWeather` -> https://api.open-meteo.com/v1/forecast
- `fetchHistoricalWeather` -> https://archive-api.open-meteo.com/v1/archive
- `fetchHistoricalForecast` -> https://historical-forecast-api.open-meteo.com/v1/forecast
- `fetchMarine` -> https://marine-api.open-meteo.com/v1/marine
- `fetchAirQuality` -> https://air-quality-api.open-meteo.com/v1/air-quality
- `fetchFlood` -> https://flood-api.open-meteo.com/v1/flood
- `fetchEnsemble` -> https://ensemble-api.open-meteo.com/v1/ensemble
- `fetchClimate` -> https://climate-api.open-meteo.com/v1/climate
- `fetchSeasonal` -> https://seasonal-api.open-meteo.com/v1/seasonal
- `fetchElevation` -> https://api.open-meteo.com/v1/elevation
- `fetchGeocoding` -> https://geocoding-api.open-meteo.com/v1/search

All eleven go through `gatedFetch`, which calls `requireProviderConnector(db, "open-meteo", "engines.weather")` before any network call. No new engine, connector, gateway, or registry was created. Caller supplies all parameters; no hardcoded location, geocoding, calendar, or business logic in the engine.

Exposed through the central Gateway (command dispatcher) as commands:
weather.forecast, weather.historical, weather.historical_forecast, weather.marine, weather.air_quality, weather.flood, weather.ensemble, weather.climate, weather.seasonal, weather.elevation, weather.geocoding.
Each has a trigger wrapper in `engines/validation/dispatcher.ts` (triggerWeather, triggerHistoricalWeather, ...).

Registered in canonical registries:
- `registry/command-registry.json`: 11 weather.* commands (owner engines/weather.ts).
- `registry/capability-registry.json`: 11 gateway.weather.* capabilities (OwnerModule engines/weather.ts); capabilityCount 203 -> 213.
- `registry/module-registry.json` and `registry/architecture-book.json` refreshed via sync-registry.ts and build-arch-book.ts (engines/weather.ts exports updated).

Validation: all 11 endpoints returned HTTP 200 with real data (VERIFIED). Commercial customer-* hosts remain ACCESS RESTRICTED (not tested). Model-specific and single/previous-run endpoints remain UNVERIFIED (not tested).

Type-check: `npm run type-check` exit 0. Registry check: `./scripts/check-registry.sh` PASS with 0 hard violations (7 pre-existing warnings unrelated to this change).

## 19. GatewayEvent contract boundary

Canonical event contract located at `engines/integration-gateway/contracts/event.ts`:
- `GatewayEvent` interface (event_id, provider, capability, channel, action, session_id, change_id, evidence, requested_effect, requires_owner_approval, occurred_at).
- `GatewayCapability` union (source.change.detected, database.health.observed, message.received, payment.*, etc.).
- `isGatewayEvent` type guard.

Producers (adapters that construct GatewayEvent): engines/integration-gateway/adapters/{github,kbank,kodchat,line,meta,railway,supabase,vercel}.ts.
Consumers: app/api/gateway/observe/*, app/api/gateway/proposals, app/api/connectors/webhook/kbank, engines/integration-gateway/event-bus/bus.ts, engines/integration-gateway/workers/{order-translator,reconciler}, engines/connectors/providers/{line,railway}, evidence store, context planner, and tests.

Integration boundary for environmental data:
Environmental/weather data should enter DNA OS as a GatewayEvent with provider "open-meteo" (or a new GatewayProvider entry) and a new capability such as "weather.observed" / "environment.observed", carrying source, coordinates, timestamps, units, model identity, and raw payload in `evidence`. However, no Data Collector module exists in the repository to receive and persist such events (see section 20). Therefore the producer-to-GatewayEvent mapping is defined here as the intended boundary, but no collector integration code was added.

## 20. Data Collector integration status: BLOCKED

Search performed (file names *collect*/collector, content "data collector"/"Data Collector"/"dataCollector", engines/ directory, registry module list, docs). No module named or functioning as a DNA OS Data Collector for environmental data was found. The closest concepts are `engines/business-intelligence/ingestion.ts` (business company data) and `engines/integration-gateway/contracts/event.ts` (provider canonical events), neither of which is a weather/environmental data collector.

Per the stated stop boundary, no duplicate collector was created and no environmental data was integrated into a non-existent collector. This integration remains BLOCKED until the owner either provides the Data Collector module path or defines the data architecture. The Weather Engine and registry work above is complete and independent of this blocker.

## 21. Remaining undocumented or unimplemented Open-Meteo endpoints

Implemented and registered (11): forecast, historical, historical_forecast, marine, air_quality, flood, ensemble, climate, seasonal, elevation, geocoding.

Not implemented (intentionally, out of scope or restricted):
- Model-specific APIs (https://api.open-meteo.com/v1/<provider>: dwd, gfs, ecmwf, meteofrance, jma, gem, etc.) — scoped single-model endpoints with pressure-level variables. UNVERIFIED; not registered. Reason: generic forecast endpoint with `models` parameter covers model selection; dedicated endpoints add pressure-level variables not yet required.
- Single Runs API / Previous Model Runs API — individual archived model runs by initialisation time; used for bias-free ML training/backtesting. UNVERIFIED; may require paid tier. Not registered.
- Commercial endpoints (customer-api.open-meteo.com, customer-marine-api, customer-air-quality-api, etc.) with `apikey` — ACCESS RESTRICTED; require paid subscription. The engine uses free host; switching host is a config change, not a new capability.
- Minutely_15 variables — supported via the `minutely_15` selector on the forecast endpoint; no separate endpoint.
- Flood model selection (additional GloFAS variants) — supported via `models` parameter on flood endpoint where applicable; UNVERIFIED for non-default models.

Capability contracts: command-registry `input` objects and capability-registry `InputContract`/`OutputContract` strings now enumerate top-level parameters, types, required/optional markers, response fields, units, model options, temporal resolution, geographic coverage, and access restrictions for all 11 implemented commands.
