import type { SupabaseClient } from "@supabase/supabase-js"
import { fetchOpenDbdCompany } from "./adapters/openDbd"
import { detectChanges, detectCrossSourceConflict } from "./changeDetection"
import { normalizeRegistrationNumber } from "./normalize"
import { getSourceEnvReadiness } from "./sourceRegistry"
import { dispatchEvent } from "@/core/runtime/engine"
import { getBusinessDataChangeImpact } from "@/engines/impact/engine"
import {
  recordBusinessChangeEvent,
  completeBusinessChangeEvent,
  getBusinessChangeBlastRadius,
} from "./queries"
import type {
  EntityRow,
  FetchedObservation,
  NormalizedCompanySnapshot,
  VerificationStatus,
} from "./types"

export const LOOKUP_LIMIT_PER_MINUTE = 10

function entityFields(snapshot: NormalizedCompanySnapshot, observation: FetchedObservation) {
  return {
    registration_number: snapshot.registration_number,
    security_symbol: snapshot.security_symbol,
    name_th: snapshot.name_th,
    name_en: snapshot.name_en,
    entity_type: snapshot.entity_type,
    registration_status_code: snapshot.registration_status_code,
    registration_status_text: snapshot.registration_status_text,
    registered_address: snapshot.registered_address,
    province_code: snapshot.province_code,
    province_name: snapshot.province_name,
    district_code: snapshot.district_code,
    district_name: snapshot.district_name,
    subdistrict_code: snapshot.subdistrict_code,
    subdistrict_name: snapshot.subdistrict_name,
    objective_code: snapshot.objective_code,
    objective_th: snapshot.objective_th,
    objective_en: snapshot.objective_en,
    registered_capital: snapshot.registered_capital,
    paid_up_capital: snapshot.paid_up_capital,
    registration_date: snapshot.registration_date,
    branch_name: snapshot.branch_name,
    source_code: observation.source_code,
    source_reference: observation.source_reference,
    latest_snapshot: snapshot as unknown as Record<string, unknown>,
    latest_fetched_at: observation.fetched_at,
    evidence_type: observation.evidence_type,
    updated_at: new Date().toISOString(),
  }
}

export interface PersistResult {
  ok: true
  duplicate: boolean
  entity: EntityRow
  observation_id: string
  changes: Array<{
    field_name: string
    old_value: unknown
    new_value: unknown
    severity: string
    change_type: string
  }>
  verification_status: VerificationStatus
  conflict_reasons: string[]
}

