import type { SupabaseClient } from "@supabase/supabase-js"
import { withFreshness, type EntityWithFreshness } from "./freshness"
import type { BusinessDataFilters, EntityRow } from "./types"

const ENTITY_COLUMNS = [
  "id", "registration_number", "security_symbol", "name_th", "name_en",
  "entity_type", "registration_status_code", "registration_status_text",
  "registered_address", "province_code", "province_name", "district_code",
  "district_name", "subdistrict_code", "subdistrict_name", "objective_code",
  "objective_th", "objective_en", "registered_capital", "paid_up_capital",
  "registration_date", "branch_name", "source_code", "source_reference",
  "latest_snapshot", "verification_status", "latest_fetched_at", "evidence_type",
  "first_seen_at", "last_seen_at", "last_changed_at",
].join(", ")

function clampLimit(value: unknown, fallback = 50): number {
  const parsed = typeof value === "number" ? value : Number(value)
  if (!Number.isFinite(parsed) || parsed <= 0) return fallback
  return Math.min(Math.floor(parsed), 100)
}

function safeSearchTerm(value: string): string {
  return value.trim().replace(/[(),.%*:]/g, " ").replace(/\s+/g, " ").slice(0, 100)
}

async function entityIdsForMetric(
  db: SupabaseClient,
  metric: string,
  min: number | undefined,
  max: number | undefined,
  fiscalYear: number | undefined,
): Promise<Set<string> | null> {
  if (min === undefined && max === undefined) return null
  let query = db.from("business_data_financial_facts").select("entity_id").eq("metric_code", metric).limit(5000)
  if (min !== undefined) query = query.gte("value", min)
  if (max !== undefined) query = query.lte("value", max)
  if (fiscalYear !== undefined) query = query.eq("fiscal_year", fiscalYear)
  const { data, error } = await query
  if (error) throw new Error(`FINANCIAL_FILTER_FAILED:${error.message}`)
  return new Set((data ?? []).map((row: { entity_id: string }) => String(row.entity_id)))
}

export async function listBusinessDataSources(db: SupabaseClient) {
  const { data, error } = await db
    .from("business_data_sources")
    .select("*")
    .order("source_code", { ascending: true })
  if (error) throw new Error(`SOURCE_LIST_FAILED:${error.message}`)
  return data ?? []
}

export async function listBusinessEntities(
  db: SupabaseClient,
  filters: BusinessDataFilters,
): Promise<{ items: EntityWithFreshness[]; limit: number; offset: number }> {
  const limit = clampLimit(filters.limit, 50)
  const offset = Number.isFinite(filters.offset) && (filters.offset ?? 0) > 0 ? Math.floor(filters.offset ?? 0) : 0

  const metricSets: Array<Set<string>> = []
  const revenue = await entityIdsForMetric(db, "revenue", filters.revenue_min, filters.revenue_max, filters.fiscal_year)
  if (revenue) metricSets.push(revenue)
  const profit = await entityIdsForMetric(db, "net_profit", filters.net_profit_min, filters.net_profit_max, filters.fiscal_year)
  if (profit) metricSets.push(profit)

  let allowedIds: string[] | null = null
  if (metricSets.length > 0) {
    const [first, ...rest] = metricSets
    const intersection = [...first].filter((id) => rest.every((set) => set.has(id)))
    if (intersection.length === 0) return { items: [], limit, offset }
    allowedIds = intersection
  }

  let query = db.from("business_intelligence_entities").select(ENTITY_COLUMNS)
  if (allowedIds) query = query.in("id", allowedIds)
  if (filters.registration_number) query = query.eq("registration_number", filters.registration_number)
  if (filters.province_code) query = query.eq("province_code", filters.province_code)
  if (filters.capital_min !== undefined) query = query.gte("registered_capital", filters.capital_min)
  if (filters.capital_max !== undefined) query = query.lte("registered_capital", filters.capital_max)
  if (filters.registration_date_from) query = query.gte("registration_date", filters.registration_date_from)
  if (filters.registration_date_to) query = query.lte("registration_date", filters.registration_date_to)

  if (filters.name) {
    const term = safeSearchTerm(filters.name)
    if (term) query = query.or(`name_th.ilike.%${term}%,name_en.ilike.%${term}%`)
  }
  if (filters.business_type) {
    const term = safeSearchTerm(filters.business_type)
    if (term) query = query.or(`objective_code.ilike.%${term}%,objective_th.ilike.%${term}%,objective_en.ilike.%${term}%`)
  }
  if (filters.status) {
    const term = safeSearchTerm(filters.status)
    if (term) {
      const upper = term.toUpperCase()
      query = query.or(`registration_status_code.eq.${upper},registration_status_text.ilike.%${term}%`)
    }
  }

  const { data, error } = await query
    .order("registration_number", { ascending: true })
    .range(offset, offset + limit - 1)
  if (error) throw new Error(`ENTITY_LIST_FAILED:${error.message}`)
  return { items: ((data ?? []) as unknown as EntityRow[]).map((entity) => withFreshness(entity)), limit, offset }
}

