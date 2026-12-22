import {
  SourcePayloadError,
  hashPayload,
  normalizeOpenDbdPayload,
  normalizeRegistrationNumber,
} from "../normalize"
import type { AdapterResult } from "../types"

function openDbdBaseUrl(): string {
  return (process.env.OPEN_DBD_API_BASE_URL || "https://openapi.dbd.go.th/api/v1/juristic_person").replace(/\/+$/, "")
}

const MAX_ATTEMPTS = 3
const TIMEOUT_MS = 12_000

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

async function fetchWithTimeout(url: string): Promise<Response> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(url, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    })
  } finally {
    clearTimeout(timer)
  }
}

export async function fetchOpenDbdCompany(registrationNumberInput: string): Promise<AdapterResult> {
  const registrationNumber = normalizeRegistrationNumber(registrationNumberInput)
  if (!registrationNumber) return { ok: false, status: 400, error: "INVALID_REGISTRATION_NUMBER" }

  const url = `${openDbdBaseUrl()}/${registrationNumber}`
  let lastFailure: { error: string; http_status?: number; fetched_at: string } = {
    error: "SOURCE_FETCH_FAILED",
    fetched_at: new Date().toISOString(),
  }

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    let response: Response
    try {
      response = await fetchWithTimeout(url)
    } catch (error) {
      const message = error instanceof Error ? error.message : "network error"
      lastFailure = { error: `SOURCE_NETWORK_ERROR:${message}`, fetched_at: new Date().toISOString() }
      if (attempt < MAX_ATTEMPTS) {
        await sleep(300 * attempt)
        continue
      }
      return { ok: false, status: 502, error: lastFailure.error, url, fetched_at: lastFailure.fetched_at }
    }

    const fetchedAt = new Date().toISOString()
    const contentType = response.headers.get("content-type")

    if (!response.ok) {
      const retryable = response.status === 429 || response.status >= 500
      const body = await response.text().catch(() => "")
      lastFailure = {
        error: `SOURCE_HTTP_${response.status}`,
        http_status: response.status,
        fetched_at: fetchedAt,
      }
      if (retryable && attempt < MAX_ATTEMPTS) {
        await sleep(300 * attempt)
        continue
      }
      return {
        ok: false,
        status: response.status === 404 ? 404 : 502,
        error: lastFailure.error,
        http_status: response.status,
        url,
        fetched_at: fetchedAt,
        ...(body.length > 0 ? {} : {}),
      }
    }

    const bodyText = await response.text()
    let raw: unknown
    try {
      raw = JSON.parse(bodyText)
    } catch {
      return {
        ok: false,
        status: 502,
        error: "SOURCE_RESPONSE_NOT_JSON",
        http_status: response.status,
        url,
        fetched_at: fetchedAt,
      }
    }
    if (!isRecord(raw)) {
      return {
        ok: false,
        status: 502,
        error: "SOURCE_RESPONSE_NOT_OBJECT",
        http_status: response.status,
        url,
        fetched_at: fetchedAt,
      }
    }

    try {
      const normalized = normalizeOpenDbdPayload(raw, {
        requestedRegistrationNumber: registrationNumber,
        sourceReference: url,
      })
      return {
        ok: true,
        observation: {
          source_code: "OPEN_DBD",
          source_reference: url,
          resource_url: url,
          http_status: response.status,
          fetched_at: fetchedAt,
          published_at: null,
          content_type: contentType,
          payload_hash: hashPayload(raw),
          raw_payload: raw,
          normalized,
          verification_status: "UNVERIFIED",
          conflict_reasons: [],
          evidence_type: "LIVE_SOURCE",
        },
      }
    } catch (error) {
      if (error instanceof SourcePayloadError) {
        const failureStatus = error.code === "BUSINESS_NOT_FOUND" ? 404 : error.conflict ? 409 : 422
        return {
          ok: false,
          status: failureStatus,
          error: error.code,
          http_status: response.status,
          url,
          fetched_at: fetchedAt,
        }
      }
      const message = error instanceof Error ? error.message : "normalization error"
      return {
        ok: false,
        status: 500,
        error: `SOURCE_NORMALIZATION_FAILED:${message}`,
        http_status: response.status,
        url,
        fetched_at: fetchedAt,
      }
    }
  }

  return { ok: false, status: 502, error: lastFailure.error, url, fetched_at: lastFailure.fetched_at }
}