export async function persistBusinessObservation(
  db: SupabaseClient,
  observation: FetchedObservation,
): Promise<PersistResult | { ok: false; status: number; error: string }> {
  const snapshot = observation.normalized
  const { data: existingData, error: existingError } = await db
    .from("business_intelligence_entities")
    .select("*")
    .eq("registration_number", snapshot.registration_number)
    .maybeSingle()
  if (existingError) return { ok: false, status: 503, error: `ENTITY_READ_FAILED:${existingError.message}` }
  const existing = (existingData ?? null) as EntityRow | null

  let verificationStatus: VerificationStatus = observation.verification_status
  const conflictReasons = [...observation.conflict_reasons]
  if (existing && existing.source_code !== observation.source_code) {
    const crossReasons = detectCrossSourceConflict(
      existing.latest_snapshot ?? {},
      existing.source_code,
      snapshot,
    )
    if (crossReasons.length > 0) {
      verificationStatus = "CONFLICT"
      conflictReasons.push(...crossReasons)
    }
  }

  // Reconcile any orphaned change events before proceeding.
  try {
    await recoverOrphanedBusinessChangeEvents(db, snapshot.registration_number)
  } catch (e) {
    return { ok: false, status: 500, error: `RECONCILIATION_FAILED:${e instanceof Error ? e.message : "unknown"}` }
  }

  let previousObservationId: string | null = null
  if (existing) {
    const { data: latestData, error: latestError } = await db
      .from("business_data_observations")
      .select("id, payload_hash")
      .eq("entity_id", existing.id)
      .eq("source_code", observation.source_code)
      .order("fetched_at", { ascending: false })
      .limit(1)
      .maybeSingle()
    if (latestError) return { ok: false, status: 503, error: `OBSERVATION_READ_FAILED:${latestError.message}` }
    previousObservationId = latestData?.id ? String(latestData.id) : null
    if (latestData?.payload_hash === observation.payload_hash) {
      const { data: touched, error: touchError } = await db
        .from("business_intelligence_entities")
        .update({
          last_seen_at: observation.fetched_at,
          latest_fetched_at: observation.fetched_at,
          updated_at: new Date().toISOString(),
        })
        .eq("id", existing.id)
        .select("*")
        .single()
      if (touchError) return { ok: false, status: 503, error: `ENTITY_TOUCH_FAILED:${touchError.message}` }
      return {
        ok: true,
        duplicate: true,
        entity: touched as EntityRow,
        observation_id: String(latestData.id),
        changes: [],
        verification_status: existing.verification_status,
        conflict_reasons: [],
      }
    }
  }

  const changes = existing ? detectChanges(existing.latest_snapshot ?? null, snapshot) : []
  const payload = { ...entityFields(snapshot, observation), verification_status: verificationStatus }
  let entity: EntityRow
  if (existing) {
    // Defer entity mutation until after the observation is persisted, so a crash
    // between entity update and observation insert cannot leave an updated entity
    // with no observation/change/event. Recovery recomputes from observations.
    entity = existing as EntityRow
  } else {
    const { data, error } = await db
      .from("business_intelligence_entities")
      .insert({
        ...payload,
        first_seen_at: observation.fetched_at,
        last_seen_at: observation.fetched_at,
        last_changed_at: null,
      })
      .select("*")
      .single()
    if (error) return { ok: false, status: 503, error: `ENTITY_INSERT_FAILED:${error.message}` }
    entity = data as EntityRow
  }

  const isNewEntity = !existing
  const { data: obsRow, error: obsError } = await db
    .from("business_data_observations")
    .insert({
      entity_id: entity.id,
      source_code: observation.source_code,
      source_reference: observation.source_reference,
      resource_url: observation.resource_url,
      http_status: observation.http_status,
      fetched_at: observation.fetched_at,
      published_at: observation.published_at,
      content_type: observation.content_type,
      payload_hash: observation.payload_hash,
      raw_payload: observation.raw_payload,
      normalized_snapshot: snapshot as unknown as Record<string, unknown>,
      verification_status: verificationStatus,
      conflict_reasons: conflictReasons,
      person_identity_verified: snapshot.person_identity_verified,
      linking_authority_verified: snapshot.linking_authority_verified,
      evidence_type: observation.evidence_type,
    })
    .select("id")
    .single()
  if (obsError) {
    if (isNewEntity) {
      try { await db.from("business_intelligence_entities").delete().eq("id", entity.id) } catch { /* best effort */ }
    }
    return { ok: false, status: 500, error: `OBSERVATION_INSERT_FAILED:${obsError.message}` }
  }

  // Test-only crash-injection delay (disabled unless env set AND explicitly allowed).
  // Placed after observation insert and before entity update, so a kill here leaves
  // observation present but entity stale (Window B), exercising recovery.
  // Restricted to an explicitly opted-in local test environment only.
  const crashTestEnabled = (process.env.DNA_OS_CRASH_TEST_ENABLED ?? "").trim().toLowerCase()
  const crashOptIn = crashTestEnabled === "1" || crashTestEnabled === "true" || crashTestEnabled === "yes"
  const crashDelay = Number(process.env.DNA_OS_CRASH_TEST_DELAY_MS)
  const localAllowed =
    process.env.NEXT_PUBLIC_SUPABASE_URL === "http://127.0.0.1:55421" ||
    process.env.NEXT_PUBLIC_SUPABASE_URL === "http://localhost:55421"
  if (crashOptIn && Number.isFinite(crashDelay) && crashDelay > 0 && localAllowed) {
    await new Promise((resolve) => setTimeout(resolve, crashDelay))
  }
  const observationId = String(obsRow.id)

  if (existing) {
    const { data: updated, error: updateError } = await db
      .from("business_intelligence_entities")
      .update({
        ...payload,
        last_seen_at: observation.fetched_at,
        latest_fetched_at: observation.fetched_at,
        ...(changes.length > 0 ? { last_changed_at: observation.fetched_at } : {}),
      })
      .eq("id", existing.id)
      .select("*")
      .single()
    if (updateError) return { ok: false, status: 503, error: `ENTITY_UPDATE_FAILED:${updateError.message}` }
    entity = updated as EntityRow
  }

  if (existing && changes.length > 0) {
    const { error: changeError } = await db.from("business_data_changes").insert(
      changes.map((change) => ({
        entity_id: entity.id,
        from_observation_id: previousObservationId,
        to_observation_id: observationId,
        field_name: change.field_name,
        old_value: change.old_value,
        new_value: change.new_value,
        severity: change.severity,
        change_type: change.change_type,
        detected_at: observation.fetched_at,
      })),
    )
    if (changeError) return { ok: false, status: 500, error: `CHANGE_INSERT_FAILED:${changeError.message}` }
  }

  if (snapshot.financials.length > 0) {
    const { error: factError } = await db.from("business_data_financial_facts").insert(
      snapshot.financials.map((fact) => ({
        entity_id: entity.id,
        observation_id: observationId,
        source_code: observation.source_code,
        fiscal_year: fact.fiscal_year,
        period_type: fact.period_type,
        period_start: fact.period_start ?? null,
        period_end: fact.period_end ?? null,
        statement_type: fact.statement_type,
        metric_code: fact.metric_code,
        value: fact.value,
        unit: fact.unit,
        published_at: fact.published_at ?? null,
      })),
    )
    if (factError) return { ok: false, status: 500, error: `FINANCIAL_FACT_INSERT_FAILED:${factError.message}` }
  }

  if (changes.length > 0) {
    const eventId = crypto.randomUUID()
    const idempotencyKey = `business.data.changed:${snapshot.registration_number}:${observation.payload_hash}`
    const { row, created } = await recordBusinessChangeEvent(db, {
      eventId,
      idempotencyKey,
      source: "engines/business-intelligence",
      eventType: "business.data.changed",
      capabilityId: "business.data.changed",
      payload: {
        registration_number: snapshot.registration_number,
        source_code: observation.source_code,
        changes: changes.map((change) => ({
          field_name: change.field_name,
          change_type: change.change_type,
          severity: change.severity,
        })),
        verification_status: verificationStatus,
      },
    })
    await processBusinessChangeEventRecord(db, row, true)
  }

  return {
    ok: true,
    duplicate: false,
    entity,
    observation_id: observationId,
    changes,
    verification_status: verificationStatus,
    conflict_reasons: conflictReasons,
  }
}

