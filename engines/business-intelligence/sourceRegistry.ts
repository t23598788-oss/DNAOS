import type { SupabaseClient } from "@supabase/supabase-js"
import registry from "@/registry/business-data-sources.json"
import type { SourceRegistryEntry } from "./types"

export function loadSourceRegistryEntries(): SourceRegistryEntry[] {
  return registry.sources as unknown as SourceRegistryEntry[]
}

export function getSourceRegistryEntry(sourceCode: string): SourceRegistryEntry | null {
  return loadSourceRegistryEntries().find((entry) => entry.source_code === sourceCode) ?? null
}

export async function seedBusinessDataSources(db: SupabaseClient): Promise<number> {
  const rows = loadSourceRegistryEntries().map((entry) => ({
    source_code: entry.source_code,
    name: entry.name,
    organization: entry.organization,
    access_url: entry.access_url,
    access_class: entry.access_class,
    auth_requirement: entry.auth_requirement,
    license_code: entry.license_code,
    license_summary: entry.license_summary,
    redistribution_allowed: entry.redistribution_allowed,
    commercial_use_allowed: entry.commercial_use_allowed,
    cost_summary: entry.cost_summary,
    status: entry.status,
    capabilities: entry.capabilities,
    limitations: entry.limitations,
    datasets: entry.datasets,
    terms_evidence: entry.terms_evidence,
    verified_at: entry.verified_at,
    last_checked_at: entry.last_checked_at,
    updated_at: new Date().toISOString(),
  }))
  const { error } = await db.from("business_data_sources").upsert(rows, { onConflict: "source_code" })
  if (error) throw new Error(`SOURCE_REGISTRY_SEED_FAILED:${error.message}`)
  return rows.length
}

export function getSourceEnvReadiness(sourceCode: string): {
  configured: boolean
  missing_env: string[]
  adapter_status: "READY" | "NOT_CONFIGURED" | "ADAPTER_NOT_IMPLEMENTED"
} {
  if (sourceCode === "OPEN_DBD") {
    return { configured: true, missing_env: [], adapter_status: "READY" }
  }
  if (sourceCode === "SEC_OPEN_DATA") {
    const hasKey = Boolean(process.env.SEC_ONE_REPORT_KEY || process.env.SEC_API_KEY)
    return {
      configured: hasKey,
      missing_env: hasKey ? [] : ["SEC_ONE_REPORT_KEY"],
      adapter_status: hasKey ? "ADAPTER_NOT_IMPLEMENTED" : "NOT_CONFIGURED",
    }
  }
  if (sourceCode === "DBD_BDEX") {
    const missing = ["DBD_BDEX_API_BASE_URL", "DBD_BDEX_API_KEY"].filter((key) => !process.env[key]?.trim())
    return {
      configured: missing.length === 0,
      missing_env: missing,
      adapter_status: missing.length === 0 ? "ADAPTER_NOT_IMPLEMENTED" : "NOT_CONFIGURED",
    }
  }
  if (sourceCode === "SET_SMART_MARKETPLACE") {
    const hasKey = Boolean(process.env.SET_SMART_API_KEY)
    return {
      configured: hasKey,
      missing_env: hasKey ? [] : ["SET_SMART_API_KEY"],
      adapter_status: hasKey ? "ADAPTER_NOT_IMPLEMENTED" : "NOT_CONFIGURED",
    }
  }
  return { configured: false, missing_env: [], adapter_status: "NOT_CONFIGURED" }
}
