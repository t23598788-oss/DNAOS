/**
 * DNA OS — AI Gateway Usage Meter (append-only writer for
 * public.worker_usage_events, table created by
 * supabase/migrations/20260810000002_worker_usage_events.sql).
 *
 * This is the `services/ai` core of the existing Usage Meter. It lives here
 * (not under app/) because registry/dependency-graph.json allows `services`
 * to import only `core` — `services/ai/gateway.ts` therefore cannot import
 * the IDE-layer meter. The IDE runtime
 * (app/api/admin/ide/_lib/usageMeterRuntime.ts#recordUsageEvent) keeps its
 * exact signature/behaviour and delegates its insert here, so there is one
 * writer core, not two.
 *
 * Honesty rules (unchanged from the IDE meter):
 *  - Tokens are recorded ONLY when the provider reported them. Missing =
 *    token_source 'UNKNOWN' + a specific reason. Never estimated.
 *  - Cost is recorded ONLY when the provider reported it
 *    (cost_source 'PROVIDER_REPORTED'). Otherwise actual_cost stays NULL and
 *    cost_source 'UNKNOWN'. DNA OS never computes cost from tokens here.
 *  - Append-only: one INSERT per gateway request_id. A pre-insert SELECT on
 *    request_id makes retries a no-op (the table has no unique constraint on
 *    request_id, so this is application-level check-then-insert; gateway
 *    request ids are freshly minted per invocation). Never UPDATE/UPSERT.
 *  - Best-effort: failures are logged, never thrown — a metering failure
 *    must not fail or roll back a real provider call that already happened.
 */
import { supabaseAdmin } from "@/services/supabase/queries";
import type { AiProviderUsage } from "./adapterContract";

export interface AiGatewayUsageEventInput {
  requestId: string;
  /** Adapter actually selected (provenance.provider). */
  provider: string;
  /** Adapter id (same value as provider for gateway adapters). */
  adapterId: string;
  /** Capability served — stored in `service`, matching the table's meaning. */
  service: string;
  model: string | null;
  /** Account/caller identity from provenance.ownerId. Written to
   *  actor_user_id ONLY when it is a real UUID; otherwise omitted. */
  ownerId: string;
  usage?: AiProviderUsage | null;
  ok: boolean;
  error?: string | null;
  startedAt: string;
  completedAt: string;
  latencyMs: number;
  /** Legacy IDE-meter delegation only: verbatim WorkerResponse status
   *  (SUCCEEDED/FAILED/TIMEOUT/NOT_CONFIGURED/…) instead of gateway mapping. */
  statusOverride?: string;
  /** Legacy IDE-meter delegation only: preserves its exact
   *  token_unknown_reason wording for every status branch. */
  tokenUnknownReasonOverride?: string | null;
  logPrefix?: string;
}

export interface AiGatewayUsageRecordResult {
  recorded: boolean;
  duplicate?: boolean;
}