export async function recordUsage(
  db: SupabaseClient,
  input: {
    sourceCode: string
    ownerUserId: string | null
    status: "success" | "error" | "rate_limited"
    registrationNumber: string
    metadata: Record<string, unknown>
  },
) {
  try {
    await db.from("connector_usage_events").insert({
      connector_type: input.sourceCode,
      external_account_id: input.ownerUserId,
      event_type: "business_data_lookup",
      unit_consumed: 1,
      status: input.status,
      occurred_at: new Date().toISOString(),
      metadata: {
        registration_number: input.registrationNumber,
        ...input.metadata,
      },
    })
  } catch {
    // Usage logging must never turn a read-only lookup into a failed write path.
  }
}

export interface IngestBusinessCompanyInput {
  db: SupabaseClient
  sourceCode?: string
  registrationNumber: string
  ownerUserId: string | null
}

export type IngestBusinessCompanyResult =
  | ({ ok: true; source_code: string; http_status: number; url: string; fetched_at: string; raw_payload?: never } & PersistResult)
  | {
      ok: false
      status: number
      error: string
      source_code: string
      http_status?: number
      url?: string
      fetched_at?: string
      missing_env?: string[]
      retry_after_seconds?: number
    }

export async function processBusinessChangeEventRecord(
  db: SupabaseClient,
  row: any,
  force = false,
): Promise<void> {
  if (!row || row.status === "succeeded" && !force) {
    // already succeeded; skip unless forced
    if (row?.status === "succeeded") return
  }
  if (row.status === "succeeded") return

  // Concurrency guard: skip if another worker holds a valid lease (unless forced).
  if (!force && row.status === "processing" && row.lease_until) {
    if (new Date(row.lease_until).getTime() > Date.now()) {
      return
    }
  }

  const payload = (row.result ?? {}) as Record<string, unknown>
  const registrationNumber = String(payload.registration_number ?? "")
  const changes = Array.isArray(payload.changes) ? (payload.changes as Array<Record<string, unknown>>) : []

  // Event ordering: if a newer succeeded event exists for the same registration,
  // this event is stale — mark succeeded (skipped) without mutating state.
  const { data: succeededRows } = await db
    .from("core_event_results")
    .select("id, created_at, result")
    .eq("event_type", "business.data.changed")
    .eq("status", "succeeded")
  const newerExists = (succeededRows ?? []).some((r: any) => {
    const rReg = (r.result as any)?.registration_number
    return rReg === registrationNumber && r.id !== row.id && new Date(r.created_at).getTime() > new Date(row.created_at).getTime()
  })
  if (newerExists) {
    await completeBusinessChangeEvent(db, row.id, true, { ...payload, skipped: true, skip_reason: "stale_event" }, null, row.attempt_count)
    return
  }

  // Take lease.
  await db
    .from("core_event_results")
    .update({ lease_until: new Date(Date.now() + 5 * 60 * 1000).toISOString() })
    .eq("id", row.id)

  try {
    const blastRadius = await getBusinessChangeBlastRadius(db, registrationNumber)
    const impactCards = await getBusinessDataChangeImpact(
      registrationNumber,
      changes.map((change) => ({
        field_name: String(change.field_name),
        change_type: String(change.change_type),
        severity: String(change.severity),
      })),
    )
    await completeBusinessChangeEvent(
      db,
      row.id,
      true,
      {
        ...payload,
        blast_radius: {
          affected_user_ids: blastRadius.affected_user_ids,
          affected_company_ids: blastRadius.affected_company_ids,
          linked_companies: blastRadius.linked_companies,
          watches: blastRadius.watches,
          unacknowledged_changes: blastRadius.unacknowledged_changes.length,
        },
        impact: impactCards.map((card) => ({ id: card.id, dimension: card.dimension, severity: card.severity })),
      },
      null,
      row.attempt_count,
    )
    dispatchEvent("business.data.changed", "business-intelligence", {
      registration_number: registrationNumber,
      changes,
      event_record_id: row.id,
    })
  } catch (error) {
    await completeBusinessChangeEvent(
      db,
      row.id,
      false,
      payload,
      error instanceof Error ? error.message : "EVENT_PROCESSING_FAILED",
      row.attempt_count,
    )
    throw error
  }
}