export async function getBusinessEntityDetail(db: SupabaseClient, registrationNumber: string) {
  const { data: entity, error: entityError } = await db
    .from("business_intelligence_entities")
    .select(ENTITY_COLUMNS)
    .eq("registration_number", registrationNumber)
    .maybeSingle()
  if (entityError) throw new Error(`ENTITY_READ_FAILED:${entityError.message}`)
  if (!entity) return null

  const entityRow = entity as unknown as EntityRow
  const [observationsResult, changesResult, factsResult, linksResult] = await Promise.all([
    db.from("business_data_observations")
      .select("id, source_code, source_reference, resource_url, http_status, fetched_at, published_at, content_type, payload_hash, verification_status, conflict_reasons, normalized_snapshot, person_identity_verified, linking_authority_verified, evidence_type, created_at")
      .eq("entity_id", entityRow.id)
      .order("fetched_at", { ascending: false })
      .limit(50),
    db.from("business_data_changes")
      .select("id, from_observation_id, to_observation_id, field_name, old_value, new_value, severity, change_type, detected_at, acknowledged_at, acknowledged_by")
      .eq("entity_id", entityRow.id)
      .order("detected_at", { ascending: false })
      .limit(100),
    db.from("business_data_financial_facts")
      .select("id, observation_id, source_code, fiscal_year, period_type, period_start, period_end, statement_type, metric_code, value, unit, published_at")
      .eq("entity_id", entityRow.id)
      .order("fiscal_year", { ascending: false })
      .order("metric_code", { ascending: true })
      .limit(200),
    db.from("business_data_company_links")
      .select("id, company_id, owner_user_id, created_at")
      .eq("entity_id", entityRow.id),
  ])
  for (const result of [observationsResult, changesResult, factsResult, linksResult]) {
    if (result.error) throw new Error(`ENTITY_DETAIL_FAILED:${result.error.message}`)
  }

  return {
    entity: withFreshness(entityRow),
    observations: observationsResult.data ?? [],
    changes: changesResult.data ?? [],
    financial_facts: factsResult.data ?? [],
    links: linksResult.data ?? [],
  }
}

export interface WatchInput {
  owner_user_id: string
  organization_id?: string | null
  company_id?: string | null
  name: string
  registration_number?: string | null
  filters?: Record<string, unknown>
  alert_on_change?: boolean
  enabled?: boolean
}

export async function listBusinessWatches(db: SupabaseClient, ownerUserId: string) {
  const { data, error } = await db
    .from("business_data_watches")
    .select("*")
    .eq("owner_user_id", ownerUserId)
    .order("created_at", { ascending: false })
  if (error) throw new Error(`WATCH_LIST_FAILED:${error.message}`)
  return data ?? []
}

