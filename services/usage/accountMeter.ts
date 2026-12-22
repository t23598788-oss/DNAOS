import { after } from "next/server";
import { supabaseServiceRole } from "@/services/supabase/queries";

type Database = NonNullable<ReturnType<typeof supabaseServiceRole>>;
export type MeteredOperation = "workspace.messages.read" | "workspace.history.read" | "api.v1.query";
type RequestMeasurement = {
  accountId: string;
  sourceId: string;
  operation: MeteredOperation;
  startedAt: number;
  completedAt: number;
  bytesOut: number;
  bytesIn?: number;
  databaseReads?: number;
  status: number;
};

const adapters = new Map<MeteredOperation, { expires: number; result: Promise<string | null> }>();

async function findAdapter(db: Database, operation: MeteredOperation): Promise<string | null> {
  const existing = adapters.get(operation);
  if (existing && existing.expires > Date.now()) return existing.result;
  const result = (async () => {
    const rows = await db.schema("system").from("system_adapters")
      .select("adapter_id,adapter_type")
      .eq("status", "ready")
      .not("adapter_type", "like", "mock.%")
      .contains("capability_scope", [operation])
      .limit(2);
    return !rows.error && rows.data?.length === 1 ? rows.data[0].adapter_id : null;
  })();
  adapters.set(operation, { expires: Date.now() + 60_000, result });
  return result;
}

/** An account id is supplied only after the calling route resolves ownership.
 * The existing meter requires a real registered adapter and dedupes on the
 * idempotency key. The payload contains measurements and identifiers only.
 */
export async function recordAccountRequest(measurement: RequestMeasurement): Promise<void> {
  try {
    const db = supabaseServiceRole();
    if (!db) return;
    const adapterId = await findAdapter(db, measurement.operation);
    if (!adapterId) return;

    const { error } = await db.schema("system").from("usage_meter_logs").upsert({
      adapter_id: adapterId,
      idempotency_key: `${measurement.operation}:${measurement.sourceId}`,
      operation_key: measurement.operation,
      usage_quantity: 1,
      usage_unit: "request",
      status: measurement.status < 400 ? "succeeded" : "failed",
      started_at: new Date(measurement.startedAt).toISOString(),
      completed_at: new Date(measurement.completedAt).toISOString(),
      metadata: {
        account_id: measurement.accountId,
        source: "authenticated_request",
        source_id: measurement.sourceId,
        response_status: measurement.status,
        payload_bytes_out: measurement.bytesOut,
        ...(measurement.bytesIn === undefined ? {} : { payload_bytes_in: measurement.bytesIn }),
        ...(measurement.databaseReads === undefined ? {} : { database_reads: measurement.databaseReads }),
      },
    }, { onConflict: "idempotency_key", ignoreDuplicates: true });
    if (error) console.warn("[account-meter] write unavailable", error.code);
  } catch {
    console.warn("[account-meter] write unavailable");
  }
}

/** Measure the actual UTF-8 JSON returned by the runtime, before HTTP compression. */
export function meteredAccountJson(
  payload: unknown,
  init: ResponseInit,
  context: Omit<RequestMeasurement, "completedAt" | "bytesOut" | "status">,
): Response {
  const body = JSON.stringify(payload);
  const headers = new Headers(init.headers);
  headers.set("Content-Type", "application/json");
  const status = init.status ?? 200;
  const completedAt = Date.now();
  const bytesOut = new TextEncoder().encode(body).byteLength;
  after(() => recordAccountRequest({ ...context, bytesOut, completedAt, status }));
  return new Response(body, { ...init, headers });
}