export async function recoverPendingBusinessChangeEvents(
  db: SupabaseClient,
  registrationNumber?: string,
): Promise<{ processed: number; failed: number }> {
  let query = db
    .from("core_event_results")
    .select("*")
    .eq("event_type", "business.data.changed")
    .in("status", ["processing", "failed"])
    .order("created_at", { ascending: true })
  const { data, error } = await query
  if (error) throw new Error(`RECOVERY_LIST_FAILED:${error.message}`)
  const rows = (data ?? []) as any[]
  const filtered = registrationNumber
    ? rows.filter((r) => (r.result as any)?.registration_number === registrationNumber)
    : rows
  let processed = 0
  let failed = 0
  for (const row of filtered) {
    // Only recover if lease expired or failed.
    if (row.status === "processing" && row.lease_until && new Date(row.lease_until).getTime() > Date.now()) {
      continue
    }
    try {
      if (row.status === "failed") {
        await db
          .from("core_event_results")
          .update({ status: "processing", attempt_count: row.attempt_count + 1, lease_until: new Date(Date.now() + 5 * 60 * 1000).toISOString() })
          .eq("id", row.id)
        row.status = "processing"
        row.attempt_count = row.attempt_count + 1
      }
      await processBusinessChangeEventRecord(db, row, false)
      processed++
    } catch {
      failed++
    }
  }
  return { processed, failed }
}

