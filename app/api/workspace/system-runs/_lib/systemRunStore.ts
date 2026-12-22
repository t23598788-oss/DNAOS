import { randomUUID } from "node:crypto";
import { supabaseAdmin } from "@/services/supabase/queries";

/**
 * DNA OS system-run log.
 *
 * This is NOT a second chat system. It writes one row per real pipeline event
 * into the EXISTING durable event table (business_events) and the Workspace
 * chat surface renders those rows as messages. Correlation key = run_id, so a
 * whole chain (request → resource → price → calculation → document → delivery)
 * can be read back in order after a refresh.
 *
 * Rows are distinguished by event_type = "system.run" and carry the owner
 * profile id in metadata (business_events RLS is service_role only, so reads
 * and writes go through the server client).
 */
export const SYSTEM_RUN_EVENT_TYPE = "system.run";
export const SYSTEM_RUN_TITLE_PREFIX = "DNA OS · ";

export type SystemRunStatus = "completed" | "blocked" | "failed";

export type SystemRunStep =
  | "request"
  | "resource"
  | "pricing"
  | "calculation"
  | "quotation"
  | "delivery"
  | "result";

export interface SystemRunEvent {
  seq: number;
  at: string;
  step: SystemRunStep;
  actor: string;
  to: string;
  text: string;
  status: "ok" | "blocked" | "failed" | "info";
  capability?: string | null;
  processor?: string | null;
}

export interface SystemRun {
  id: string;
  title: string;
  status: SystemRunStatus;
  startedAt: string;
  updatedAt: string;
  summary: string;
  reference: string | null;
  events: SystemRunEvent[];
}

export interface SystemRunEventInput extends Omit<SystemRunEvent, "seq" | "at" | "status"> {
  status?: SystemRunEvent["status"];
  at?: string;
}

interface RunMeta {
  owner_profile_id?: string;
  run_id?: string;
  run_title?: string;
  run_status?: SystemRunStatus;
  summary?: string;
  reference?: string | null;
  seq?: number;
  at?: string;
  step?: SystemRunStep;
  actor?: string;
  to?: string;
  event_status?: SystemRunEvent["status"];
  capability?: string | null;
  processor?: string | null;
}

function metaOf(row: { metadata?: unknown }): RunMeta {
  const value = row.metadata;
  return value && typeof value === "object" ? (value as RunMeta) : {};
}

function textOf(row: { description?: string | null }): string {
  return typeof row.description === "string" ? row.description : "";
}

/**
 * Append one event row for a run. Returns false (never throws a fake success)
 * when the durable write itself fails.
 */
export async function appendSystemRunEvent(args: {
  runId: string;
  ownerProfileId: string;
  title: string;
  reference?: string | null;
  seq: number;
  event: SystemRunEventInput;
  runStatus?: SystemRunStatus;
  summary?: string;
}): Promise<boolean> {
  const event = args.event;
  const { error } = await supabaseAdmin()
    .from("business_events")
    .insert({
      event_code: `SYS-${args.runId.slice(0, 8).toUpperCase()}-${String(args.seq).padStart(2, "0")}`,
      event_type: SYSTEM_RUN_EVENT_TYPE,
      status: "logged",
      title: `${event.step} · ${event.status ?? "ok"}`.slice(0, 160),
      description: event.text,
      contact_name: args.title,
      metadata: {
        owner_profile_id: args.ownerProfileId,
        run_id: args.runId,
        run_title: args.title,
        ...(args.runStatus ? { run_status: args.runStatus } : {}),
        ...(args.summary ? { summary: args.summary } : {}),
        reference: args.reference ?? null,
        seq: args.seq,
        at: event.at ?? new Date().toISOString(),
        step: event.step,
        actor: event.actor,
        to: event.to,
        event_status: event.status ?? "ok",
        capability: event.capability ?? null,
        processor: event.processor ?? null,
      } satisfies RunMeta,
    });
  if (error) {
    console.error("[system-runs] event write failed", {
      runId: args.runId,
      seq: args.seq,
      code: error.code,
      message: error.message,
    });
    return false;
  }
  return true;
}

/** Write the run-level markers (start + final status/summary). */
export async function setSystemRunState(args: {
  runId: string;
  ownerProfileId: string;
  title: string;
  reference?: string | null;
  status: SystemRunStatus;
  summary: string;
}): Promise<void> {
  await appendSystemRunEvent({
    runId: args.runId,
    ownerProfileId: args.ownerProfileId,
    title: args.title,
    reference: args.reference,
    seq: 0,
    event: {
      step: "result",
      actor: "DNA OS · system run store",
      to: "Workspace chat",
      status: args.status === "completed" ? "info" : args.status,
      text: `${args.status.toUpperCase()} — ${args.summary}`,
      capability: "workspace.system_run",
      processor: "business_events",
    },
  });
}

/** Read back every run belonging to this owner, newest first. */
export async function listSystemRuns(ownerProfileId: string): Promise<SystemRun[]> {
  const { data, error } = await supabaseAdmin()
    .from("business_events")
    .select("id, description, created_at, metadata")
    .eq("event_type", SYSTEM_RUN_EVENT_TYPE)
    .order("created_at", { ascending: true })
    .limit(1000);

  if (error) {
    console.error("[system-runs] read failed", { code: error.code, message: error.message });
    return [];
  }

  const grouped = new Map<string, SystemRun>();
  for (const row of data ?? []) {
    const meta = metaOf(row);
    if (!meta.run_id || meta.owner_profile_id !== ownerProfileId) continue;
    const at = typeof meta.at === "string" ? meta.at : row.created_at;

    let run = grouped.get(meta.run_id);
    if (!run) {
      run = {
        id: meta.run_id,
        title: meta.run_title ?? SYSTEM_RUN_TITLE_PREFIX + "process",
        status: meta.run_status ?? "completed",
        startedAt: at,
        updatedAt: at,
        summary: meta.summary ?? "",
        reference: meta.reference ?? null,
        events: [],
      };
      grouped.set(meta.run_id, run);
    }

    if (meta.summary && meta.summary.trim()) run.summary = meta.summary;
    if (meta.run_status) run.status = meta.run_status;
    if (Date.parse(at) < Date.parse(run.startedAt)) run.startedAt = at;
    if (Date.parse(at) > Date.parse(run.updatedAt)) run.updatedAt = at;

    const seq = typeof meta.seq === "number" ? meta.seq : 0;
    if (seq > 0 && meta.step && meta.actor && meta.to) {
      run.events.push({
        seq,
        at,
        step: meta.step,
        actor: meta.actor,
        to: meta.to,
        text: textOf(row),
        status: meta.event_status ?? "ok",
        capability: meta.capability ?? null,
        processor: meta.processor ?? null,
      });
    }
  }

  return [...grouped.values()]
    .map((run) => ({ ...run, events: [...run.events].sort((a, b) => a.seq - b.seq) }))
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
}

/**
 * Atomic in-process sequence counter for one run (the run executes inside a
 * single request). The run id is generated here so every message shares the
 * same correlation reference.
 */
export function newSystemRunId(): string {
  return randomUUID();
}