export async function createBusinessWatch(db: SupabaseClient, input: WatchInput) {
  const { data, error } = await db
    .from("business_data_watches")
    .insert({
      owner_user_id: input.owner_user_id,
      organization_id: input.organization_id ?? null,
      company_id: input.company_id ?? null,
      name: input.name,
      registration_number: input.registration_number ?? null,
      filters: input.filters ?? {},
      alert_on_change: input.alert_on_change ?? true,
      enabled: input.enabled ?? true,
    })
    .select("*")
    .single()
  if (error) throw new Error(`WATCH_CREATE_FAILED:${error.message}`)
  return data
}

export async function updateBusinessWatch(
  db: SupabaseClient,
  ownerUserId: string,
  watchId: string,
  patch: Partial<Omit<WatchInput, "owner_user_id">>,
) {
  const allowed: Record<string, unknown> = {}
  for (const key of ["name", "registration_number", "filters", "alert_on_change", "enabled", "company_id", "organization_id"] as const) {
    if (Object.hasOwn(patch, key)) allowed[key] = patch[key]
  }
  if (Object.keys(allowed).length === 0) return { ok: false as const, error: "NO_FIELDS_TO_UPDATE" }
  const { data, error } = await db
    .from("business_data_watches")
    .update({ ...allowed, updated_at: new Date().toISOString() })
    .eq("id", watchId)
    .eq("owner_user_id", ownerUserId)
    .select("*")
    .maybeSingle()
  if (error) throw new Error(`WATCH_UPDATE_FAILED:${error.message}`)
  if (!data) return { ok: false as const, error: "WATCH_NOT_FOUND" }
  return { ok: true as const, watch: data }
}

export async function deleteBusinessWatch(db: SupabaseClient, ownerUserId: string, watchId: string) {
  const { data, error } = await db
    .from("business_data_watches")
    .delete()
    .eq("id", watchId)
    .eq("owner_user_id", ownerUserId)
    .select("id")
  if (error) throw new Error(`WATCH_DELETE_FAILED:${error.message}`)
  return (data ?? []).length > 0
}

export type LinkBusinessCompanyResult =
  | { ok: true; link: Record<string, unknown>; entity: Record<string, unknown> }
  | {
      ok: false
      status: number
      error: string
      registration_status_code?: string | null
      registration_status_text?: string | null
    }

export async function linkBusinessCompany(
  db: SupabaseClient,
  input: { ownerUserId: string; companyId: string; registrationNumber: string },
): Promise<LinkBusinessCompanyResult> {
  const { data: company, error: companyError } = await db
    .from("companies")
    .select("id, owner_user_id, organization_id")
    .eq("id", input.companyId)
    .eq("owner_user_id", input.ownerUserId)
    .maybeSingle()
  if (companyError) throw new Error(`COMPANY_LOOKUP_FAILED:${companyError.message}`)
  if (!company) return { ok: false as const, status: 403, error: "COMPANY_NOT_IN_SCOPE" }

  const { data: entity, error: entityError } = await db
    .from("business_intelligence_entities")
    .select("id, registration_number, name_th, registration_status_code, registration_status_text")
    .eq("registration_number", input.registrationNumber)
    .maybeSingle()
  if (entityError) throw new Error(`ENTITY_LOOKUP_FAILED:${entityError.message}`)
  if (!entity) return { ok: false as const, status: 404, error: "BUSINESS_ENTITY_NOT_FOUND" }

  const statusCode = (entity as { registration_status_code?: string | null }).registration_status_code
  const statusText = (entity as { registration_status_text?: string | null }).registration_status_text
  if (statusCode !== "ACTIVE") {
    return {
      ok: false as const,
      status: 422,
      error: "BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS",
      registration_status_code: statusCode ?? null,
      registration_status_text: statusText ?? null,
    }
  }

  const { data: link, error: linkError } = await db
    .from("business_data_company_links")
    .upsert({
      entity_id: entity.id,
      company_id: company.id,
      owner_user_id: input.ownerUserId,
      organization_id: company.organization_id ?? null,
    }, { onConflict: "company_id,entity_id" })
    .select("*")
    .single()
  if (linkError) throw new Error(`COMPANY_LINK_FAILED:${linkError.message}`)
  return { ok: true as const, link, entity }
}