/** Minimal structural client seam (test fakes implement exactly this). */
export interface UsageMeterClient {
  from(table: string): {
    select(columns: string): {
      eq(column: string, value: string): {
        limit(count: number): Promise<{ data: unknown; error: { message: string } | null }>;
      };
    };
    insert(row: Record<string, unknown>): Promise<{ error: { message: string } | null }>;
  };
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (value: string | null | undefined): boolean =>
  typeof value === "string" && UUID_RE.test(value);

function validToken(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? Math.trunc(value) : null;
}

function basePayload(input: AiGatewayUsageEventInput): Record<string, unknown> {
  const usage = input.usage ?? null;
  const inputTokens = validToken(usage?.inputTokens);
  const outputTokens = validToken(usage?.outputTokens);
  const hasRealTokens = inputTokens !== null && outputTokens !== null;
  const tokenUnknownReason = input.tokenUnknownReasonOverride !== undefined
    ? input.tokenUnknownReasonOverride
    : hasRealTokens
      ? null
      : !input.ok
        ? "the real provider call did not complete successfully — no usage body was returned"
        : "the real provider response did not include a real, parseable token usage field";
  return {
    request_id: input.requestId,
    provider: input.provider,
    service: input.service,
    model: input.model ?? null,
    adapter_id: input.adapterId,
    // Store each count exactly as reported (one may be real while the other
    // is absent); token_source only claims PROVIDER_REPORTED with both.
    input_tokens: inputTokens,
    output_tokens: outputTokens,
    token_source: hasRealTokens ? "PROVIDER_REPORTED" : "UNKNOWN",
    token_unknown_reason: tokenUnknownReason,
    latency_ms: Math.max(0, Math.trunc(input.latencyMs)),
    status: input.statusOverride ?? (input.ok ? "SUCCEEDED" : "FAILED"),
    error: input.ok ? null : input.error ?? null,
    started_at: input.startedAt,
    completed_at: input.completedAt,
  };
}

/** Columns that exist on the current spine/Local schema but not in the
 *  original migration. Tried first; on any error the writer retries with
 *  basePayload() (original-migration columns only) so older environments
 *  still get the core telemetry row instead of none. */
function fullPayload(input: AiGatewayUsageEventInput): Record<string, unknown> {
  const usage = input.usage ?? null;
  const cost = usage?.cost ?? null;
  const hasCost = cost !== null && cost.source === "PROVIDER_REPORTED" &&
    typeof cost.amount === "number" && Number.isFinite(cost.amount) && cost.amount >= 0 &&
    typeof cost.currency === "string" && cost.currency.trim().length > 0;
  return {
    ...basePayload(input),
    ...(isUuid(input.ownerId) ? { actor_user_id: input.ownerId } : {}),
    ...(usage?.providerRequestId ? { provider_request_id: usage.providerRequestId } : {}),
    ...(typeof usage?.loadDurationMs === "number" ? { load_duration_ms: usage.loadDurationMs } : {}),
    ...(typeof usage?.promptEvalDurationMs === "number" ? { prompt_eval_duration_ms: usage.promptEvalDurationMs } : {}),
    ...(typeof usage?.evalDurationMs === "number" ? { eval_duration_ms: usage.evalDurationMs } : {}),
    actual_cost: hasCost ? cost!.amount : null,
    cost_currency: hasCost ? cost!.currency : null,
    cost_source: hasCost ? "PROVIDER_REPORTED" : "UNKNOWN",
    usage_kind: "model_inference",
    usage_quantity: 1,
    usage_unit: "invocation",
  };
}

export async function recordAiGatewayUsageEvent(
  input: AiGatewayUsageEventInput,
  client?: UsageMeterClient,
): Promise<AiGatewayUsageRecordResult> {
  const log = input.logPrefix ?? "gatewayUsageMeter";
  try {
    // Lazy: never construct the admin client (which requires env) at
    // module/default-arg scope — offline/tests must not throw on import.
    const db: UsageMeterClient = client ?? (supabaseAdmin() as unknown as UsageMeterClient);
    const existing = await db.from("worker_usage_events").select("id").eq("request_id", input.requestId).limit(1);
    if (existing.error) {
      console.error(`[${log}] duplicate check failed, proceeding with insert: ${existing.error.message}`);
    } else if (Array.isArray(existing.data) && existing.data.length > 0) {
      return { recorded: false, duplicate: true };
    }

    const full = await db.from("worker_usage_events").insert(fullPayload(input));
    if (!full.error) return { recorded: true };

    // Older schema (extended columns absent): retry with migration columns only.
    const base = await db.from("worker_usage_events").insert(basePayload(input));
    if (!base.error) {
      console.error(`[${log}] full insert failed (${full.error.message}); recorded with original-migration columns only`);
      return { recorded: true };
    }
    console.error(`[${log}] real insert failed (table may not be migrated yet in this environment): ${base.error.message}`);
    return { recorded: false };
  } catch (e) {
    console.error(`[${log}] real insert threw: ${e instanceof Error ? e.message : String(e)}`);
    return { recorded: false };
  }
}