export async function recoverOrphanedBusinessChangeEvents(
  db: SupabaseClient,
  registrationNumber: string,
): Promise<{ recovered: number }> {
  // Find entities for this registration.
  const { data: entity } = await db
    .from("business_intelligence_entities")
    .select("id")
    .eq("registration_number", registrationNumber)
    .maybeSingle()
  if (!entity) return { recovered: 0 }
  const entityId = (entity as any).id
  // Find changes for this entity.
  const { data: changes } = await db
    .from("business_data_changes")
    .select("to_observation_id, field_name, change_type, severity")
    .eq("entity_id", entityId)
  if (!changes || changes.length === 0) return { recovered: 0 }
  // Group by to_observation_id.
  const groups = new Map<string, Array<any>>()
  for (const c of changes as any[]) {
    const key = String(c.to_observation_id)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(c)
  }
  let recovered = 0
  for (const [obsId, grp] of groups) {
    const { data: obs } = await db
      .from("business_data_observations")
      .select("payload_hash, source_code, verification_status")
      .eq("id", obsId)
      .maybeSingle()
    if (!obs) continue
    const idempotencyKey = `business.data.changed:${registrationNumber}:${(obs as any).payload_hash}`
    // Check if a succeeded/processing event exists.
    const { data: existing } = await db
      .from("core_event_results")
      .select("id, status")
      .eq("idempotency_key", idempotencyKey)
      .maybeSingle()
    if (existing && (existing as any).status === "succeeded") continue
    // Record if missing.
    let row = existing
    if (!row) {
      const rec = await recordBusinessChangeEvent(db, {
        eventId: crypto.randomUUID(),
        idempotencyKey,
        source: "engines/business-intelligence",
        eventType: "business.data.changed",
        capabilityId: "business.data.changed",
        payload: {
          registration_number: registrationNumber,
          source_code: (obs as any).source_code,
          changes: grp.map((c) => ({
            field_name: c.field_name,
            change_type: c.change_type,
            severity: c.severity,
          })),
          verification_status: (obs as any).verification_status,
        },
      })
      row = rec.row
    }
    try {
      await processBusinessChangeEventRecord(db, row, true)
      recovered++
    } catch {
      // leave failed
    }
  }
  return { recovered }
}