export async function listBusinessCompanyLinks(
  db: SupabaseClient,
  ownerUserId: string,
  companyId?: string,
) {
  let query = db.from("business_data_company_links").select("*").eq("owner_user_id", ownerUserId)
  if (companyId) query = query.eq("company_id", companyId)
  const { data: links, error } = await query.order("created_at", { ascending: false })
  if (error) throw new Error(`COMPANY_LINK_LIST_FAILED:${error.message}`)
  const rows = links ?? []
  if (rows.length === 0) return []
  const entityIds = [...new Set(rows.map((row: { entity_id: string }) => row.entity_id))]
  const { data: entities, error: entityError } = await db
    .from("business_intelligence_entities")
    .select(ENTITY_COLUMNS)
    .in("id", entityIds)
  if (entityError) throw new Error(`COMPANY_LINK_ENTITY_READ_FAILED:${entityError.message}`)
  const entityRows = (entities ?? []) as unknown as EntityRow[]
  const entityMap = new Map(entityRows.map((entity): [string, EntityRow] => [entity.id, entity]))
  return rows.map((link: Record<string, unknown>) => ({ ...link, entity: entityMap.get(String(link.entity_id)) ?? null }))
}

export async function listBusinessAlerts(db: SupabaseClient, ownerUserId: string) {
  const watches = await listBusinessWatches(db, ownerUserId)
  const active = watches.filter((watch: { enabled: boolean; alert_on_change: boolean; registration_number: string | null; filters: Record<string, unknown> }) =>
    watch.enabled && watch.alert_on_change,
  )
  if (active.length === 0) return []

  const entityToWatches = new Map<string, string[]>()
  for (const watch of active) {
    if (watch.registration_number) {
      const { data: entity } = await db
        .from("business_intelligence_entities")
        .select("id")
        .eq("registration_number", watch.registration_number)
        .maybeSingle()
      if (entity?.id) {
        const list = entityToWatches.get(String(entity.id)) ?? []
        list.push(String(watch.name))
        entityToWatches.set(String(entity.id), list)
      }
      continue
    }
    const filters = (watch.filters ?? {}) as BusinessDataFilters
    if (Object.keys(filters).length === 0) continue
    const { items } = await listBusinessEntities(db, { ...filters, limit: 100, offset: 0 })
    for (const entity of items) {
      const list = entityToWatches.get(entity.id) ?? []
      list.push(String(watch.name))
      entityToWatches.set(entity.id, list)
    }
  }
  const entityIds = [...entityToWatches.keys()]
  if (entityIds.length === 0) return []

  const [{ data: changes, error: changesError }, { data: entities, error: entitiesError }] = await Promise.all([
    db.from("business_data_changes")
      .select("*")
      .in("entity_id", entityIds)
      .is("acknowledged_at", null)
      .order("detected_at", { ascending: false })
      .limit(100),
    db.from("business_intelligence_entities")
      .select("id, registration_number, name_th, verification_status, registered_capital, registration_status_code, province_name, objective_th, evidence_type")
      .in("id", entityIds),
  ])
  if (changesError) throw new Error(`ALERT_LIST_FAILED:${changesError.message}`)
  if (entitiesError) throw new Error(`ALERT_ENTITY_READ_FAILED:${entitiesError.message}`)
  const entityRows = (entities ?? []) as unknown as Array<{ id: string } & Record<string, unknown>>
  const entityMap = new Map(entityRows.map((entity): [string, typeof entity] => [entity.id, entity]))
  const changeRows = (changes ?? []) as unknown as Array<{ id: string; entity_id: string } & Record<string, unknown>>
  return changeRows.map((change) => ({
    ...change,
    id: change.id,
    entity: entityMap.get(String(change.entity_id)) ?? null,
    watches: entityToWatches.get(String(change.entity_id)) ?? [],
  }))
}

export interface BusinessChangeBlastRadius {
  registration_number: string
  entity: EntityRow | null
  linked_companies: Array<{ company_id: string; owner_user_id: string; link_id: string }>
  affected_user_ids: string[]
  affected_company_ids: string[]
  watches: Array<{ id: string; name: string; owner_user_id: string }>
  unacknowledged_changes: Array<Record<string, unknown>>
}

export async function getBusinessChangeBlastRadius(
  db: SupabaseClient,
  registrationNumber: string,
): Promise<BusinessChangeBlastRadius> {
  const { data: entity } = await db
    .from("business_intelligence_entities")
    .select(ENTITY_COLUMNS)
    .eq("registration_number", registrationNumber)
    .maybeSingle()
  const entityRow = (entity ?? null) as EntityRow | null

  const { data: links } = await db
    .from("business_data_company_links")
    .select("id, company_id, owner_user_id, entity_id")
    .eq("entity_id", entityRow?.id ?? "__none__")
  const linkRows = (links ?? []) as Array<{ id: string; company_id: string; owner_user_id: string }>

  const { data: watches } = await db
    .from("business_data_watches")
    .select("id, name, owner_user_id")
    .eq("registration_number", registrationNumber)
  const watchRows = (watches ?? []) as Array<{ id: string; name: string; owner_user_id: string }>

  const { data: changes } = await db
    .from("business_data_changes")
    .select("*")
    .eq("entity_id", entityRow?.id ?? "__none__")
    .is("acknowledged_at", null)
  const changeRows = (changes ?? []) as Array<Record<string, unknown>>

  return {
    registration_number: registrationNumber,
    entity: entityRow,
    linked_companies: linkRows.map((link) => ({
      company_id: link.company_id,
      owner_user_id: link.owner_user_id,
      link_id: link.id,
    })),
    affected_user_ids: [...new Set(linkRows.map((link) => link.owner_user_id).concat(watchRows.map((watch) => watch.owner_user_id)))],
    affected_company_ids: [...new Set(linkRows.map((link) => link.company_id))],
    watches: watchRows,
    unacknowledged_changes: changeRows,
  }
}

export async function isLinkedCompanyTransactionAllowed(
  db: SupabaseClient,
  companyId: string,
): Promise<{ allowed: boolean; reason: string; registration_status_code: string | null }> {
  const { data: links } = await db
    .from("business_data_company_links")
    .select("entity_id")
    .eq("company_id", companyId)
  const entityIds = [...new Set((links ?? []).map((row: { entity_id: string }) => String(row.entity_id)))]
  if (entityIds.length === 0) {
    return { allowed: true, reason: "NO_LINKED_BUSINESS_ENTITY", registration_status_code: null }
  }
  const { data: entities } = await db
    .from("business_intelligence_entities")
    .select("id, registration_status_code")
    .in("id", entityIds)
  const rows = (entities ?? []) as Array<{ id: string; registration_status_code: string | null }>
  const nonActive = rows.find((row) => row.registration_status_code !== "ACTIVE")
  if (nonActive) {
    return {
      allowed: false,
      reason: "BUSINESS_NOT_ACTIVE_FOR_TRANSACTIONS",
      registration_status_code: nonActive.registration_status_code,
    }
  }
  return { allowed: true, reason: "ACTIVE", registration_status_code: "ACTIVE" }
}

export interface BusinessChangeEventRecord {
  id: string
  event_id: string
  idempotency_key: string
  source: string
  event_type: string
  capability_id: string
  tenant_id: string | null
  actor_type: string
  actor_id: string | null
  status: "processing" | "succeeded" | "failed"
  attempt_count: number
  lease_until: string | null
  result: Record<string, unknown> | null
  error_code: string | null
  created_at: string
  processed_at: string | null
}