export async function recoverMissingChangesForEntity(
  db: SupabaseClient,
  entityId: string,
  registrationNumber: string,
): Promise<{ recovered: number }> {
  const { data: obs } = await db
    .from("business_data_observations")
    .select("id, payload_hash, normalized_snapshot, fetched_at, source_code, source_reference, verification_status, evidence_type")
    .eq("entity_id", entityId)
    .order("fetched_at", { ascending: false })
    .limit(2)
  if (!obs || obs.length < 2) return { recovered: 0 }
  const curr = obs[0] as any
  const prev = obs[1] as any
  const changes = detectChanges(prev.normalized_snapshot ?? null, curr.normalized_snapshot ?? null)
  if (changes.length === 0) return { recovered: 0 }

  // If change rows already exist for this observation, skip.
  const { data: existingChanges } = await db
    .from("business_data_changes")
    .select("id")
    .eq("to_observation_id", curr.id)
    .limit(1)
  if (existingChanges && existingChanges.length > 0) return { recovered: 0 }

  // Insert change rows.
  const { error: changeError } = await db.from("business_data_changes").insert(
    changes.map((change) => ({
      entity_id: entityId,
      from_observation_id: prev.id,
      to_observation_id: curr.id,
      field_name: change.field_name,
      old_value: change.old_value,
      new_value: change.new_value,
      severity: change.severity,
      change_type: change.change_type,
      detected_at: curr.fetched_at,
    })),
  )
  if (changeError) return { recovered: 0 }

  // Update entity (main data + snapshot) if stale, using the existing recording
  // mechanism (entityFields) so every field stays consistent with the snapshot.
  const { data: entity } = await db
    .from("business_intelligence_entities")
    .select("id, latest_fetched_at")
    .eq("id", entityId)
    .maybeSingle()
  if (entity && (!entity.latest_fetched_at || new Date(curr.fetched_at).getTime() > new Date(entity.latest_fetched_at).getTime())) {
    const snapshot = curr.normalized_snapshot as any
    const obsLike = {
      source_code: curr.source_code,
      source_reference: curr.source_reference,
      fetched_at: curr.fetched_at,
      evidence_type: curr.evidence_type,
    }
    const fields = entityFields(snapshot, obsLike as any)
    await db
      .from("business_intelligence_entities")
      .update({
        ...fields,
        verification_status: curr.verification_status,
        last_seen_at: curr.fetched_at,
        latest_fetched_at: curr.fetched_at,
        last_changed_at: curr.fetched_at,
      })
      .eq("id", entityId)
  }

  // Record + process event (idempotent).
  const idempotencyKey = `business.data.changed:${registrationNumber}:${curr.payload_hash}`
  const rec = await recordBusinessChangeEvent(db, {
    eventId: crypto.randomUUID(),
    idempotencyKey,
    source: "engines/business-intelligence",
    eventType: "business.data.changed",
    capabilityId: "business.data.changed",
    payload: {
      registration_number: registrationNumber,
      source_code: curr.source_code,
      changes: changes.map((change) => ({
        field_name: change.field_name,
        change_type: change.change_type,
        severity: change.severity,
      })),
      verification_status: curr.verification_status,
    },
  })
  try {
    await processBusinessChangeEventRecord(db, rec.row, true)
  } catch {
    // leave failed for next recovery cycle
  }
  return { recovered: 1 }
}

export async function recoverAllOrphanedBusinessChangeEvents(
  db: SupabaseClient,
): Promise<{ recovered: number }> {
  const { data: entities } = await db
    .from("business_intelligence_entities")
    .select("id, registration_number")
    .limit(500)
  let total = 0
  for (const ent of (entities ?? []) as any[]) {
    const r = await recoverMissingChangesForEntity(db, ent.id, String(ent.registration_number))
    total += r.recovered
    const r2 = await recoverOrphanedBusinessChangeEvents(db, String(ent.registration_number))
    total += r2.recovered
  }
  return { recovered: total }
}

export async function runBusinessChangeRecovery(db: SupabaseClient): Promise<{ pending: { processed: number; failed: number }; orphaned: { recovered: number } }> {
  const pending = await recoverPendingBusinessChangeEvents(db)
  const orphaned = await recoverAllOrphanedBusinessChangeEvents(db)
  return { pending, orphaned }
}

export async function ingestBusinessCompany(
  input: IngestBusinessCompanyInput,
): Promise<IngestBusinessCompanyResult> {
  const sourceCode = (input.sourceCode ?? "OPEN_DBD").trim().toUpperCase()
  const registrationNumber = normalizeRegistrationNumber(input.registrationNumber)
  if (!registrationNumber) {
    return { ok: false, status: 400, error: "INVALID_REGISTRATION_NUMBER", source_code: sourceCode }
  }

  const { data: sourceRow, error: sourceError } = await input.db
    .from("business_data_sources")
    .select("source_code, status")
    .eq("source_code", sourceCode)
    .maybeSingle()
  if (sourceError) {
    return { ok: false, status: 503, error: `SOURCE_REGISTRY_READ_FAILED:${sourceError.message}`, source_code: sourceCode }
  }
  if (!sourceRow) {
    return { ok: false, status: 503, error: "SOURCE_REGISTRY_NOT_SEEDED", source_code: sourceCode }
  }

  if (sourceCode !== "OPEN_DBD") {
    const readiness = getSourceEnvReadiness(sourceCode)
    return {
      ok: false,
      status: readiness.configured ? 501 : 503,
      error: readiness.configured ? "ADAPTER_NOT_IMPLEMENTED" : "SOURCE_NOT_CONFIGURED",
      source_code: sourceCode,
      missing_env: readiness.missing_env,
    }
  }

  if (input.ownerUserId) {
    const since = new Date(Date.now() - 60_000).toISOString()
    const { count, error: countError } = await input.db
      .from("connector_usage_events")
      .select("id", { count: "exact", head: true })
      .eq("connector_type", sourceCode)
      .eq("external_account_id", input.ownerUserId)
      .gte("occurred_at", since)
    if (countError) {
      return { ok: false, status: 503, error: `RATE_LIMIT_READ_FAILED:${countError.message}`, source_code: sourceCode }
    }
    if ((count ?? 0) >= LOOKUP_LIMIT_PER_MINUTE) {
      await recordUsage(input.db, {
        sourceCode,
        ownerUserId: input.ownerUserId,
        status: "rate_limited",
        registrationNumber,
        metadata: { limit: LOOKUP_LIMIT_PER_MINUTE, window_seconds: 60 },
      })
      return {
        ok: false,
        status: 429,
        error: "RATE_LIMITED",
        source_code: sourceCode,
        retry_after_seconds: 60,
      }
    }
  }

  const startedAt = Date.now()
  const fetched = await fetchOpenDbdCompany(registrationNumber)
  if (!fetched.ok) {
    await recordUsage(input.db, {
      sourceCode,
      ownerUserId: input.ownerUserId,
      status: "error",
      registrationNumber,
      metadata: {
        error: fetched.error,
        http_status: fetched.http_status ?? null,
        duration_ms: Date.now() - startedAt,
      },
    })
    return {
      ok: false,
      status: fetched.status,
      error: fetched.error,
      source_code: sourceCode,
      http_status: fetched.http_status,
      url: fetched.url,
      fetched_at: fetched.fetched_at,
    }
  }

  const persisted = await persistBusinessObservation(input.db, fetched.observation)
  if (!persisted.ok) {
    await recordUsage(input.db, {
      sourceCode,
      ownerUserId: input.ownerUserId,
      status: "error",
      registrationNumber,
      metadata: {
        error: persisted.error,
        http_status: fetched.observation.http_status,
        duration_ms: Date.now() - startedAt,
      },
    })
    return {
      ok: false,
      status: persisted.status,
      error: persisted.error,
      source_code: sourceCode,
      http_status: fetched.observation.http_status,
      url: fetched.observation.resource_url,
      fetched_at: fetched.observation.fetched_at,
    }
  }

  await recordUsage(input.db, {
    sourceCode,
    ownerUserId: input.ownerUserId,
    status: "success",
    registrationNumber,
    metadata: {
      http_status: fetched.observation.http_status,
      duration_ms: Date.now() - startedAt,
      duplicate: persisted.duplicate,
      observation_id: persisted.observation_id,
      verification_status: persisted.verification_status,
      changes: persisted.changes.length,
    },
  })

  return {
    ...persisted,
    source_code: sourceCode,
    http_status: fetched.observation.http_status,
    url: fetched.observation.resource_url,
    fetched_at: fetched.observation.fetched_at,
  }
}