export async function recordBusinessChangeEvent(
  db: SupabaseClient,
  input: {
    eventId: string
    idempotencyKey: string
    source: string
    eventType: string
    capabilityId: string
    tenantId?: string | null
    actorId?: string | null
    payload?: Record<string, unknown>
  },
): Promise<{ row: BusinessChangeEventRecord; created: boolean }> {
  const { data, error } = await db
    .from("core_event_results")
    .insert({
      event_id: input.eventId,
      idempotency_key: input.idempotencyKey,
      source: input.source,
      event_type: input.eventType,
      capability_id: input.capabilityId,
      tenant_id: input.tenantId ?? null,
      actor_type: "system",
      actor_id: input.actorId ?? null,
      status: "processing",
      attempt_count: 1,
      lease_until: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
      result: input.payload ?? null,
    })
    .select("*")
    .single()
  if (error) {
    if (error.code === "23505") {
      const { data: existing, error: readError } = await db
        .from("core_event_results")
        .select("*")
        .eq("idempotency_key", input.idempotencyKey)
        .single()
      if (readError || !existing) throw new Error(`EVENT_RECORD_READ_FAILED:${readError?.message ?? "missing"}`)
      return { row: existing as BusinessChangeEventRecord, created: false }
    }
    throw new Error(`EVENT_RECORD_INSERT_FAILED:${error.message}`)
  }
  return { row: data as BusinessChangeEventRecord, created: true }
}

export async function completeBusinessChangeEvent(
  db: SupabaseClient,
  id: string,
  success: boolean,
  result: Record<string, unknown> | null,
  errorCode: string | null,
  attemptCount: number,
): Promise<void> {
  const { error } = await db
    .from("core_event_results")
    .update({
      status: success ? "succeeded" : "failed",
      processed_at: new Date().toISOString(),
      lease_until: null,
      result,
      error_code: errorCode,
      attempt_count: attemptCount,
    })
    .eq("id", id)
  if (error) throw new Error(`EVENT_RECORD_COMPLETE_FAILED:${error.message}`)
}

export async function retryFailedBusinessChangeEvents(
  db: SupabaseClient,
  limit = 10,
): Promise<BusinessChangeEventRecord[]> {
  const { data, error } = await db
    .from("core_event_results")
    .select("*")
    .eq("status", "failed")
    .order("created_at", { ascending: true })
    .limit(limit)
  if (error) throw new Error(`EVENT_RETRY_LIST_FAILED:${error.message}`)
  const rows = (data ?? []) as BusinessChangeEventRecord[]
  for (const row of rows) {
    await db
      .from("core_event_results")
      .update({ status: "processing", attempt_count: row.attempt_count + 1, lease_until: new Date(Date.now() + 5 * 60 * 1000).toISOString() })
      .eq("id", row.id)
  }
  return rows
}

export async function acknowledgeBusinessAlerts(
  db: SupabaseClient,
  ownerUserId: string,
  changeIds: string[],
) {
  const alerts = await listBusinessAlerts(db, ownerUserId)
  const allowed = new Set(alerts.map((alert: { id: string }) => String(alert.id)))
  const permitted = changeIds.filter((id) => allowed.has(id))
  if (permitted.length === 0) return { updated: 0, rejected: changeIds }
  const { data, error } = await db
    .from("business_data_changes")
    .update({ acknowledged_at: new Date().toISOString(), acknowledged_by: ownerUserId })
    .in("id", permitted)
    .select("id")
  if (error) throw new Error(`ALERT_ACK_FAILED:${error.message}`)
  const updated = (data ?? []).map((row: { id: string }) => String(row.id))
  return {
    updated: updated.length,
    rejected: changeIds.filter((id) => !updated.includes(id)),
  }
}
