/**
 * DNA OS Runtime Engine
 *
 * Central control mechanism. Operates on opaque UUID references.
 * No business semantics. No naming-convention inference.
 * Destinations resolved from authoritative capability registrations only.
 */

import {
  getModule, getDriver, getEvent, getSchema, getService,
  listModules, listDrivers, listEvents, isRegistered,
} from "@/registry";
import type { RuntimeCommand, RuntimeResult, RuntimeEvent } from "@/core/shared/types";
import { getCommandDef, validateInput } from "@/engines/validation/dispatcher";
import { currentDataScope } from "@/core/authority/data-scope-context";
import type { DataScope } from "@/core/authority/data-scope";
export { getCommandDef, validateInput } from "@/engines/validation/dispatcher";
export const validateCommandInput = validateInput;
import type {
  Instruction, InstructionState, DataAddress, ScheduleResult, ExecutionGroup,
} from "@/core/shared/types";
import { startTrace, addStep, completeTrace, getTrace, getRecentTraces, replayTrace } from "@/core/runtime/trace";
import capabilityRegistry from "@/registry/capability-registry.json";
import { supabaseAdmin } from "@/services/supabase/queries";
import {
  getTrustedTime,
  getTrustedTimeMs,
  getMonotonicNow,
  preserveOccurrenceTime,
  isLeaseExpired,
} from "@/core/runtime/time";

export type { RuntimeCommand, RuntimeResult, RuntimeEvent };
export type { Instruction, InstructionState, DataAddress, ScheduleResult, ExecutionGroup };

// ── Event Log ──

const eventLog: RuntimeEvent[] = [];
const MAX_EVENTS = 500;

// ── Subscriber Registry (Dynamic Binding) ──
export type EventSubscriber = (event: RuntimeEvent) => void | Promise<void>;
const eventSubscribers: EventSubscriber[] = [];
const activeTraces = new Set<string>();

export function emitEvent(type: string, source: string, traceId: string, data?: unknown): RuntimeEvent {
  const event: RuntimeEvent = {
    id: uuid(),
    type,
    source,
    timestamp: getTrustedTime(),
    traceId,
    data,
  };
  eventLog.push(event);
  if (eventLog.length > MAX_EVENTS) eventLog.shift();
  return event;
}

// ── Registry Loader ──

export function loadRegistry() {
  return {
    modules: listModules(),
    drivers: listDrivers(),
    events: listEvents(),
    loaded: true,
  };
}

export function resolveModule(moduleId: string): { found: boolean; module: unknown } {
  if (!isRegistered(moduleId)) {
    return { found: false, module: null };
  }
  return { found: true, module: getModule(moduleId) };
}

// ── Authoritative Capability Bindings ──
// Maps capabilityRef → commandName. Populated by registration, not inference.

const capabilityBindings = new Map<string, string>();

export function registerCapabilityBinding(capabilityRef: string, commandName: string): boolean {
  const existing = capabilityBindings.get(capabilityRef);
  if (existing && existing !== commandName) {
    // Reject conflicting commands for the same capability; do not overwrite.
    return false;
  }
  // Allow identical repeat registration and shared commands across capabilities.
  capabilityBindings.set(capabilityRef, commandName);
  return true;
}

export function unregisterCapabilityBinding(capabilityRef: string): boolean {
  return capabilityBindings.delete(capabilityRef);
}

export function getCapabilityBinding(capabilityRef: string): string | null {
  return capabilityBindings.get(capabilityRef) ?? null;
}

export function listCapabilityBindings(): Array<{ capabilityRef: string; commandName: string }> {
  return Array.from(capabilityBindings.entries()).map(([capabilityRef, commandName]) => ({
    capabilityRef,
    commandName,
  }));
}

// ── Authoritative Event → Capability Mappings ──
// Maps eventType → capabilityRefs[]. Populated by registration, not inference.

const eventCapabilities = new Map<string, string[]>();

export function registerEventCapabilities(eventType: string, capabilityRefs: string[]): void {
  eventCapabilities.set(eventType, [...capabilityRefs]);
}

export function unregisterEventCapabilities(eventType: string): boolean {
  return eventCapabilities.delete(eventType);
}

export function getEventCapabilities(eventType: string): string[] {
  return eventCapabilities.get(eventType) ?? [];
}

// ── Result Store (durable reference by UUID) ──
// In-memory store. In production, backed by core_event_results table.

interface StoredResult {
  resultRef: string;
  tenantRef: string;
  data: unknown;
  status: "processing" | "succeeded" | "failed";
  error?: string;
  createdAt: string;
  processedAt?: string;
}

const resultStore = new Map<string, StoredResult>();

export function storeResult(resultRef: string, tenantRef: string, data: unknown, status: "succeeded" | "failed" = "succeeded", error?: string): void {
  const now = getTrustedTime();
  resultStore.set(resultRef, {
    resultRef,
    tenantRef,
    data,
    status,
    error,
    createdAt: now,
    processedAt: now,
  });
}

export function retrieveResult(resultRef: string, tenantRef: string): StoredResult | null {
  if (!resultRef || !tenantRef) return null;
  // Check in-memory first
  const stored = resultStore.get(resultRef);
  if (stored) {
    if (stored.tenantRef !== tenantRef) return null; // tenant isolation
    return stored;
  }
  // Fall back to DB (async not possible here, so return null for sync)
  // DB retrieval is available via retrieveResultFromDb (async)
  return null;
}

export async function retrieveResultAsync(resultRef: string, tenantRef: string): Promise<StoredResult | null> {
  if (!resultRef || !tenantRef) return null;
  // Check in-memory first
  const stored = resultStore.get(resultRef);
  if (stored) {
    if (stored.tenantRef !== tenantRef) return null;
    return stored;
  }
  // Fall back to DB
  return retrieveResultFromDb(resultRef, tenantRef);
}

export function hasResult(resultRef: string): boolean {
  return resultStore.has(resultRef);
}

// ── DB-Backed Persistence (core_event_results) ──

interface DbInstructionRecord {
  id: string;
  event_id: string;
  idempotency_key: string;
  source: string;
  event_type: string;
  capability_id: string;
  tenant_id: string | null;
  actor_type: string;
  actor_id: string | null;
  status: string;
  attempt_count: number;
  result: unknown;
  error_code: string | null;
  created_at: string;
  processed_at: string | null;
  lease_until: string | null;
}

export async function updateInstructionStateInDb(
  resultRef: string,
  tenantRef: string,
  state: "processing" | "succeeded" | "failed",
  result?: unknown,
  errorCode?: string,
): Promise<void> {
  try {
    const db = supabaseAdmin();
    if (!db) return;
    await db
      .from("core_event_results")
      .update({
        status: state,
        processed_at: state !== "processing" ? getTrustedTime() : null,
        lease_until: state === "processing" ? new Date(getTrustedTimeMs() + 5 * 60 * 1000).toISOString() : null,
        result: result as Record<string, unknown>,
        error_code: errorCode ?? null,
      })
      .eq("id", resultRef)
      .eq("tenant_id", tenantRef)
      .eq("status", "processing");
  } catch (e) {
    console.error("[updateInstructionStateInDb] error:", (e as Error).message);
  }
}

export async function recoverUnfinishedInstructions(
  tenantRef?: string,
): Promise<Instruction[]> {
  const recovered: Instruction[] = [];
  try {
    const db = supabaseAdmin();
    if (!db) return recovered;

    let query = db
      .from("core_event_results")
      .select("*")
      .eq("status", "processing")
      .eq("source", "central-control");

    if (tenantRef) {
      query = query.eq("tenant_id", tenantRef);
    }

    const { data, error } = await query;
    if (error || !data) return recovered;

    for (const row of data) {
      // Lease expiry check: only recover instructions whose lease has expired.
      // Active leases are still being processed — do not recover them.
      if (row.lease_until && !isLeaseExpired(row.lease_until)) {
        continue;
      }
      // Never invent default tenant or system actor during recovery.
      if (!row.tenant_id || !row.actor_id) {
        continue;
      }
      const resultObj = (row.result as Record<string, unknown>) ?? {};
      const instruction: Instruction = {
        instructionId: row.event_id,
        capabilityRef: row.capability_id,
        dataRefs: (resultObj.dataRefs as DataAddress[]) ?? [],
        tenantRef: row.tenant_id,
        continuationRef: (resultObj.continuationRef as string) ?? undefined,
        traceRef: (resultObj.traceRef as string) ?? undefined,
        actorRef: row.actor_id,
        dependencyRefs: (resultObj.dependencyRefs as string[]) ?? [],
        occurrenceTime: (resultObj.occurrenceTime as string | null) ?? null,
        receivedAt: (resultObj.receivedAt as string) ?? undefined,
        args: (resultObj.args as Record<string, unknown>) ?? {},
        state: "pending",
        createdAt: row.created_at,
      };
      instructionQueue.set(instruction.instructionId, instruction);
      recovered.push(instruction);
    }
  } catch (e) {
    console.error("[recoverUnfinishedInstructions] error:", (e as Error).message);
  }
  return recovered;
}

export async function persistInstructionToDb(
  instruction: Instruction,
  eventType: string = "instruction.executed",
): Promise<string | null> {
  try {
    const db = supabaseAdmin();
    if (!db) return null;
    const idempotencyKey = (instruction as Instruction & { idempotencyKey?: string }).idempotencyKey ?? instruction.instructionId;
    const { data, error } = await db
      .from("core_event_results")
      .insert({
        id: instruction.instructionId,
        event_id: instruction.instructionId,
        idempotency_key: idempotencyKey,
        source: "central-control",
        event_type: eventType,
        capability_id: instruction.capabilityRef,
        tenant_id: instruction.tenantRef,
        actor_type: "system",
        actor_id: instruction.actorRef,
        status: "processing",
        attempt_count: 1,
        lease_until: new Date(getTrustedTimeMs() + 5 * 60 * 1000).toISOString(),
        result: { dependencyRefs: instruction.dependencyRefs, dataRefs: instruction.dataRefs, occurrenceTime: instruction.occurrenceTime ?? null, receivedAt: instruction.receivedAt ?? null, args: instruction.args ?? {}, continuationRef: instruction.continuationRef ?? null, traceRef: instruction.traceRef ?? null },
      })
      .select("id")
      .single();
    if (error) {
      // Idempotency: if duplicate, read existing
      if (error.code === "23505") {
        const { data: existing } = await db
          .from("core_event_results")
          .select("id")
          .eq("idempotency_key", idempotencyKey)
          .single();
        return existing?.id ?? null;
      }
      console.error("[persistInstructionToDb] insert failed:", error.message);
      return null;
    }
    return data?.id ?? null;
  } catch (e) {
    console.error("[persistInstructionToDb] error:", (e as Error).message);
    return null;
  }
}

export async function persistResultToDb(
  resultRef: string,
  tenantRef: string,
  capabilityRef: string,
  actorRef: string,
  success: boolean,
  result: unknown,
  errorCode?: string,
  idempotencyKey?: string,
): Promise<string | null> {
  try {
    const db = supabaseAdmin();
    if (!db) return null;
    const { data, error } = await db
      .from("core_event_results")
      .insert({
        event_id: resultRef,
        idempotency_key: idempotencyKey ?? resultRef,
        source: "central-control",
        event_type: "instruction.executed",
        capability_id: capabilityRef,
        tenant_id: tenantRef,
        actor_type: "system",
        actor_id: actorRef,
        status: success ? "succeeded" : "failed",
        attempt_count: 1,
        lease_until: null,
        result: result as Record<string, unknown>,
        error_code: errorCode ?? null,
        processed_at: getTrustedTime(),
      })
      .select("id")
      .single();
    if (error) {
      if (error.code === "23505") {
        const { data: existing } = await db
          .from("core_event_results")
          .select("id")
          .eq("idempotency_key", idempotencyKey ?? resultRef)
          .single();
        return existing?.id ?? null;
      }
      console.error("[persistResultToDb] insert failed:", error.message);
      return null;
    }
    return data?.id ?? null;
  } catch (e) {
    console.error("[persistResultToDb] error:", (e as Error).message);
    return null;
  }
}

export async function retrieveResultFromDb(
  resultRef: string,
  tenantRef: string,
): Promise<StoredResult | null> {
  // Reject missing tenant identity.
  if (!resultRef || !tenantRef) return null;
  try {
    const db = supabaseAdmin();
    if (!db) return null;
    const { data, error } = await db
      .from("core_event_results")
      .select("*")
      .or(`id.eq.${resultRef},event_id.eq.${resultRef}`)
      .limit(1)
      .single();
    if (error || !data) return null;
    // Tenant isolation (strict: null-tenant rows are not readable by any requester)
    if (data.tenant_id !== tenantRef) return null;
    return {
      resultRef: data.id,
      tenantRef: data.tenant_id,
      data: data.result,
      status: data.status === "succeeded" ? "succeeded" : data.status === "failed" ? "failed" : "processing",
      error: data.error_code ?? undefined,
      createdAt: data.created_at,
      processedAt: data.processed_at ?? undefined,
    };
  } catch (e) {
    console.error("[retrieveResultFromDb] error:", (e as Error).message);
    return null;
  }
}

export async function checkIdempotencyFromDb(
  key: string,
): Promise<string | null> {
  try {
    const db = supabaseAdmin();
    if (!db) return null;
    const { data, error } = await db
      .from("core_event_results")
      .select("id")
      .eq("idempotency_key", key)
      .maybeSingle();
    if (error || !data) return null;
    return data.id;
  } catch (e) {
    console.error("[checkIdempotencyFromDb] error:", (e as Error).message);
    return null;
  }
}

// ── Idempotency (in-memory + DB) ──

const idempotencyKeys = new Map<string, string>(); // key → resultRef

export function checkIdempotency(key: string): string | null {
  return idempotencyKeys.get(key) ?? null;
}

export function recordIdempotency(key: string, resultRef: string): void {
  idempotencyKeys.set(key, resultRef);
}

// ── Instruction Queue ──

const instructionQueue = new Map<string, Instruction>();
let instructionCounter = 0;

function generateInstructionId(): string {
  return uuid();
}

export function enqueueInstruction(
  capabilityRef: string,
  dataRefs: DataAddress[],
  tenantRef: string,
  actorRef: string,
  dependencyRefs: string[] = [],
  continuationRef?: string,
  traceRef?: string,
  occurrenceTime?: string | null,
  receivedAt?: string,
  args?: Record<string, unknown>,
): Instruction {
  const instructionId = generateInstructionId();
  const instruction: Instruction = {
    instructionId,
    capabilityRef,
    dataRefs,
    tenantRef,
    actorRef,
    dependencyRefs,
    continuationRef,
    traceRef,
    state: "pending",
    createdAt: getTrustedTime(),
    occurrenceTime: preserveOccurrenceTime(occurrenceTime),
    receivedAt: receivedAt ?? getTrustedTime(),
    args: args ?? {},
  };
  instructionQueue.set(instructionId, instruction);
  return instruction;
}

export function getInstruction(instructionId: string): Instruction | null {
  return instructionQueue.get(instructionId) ?? null;
}

export function listInstructions(): Instruction[] {
  return Array.from(instructionQueue.values());
}

export function clearInstructionQueue(): void {
  instructionQueue.clear();
}

// ── Command Handlers ──

type CommandHandler = (args: Record<string, unknown>, traceId: string) => Promise<unknown>;

const commandHandlers: Record<string, CommandHandler> = {
  "registry.load": async () => loadRegistry(),
  "registry.resolve": async (args) => resolveModule(String(args.moduleId ?? "")),
  "registry.list_modules": async () => listModules(),
  "registry.list_drivers": async () => listDrivers(),
  "registry.list_events": async () => listEvents(),
  "registry.get_module": async (args) => getModule(String(args.moduleId ?? "")),
  "registry.get_driver": async (args) => getDriver(String(args.name ?? "")),
  "registry.get_service": async (args) => getService(String(args.name ?? "")),
  "registry.get_schema": async (args) => getSchema(String(args.name ?? "")),
  "events.recent": async (args) => getRecentEvents(Number(args.count ?? 20)),
  "events.by_trace": async (args) => getEventsByTrace(String(args.traceId ?? "")),
  "trace.get": async (args) => getTrace(String(args.traceId ?? "")),
  "trace.recent": async (args) => getRecentTraces(Number(args.count ?? 20)),
  "trace.replay": async (args) => replayTrace(String(args.traceId ?? "")),
};

const commandOkContracts = new Set<string>();
const commandRequiresConfirmation = new Set<string>();
const commandRequiresAuthority = new Set<string>();

function isOkStatusContract(contract: unknown): boolean {
  if (!contract || typeof contract !== "object" || Array.isArray(contract)) return false;
  const obj = contract as Record<string, unknown>;
  return obj.ok === true;
}

export function registerCommand(name: string, handler: CommandHandler, contract?: unknown, requiresConfirmation?: boolean, requiresAuthority?: boolean): void {
  commandHandlers[name] = handler;
  if (isOkStatusContract(contract)) {
    commandOkContracts.add(name);
  } else {
    commandOkContracts.delete(name);
  }
  if (requiresConfirmation === true) {
    commandRequiresConfirmation.add(name);
  } else if (requiresConfirmation === false) {
    commandRequiresConfirmation.delete(name);
  }
  if (requiresAuthority === true) {
    commandRequiresAuthority.add(name);
  } else if (requiresAuthority === false) {
    commandRequiresAuthority.delete(name);
  }
  // If not specified, leave existing state (backward compatible).
}

export function hasAuthorityRequirement(name: string): boolean {
  return commandRequiresAuthority.has(name);
}

export function hasConfirmationRequirement(name: string): boolean {
  const def = getCommandDef(name);
  if (def) return def.requires_confirmation === true;
  return commandRequiresConfirmation.has(name);
}

export function hasOkStatusContract(name: string): boolean {
  return commandOkContracts.has(name);
}

// ── Command Executor ──

export async function executeCommand(cmd: RuntimeCommand): Promise<RuntimeResult> {
  const traceId = cmd.traceId ?? uuid();
  const timestamp = getTrustedTime();
  const events: RuntimeEvent[] = [];
  const traceStart = getMonotonicNow();

  startTrace(traceId, cmd.command ?? "unknown");

  // Validate command
  if (!cmd.command || !cmd.version) {
    addStep(traceId, { layer: "runtime", module: "engine", action: "validate", input: { command: cmd.command, version: cmd.version },     duration_ms: getMonotonicNow() - traceStart, error: "missing command or version" });
    completeTrace(traceId, "failed");
    const resultRef = uuid();
    return { success: false, command: cmd.command ?? "", traceId, timestamp, source: "runtime", error: "missing command or version", events, resultRef, tenantRef: cmd.tenantRef };
  }

  events.push(emitEvent("command.received", "runtime", traceId, { command: cmd.command }));
  addStep(traceId, { layer: "runtime", module: "engine", action: "command.received", input: { command: cmd.command, args: cmd.args },     duration_ms: getMonotonicNow() - traceStart });

  // Validate against the shared command contract before handler resolution.
  const commandDef = getCommandDef(cmd.command);
  if (commandDef) {
    const violations = validateInput(cmd.command, (cmd.args ?? {}) as Record<string, unknown>);
    if (violations.length > 0) {
      events.push(emitEvent("command.invalid_input", "runtime", traceId, { command: cmd.command, violations }));
      addStep(traceId, { layer: "runtime", module: "engine", action: "validate.input", input: { command: cmd.command, args: cmd.args }, duration_ms: getMonotonicNow() - traceStart, error: violations.join("; ") });
      completeTrace(traceId, "failed");
      const resultRef = uuid();
      return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: violations.join("; "), events, resultRef, tenantRef: cmd.tenantRef };
    }
  }

  // Idempotency: preserve global key uniqueness and verify ownership.
  if (cmd.idempotencyKey) {
    const rejectReuse = (error: string): RuntimeResult => {
      completeTrace(traceId, "failed");
      return {
        success: false,
        command: cmd.command,
        traceId,
        timestamp,
        source: "runtime",
        error,
        events,
        resultRef: uuid(),
        tenantRef: cmd.tenantRef,
      };
    };

    if (!cmd.tenantRef || !cmd.tenantRef.trim()) {
      return rejectReuse("IDEMPOTENCY_TENANT_REQUIRED");
    }

    let existing = checkIdempotency(cmd.idempotencyKey);
    if (!existing) {
      existing = await checkIdempotencyFromDb(cmd.idempotencyKey);
    }

    if (existing) {
      const stored = await retrieveResultAsync(existing, cmd.tenantRef);

      if (!stored || stored.tenantRef !== cmd.tenantRef) {
        return rejectReuse("IDEMPOTENCY_RESULT_UNAVAILABLE");
      }

      if (stored.status !== "succeeded") {
        return rejectReuse(stored.error ?? "IDEMPOTENCY_RESULT_NOT_SUCCEEDED");
      }

      // F4 Authority Gate: permission must be checked before returning a cached
      // idempotency result for authority-required commands. Reuse the existing
      // trusted data scope only; never trust caller-supplied identity.
      if (commandRequiresAuthority.has(cmd.command)) {
        const trustedScope = currentDataScope() ?? ({ mode: "none", profileId: null, role: null, organizationIds: [], reason: "NO_VERIFIED_ACTOR" } as DataScope);
        if (!trustedScope.profileId) {
          return rejectReuse("authority required: no verified identity");
        }
        if (cmd.actorRef && cmd.actorRef !== trustedScope.profileId) {
          return rejectReuse("authority required: forged identity");
        }
        if (cmd.tenantRef && trustedScope.organizationIds.length > 0 && trustedScope.mode !== "platform" && !trustedScope.organizationIds.includes(cmd.tenantRef)) {
          return rejectReuse("authority required: cross-account access");
        }
      }

      completeTrace(traceId, "completed");

      return {
        success: true,
        command: cmd.command,
        traceId,
        timestamp,
        source: "runtime",
        data: stored.data,
        events,
        resultRef: existing,
        tenantRef: cmd.tenantRef,
      };
    }
  }

  // Resolve handler
  const resolveStart = getMonotonicNow();
  const handler = commandHandlers[cmd.command];
  if (!handler) {
    events.push(emitEvent("command.unknown", "runtime", traceId, { command: cmd.command }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command },     duration_ms: getMonotonicNow() - resolveStart, error: `unknown command: ${cmd.command}` });
    completeTrace(traceId, "failed");
    const resultRef = uuid();
    return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: `unknown command: ${cmd.command}`, events, resultRef, tenantRef: cmd.tenantRef };
  }

  addStep(traceId, { layer: "runtime", module: "engine", action: "resolve.handler", input: { command: cmd.command },     duration_ms: getMonotonicNow() - resolveStart });

  // Capture the result contract at resolution time so a later re-registration
  // cannot make this execution use another handler's contract.
  const usesOkContract = commandOkContracts.has(cmd.command);

  // F4 Authority Gate: use the existing trusted data scope (set at the HTTP
  // boundary via runWithDataScope) as the verified identity. Never trust
  // caller-supplied actorRef/tenantRef/confirmed without that verified scope.
  const needsAuthority = commandRequiresAuthority.has(cmd.command);
  if (needsAuthority) {
    const trustedScope: DataScope = currentDataScope() ?? ({ mode: "none", profileId: null, role: null, organizationIds: [], reason: "NO_VERIFIED_ACTOR" } as DataScope);
    if (!trustedScope.profileId) {
      events.push(emitEvent("command.authority_required", "runtime", traceId, { command: cmd.command }));
      addStep(traceId, { layer: "runtime", module: "engine", action: "authority.gate", input: { command: cmd.command }, duration_ms: getMonotonicNow() - traceStart, error: "no verified identity" });
      completeTrace(traceId, "failed");
      const resultRef = uuid();
      return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: "authority required: no verified identity", events, resultRef, tenantRef: cmd.tenantRef };
    }
    if (cmd.actorRef && cmd.actorRef !== trustedScope.profileId) {
      events.push(emitEvent("command.authority_forged", "runtime", traceId, { command: cmd.command }));
      addStep(traceId, { layer: "runtime", module: "engine", action: "authority.gate", input: { command: cmd.command }, duration_ms: getMonotonicNow() - traceStart, error: "forged identity" });
      completeTrace(traceId, "failed");
      const resultRef = uuid();
      return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: "authority required: forged identity", events, resultRef, tenantRef: cmd.tenantRef };
    }
    if (cmd.tenantRef && trustedScope.organizationIds.length > 0 && trustedScope.mode !== "platform" && !trustedScope.organizationIds.includes(cmd.tenantRef)) {
      events.push(emitEvent("command.authority_cross_account", "runtime", traceId, { command: cmd.command }));
      addStep(traceId, { layer: "runtime", module: "engine", action: "authority.gate", input: { command: cmd.command }, duration_ms: getMonotonicNow() - traceStart, error: "cross-account access" });
      completeTrace(traceId, "failed");
      const resultRef = uuid();
      return { success: false, command: cmd.command, traceId, timestamp, source: "runtime", error: "authority required: cross-account access", events, resultRef, tenantRef: cmd.tenantRef };
    }
  }

  // F3 Confirmation Gate (FINAL CONNECTION): the confirmation policy comes
  // from the Command Registry (registry/command-registry.json) that the
  // Dispatcher already uses via getCommandDef().requires_confirmation — not
  // from a new Set defined in this engine. The legacy commandRequiresConfirmation
  // Set is retained only as a fallback for commands registered at runtime that
  // are not present in the registry; it is never the source of truth for any
  // command that exists in the registry.
  const regDef = getCommandDef(cmd.command);
  const requiresConfirmation = regDef
    ? regDef.requires_confirmation === true
    : commandRequiresConfirmation.has(cmd.command);
  if (requiresConfirmation && cmd.confirmed !== true) {
    events.push(emitEvent("command.confirmation_required", "runtime", traceId, { command: cmd.command }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "confirmation.gate", input: { command: cmd.command }, duration_ms: getMonotonicNow() - traceStart, error: "confirmation required" });
    completeTrace(traceId, "failed");
    const resultRef = uuid();
    return {
      success: false,
      command: cmd.command,
      traceId,
      timestamp,
      source: "runtime",
      error: "confirmation required",
      events,
      resultRef,
      tenantRef: cmd.tenantRef,
    };
  }

  // Execute
  const execStart = getMonotonicNow();
  try {
    const result = await handler(cmd.args, traceId);

    // Optional handler result contract: some handlers use `ok` as the
    // authoritative execution status. For those, a returned `ok: false` is a
    // real failure even though the handler did not throw. Handlers without
    // this contract keep the previous behaviour (any object is data).
    const isOkFailure = usesOkContract
      && result !== null
      && typeof result === "object"
      && (result as Record<string, unknown>).ok === false;

    if (isOkFailure) {
      const handlerResult = result as Record<string, unknown>;
      const handlerError = String(
        handlerResult.error ?? handlerResult.reason ?? handlerResult.block_reason ?? "handler reported failure",
      );

      events.push(emitEvent("command.failed", "runtime", traceId, { command: cmd.command, error: handlerError }));
      addStep(traceId, { layer: "runtime", module: "engine", action: "execute", input: cmd.args, output: result != null ? { result: typeof result === "object" ? result as Record<string, unknown> : { value: result } } : undefined, duration_ms: getMonotonicNow() - execStart, error: handlerError });
      completeTrace(traceId, "failed");

      // Always mint a fresh resultRef for the failed runtime result so a handler-
      // supplied resultRef can never overwrite an existing stored result. The
      // handler's own resultRef (if any) is preserved inside the stored data.
      const resultRef = uuid();

      // Persist result (in-memory) as failed
      storeResult(resultRef, cmd.tenantRef ?? "default", result, "failed", handlerError);

      // Persist result to DB (durable, acknowledged) as failed
      if (cmd.tenantRef) {
        await persistResultToDb(
          resultRef,
          cmd.tenantRef,
          cmd.command,
          cmd.actorRef ?? "system",
          false,
          result,
          handlerError,
          cmd.idempotencyKey,
        );
      }

      // Record idempotency (failure is recorded; retry cannot become success)
      if (cmd.idempotencyKey) {
        recordIdempotency(cmd.idempotencyKey, resultRef);
      }

      return {
        success: false,
        command: cmd.command,
        traceId,
        timestamp,
        source: "runtime",
        data: result,
        error: handlerError,
        events,
        resultRef,
        tenantRef: cmd.tenantRef,
      };
    }

    events.push(emitEvent("command.completed", "runtime", traceId, { command: cmd.command, success: true }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "execute", input: cmd.args, output: result != null ? { result: typeof result === "object" ? result as Record<string, unknown> : { value: result } } : undefined,     duration_ms: getMonotonicNow() - execStart });
    completeTrace(traceId, "completed");

    const handlerResultRef = (result && typeof result === "object" && (result as Record<string, unknown>).resultRef)
      ? String((result as Record<string, unknown>).resultRef)
      : null;

    const resultRef = handlerResultRef ?? uuid();

    // Persist result (in-memory)
    storeResult(resultRef, cmd.tenantRef ?? "default", result, "succeeded");

    // Persist result to DB (durable, acknowledged)
    if (cmd.tenantRef) {
      await persistResultToDb(
        resultRef,
        cmd.tenantRef,
        cmd.command,
        cmd.actorRef ?? "system",
        true,
        result,
        undefined,
        cmd.idempotencyKey,
      );
    }

    // Record idempotency
    if (cmd.idempotencyKey) {
      recordIdempotency(cmd.idempotencyKey, resultRef);
    }

    return {
      success: true,
      command: cmd.command,
      traceId,
      timestamp,
      source: "runtime",
      data: result,
      events,
      resultRef,
      tenantRef: cmd.tenantRef,
    };
  } catch (e) {
    const error = (e as Error).message;
    events.push(emitEvent("command.failed", "runtime", traceId, { command: cmd.command, error }));
    addStep(traceId, { layer: "runtime", module: "engine", action: "execute", input: cmd.args,     duration_ms: getMonotonicNow() - execStart, error });
    completeTrace(traceId, "failed");

    const resultRef = uuid();
    storeResult(resultRef, cmd.tenantRef ?? "default", null, "failed", error);

    // Persist failure to DB (acknowledged)
    if (cmd.tenantRef) {
      await persistResultToDb(
        resultRef,
        cmd.tenantRef,
        cmd.command,
        cmd.actorRef ?? "system",
        false,
        null,
        error,
        cmd.idempotencyKey,
      );
    }

    if (cmd.idempotencyKey) {
      recordIdempotency(cmd.idempotencyKey, resultRef);
    }

    return {
      success: false,
      command: cmd.command,
      traceId,
      timestamp,
      source: "runtime",
      error,
      events,
      resultRef,
      tenantRef: cmd.tenantRef,
    };
  }
}

// ── Event Dispatcher ──

export function dispatchEvent(type: string, source: string, data?: unknown, traceId?: string): RuntimeEvent {
  const registeredEvent = getEvent(type);
  const trace = traceId ?? uuid();
  const event = emitEvent(type, source, trace, data);

  if (!activeTraces.has(trace)) {
    activeTraces.add(trace);
    for (const subscriber of eventSubscribers) {
      try {
        const result = subscriber(event);
        if (result && typeof (result as Promise<void>).then === "function") {
          (result as Promise<void>).catch((err: Error) => {
            console.error(`[dispatchEvent] subscriber error for ${type}:`, err.message);
          });
        }
      } catch (err) {
        console.error(`[dispatchEvent] subscriber sync error for ${type}:`, (err as Error).message);
      }
    }
    setTimeout(() => activeTraces.delete(trace), 1000);
  }

  return event;
}

// ── Subscriber Registration ──

export function registerSubscriber(subscriber: EventSubscriber): void {
  eventSubscribers.push(subscriber);
}

export function unregisterSubscriber(subscriber: EventSubscriber): void {
  const idx = eventSubscribers.indexOf(subscriber);
  if (idx !== -1) eventSubscribers.splice(idx, 1);
}

export function getSubscriberCount(): number {
  return eventSubscribers.length;
}

// ── Compose Command (no source-path or naming inference) ──
// Resolves destination from authoritative capability bindings only.

export function composeCommand(eventType: string, data: Record<string, unknown>, traceId?: string): RuntimeCommand | null {
  const registeredEvent = getEvent(eventType) as { data?: string[]; source?: string } | null;

  // Resolve capabilities from authoritative event→capability mapping
  const capRefs = getEventCapabilities(eventType);
  if (capRefs.length === 0) return null;

  // Find first capability that has an authoritative binding
  let resolvedCommand: string | null = null;
  let resolvedCapRef: string | null = null;
  for (const capRef of capRefs) {
    const cmdName = getCapabilityBinding(capRef);
    if (cmdName) {
      // Ambiguity check: if multiple commands bound to same capability, reject
      resolvedCommand = cmdName;
      resolvedCapRef = capRef;
      break;
    }
  }

  if (!resolvedCommand) return null;

  // Build args from event data fields (if event is registered) or from payload directly
  const fields = (registeredEvent && Array.isArray(registeredEvent.data)) ? registeredEvent.data : [];
  const args: Record<string, unknown> = {};
  for (const field of fields) {
    if (data[field] !== undefined) {
      args[field] = data[field];
    }
  }
  for (const key of Object.keys(data)) {
    if (!(key in args)) {
      args[key] = data[key];
    }
  }

  return {
    version: 1,
    command: resolvedCommand,
    args,
    traceId: traceId ?? uuid(),
  };
}

// ── Central Control: Signal → Instruction ──

export interface CoreSignal {
  signalId: string;
  signalType: string;
  sourceRef: string;
  payload: Record<string, unknown>;
  tenantRef: string;
  actorRef: string;
  authorizationScope: string[];
  /** Explicit capability reference. Not inferred from signal type. */
  capabilityRef?: string;
  /** Original event occurrence time (preserved across retries/recovery). */
  occurredAt?: string | null;
  /** Event reception time. */
  receivedAt?: string;
}

export function createInstructionFromSignal(signal: CoreSignal): Instruction[] {
  const instructions: Instruction[] = [];

  // Resolve capabilities from authoritative mapping
  const capRefs = getEventCapabilities(signal.signalType);
  if (capRefs.length === 0) return instructions;

  // Resolve dependencies: for each capability, check its dependencies
  // Dependencies are expressed as capability refs in the registry
  // For now, we create one instruction per resolvable capability

  // Capture one trusted reception timestamp per incoming signal
  const receivedAt = getTrustedTime();

  for (const capRef of capRefs) {
    const cmdName = getCapabilityBinding(capRef);
    if (!cmdName) continue; // no binding → skip (not an error, just no destination)

    // Preserve original operand field positions. References are resolved only through explicit contracts.
    const dataRefs: DataAddress[] = [];
    const args: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(signal.payload ?? {})) {
      args[key] = value;
    }

    // Check capability registry for dependencies
    const capEntry = (capabilityRegistry as { capabilities: Array<{ CapabilityId: string; Dependencies?: string[] }> }).capabilities
      .find((c) => c.CapabilityId === capRef);
    const depCaps = capEntry?.Dependencies ?? [];

    // Resolve dependency capability refs to instruction IDs (will be created if needed)
    const dependencyRefs: string[] = [];

    const instruction = enqueueInstruction(
      capRef,
      dataRefs,
      signal.tenantRef,
      signal.actorRef,
      dependencyRefs,
      undefined,
      signal.signalId,
      signal.occurredAt,
      receivedAt,
      args,
    );

    // Backward-compatible side channel
    (instruction as Instruction & { _args?: Record<string, unknown> })._args = args;

    instructions.push(instruction);
  }

  return instructions;
}

// ── Signal → ExecutionIntent Generation ──
// Connects authorized upstream Core signals to ExecutionIntent generation
// through existing authority and capability contracts.
// Does NOT infer business actions from event occurrence alone.
// The signal must carry capabilityRef (explicit) or the authority must resolve it.

export function generateIntentFromSignal(signal: CoreSignal): ExecutionIntent | null {
  // Validate authorization scope
  if (!signal.authorizationScope || signal.authorizationScope.length === 0) {
    return null; // unauthorized
  }

  // Validate tenant and actor
  if (!signal.tenantRef || !signal.actorRef) {
    return null;
  }

  // Capability ref must be explicit (not inferred from signal type)
  if (!signal.capabilityRef) {
    return null; // no explicit capability
  }

  // Validate capability binding exists (unknown capability -> reject)
  const cmdName = getCapabilityBinding(signal.capabilityRef);
  if (!cmdName) {
    return null; // no binding
  }

  // Reject ambiguous destinations (multiple capabilities -> same command)
  if (checkAmbiguousDestination(signal.capabilityRef)) {
    return null;
  }

  // Capability permission: at least one authorization scope required (already validated above)
  // Caller-supplied privileges cannot grant access beyond a non-empty scope;
  // the HTTP boundary is responsible for deriving scope from the authenticated session.

  // Preserve original operand field positions. References are resolved only through explicit contracts.
  const intentArgs: Record<string, unknown> = {};
  const intentDataRefs: DataAddress[] = [];
  for (const [key, value] of Object.entries(signal.payload ?? {})) {
    intentArgs[key] = value;
  }
  const intent: ExecutionIntent = {
    intentId: signal.signalId,
    capabilityRef: signal.capabilityRef,
    dataRefs: intentDataRefs,
    tenantRef: signal.tenantRef,
    actorRef: signal.actorRef,
    authorizationScope: signal.authorizationScope,
    idempotencyKey: signal.signalId,
    args: intentArgs,
    occurrenceTime: preserveOccurrenceTime(signal.occurredAt),
    receivedAt: getTrustedTime(),
  };

  return intent;
}

// ── Execution Intent (explicit authorized binding) ──
// Business actions require explicit authorized execution intent.
// Never infer business actions from event occurrence alone.

import type { ExecutionIntent } from "@/core/shared/types";
export type { ExecutionIntent };

export function submitExecutionIntent(intent: ExecutionIntent): Instruction | null {
  // Validate actor and authorized tenant before enqueue.
  if (!intent.actorRef || !intent.tenantRef) {
    return null;
  }
  // Validate authorization scope
  if (!intent.authorizationScope || intent.authorizationScope.length === 0) {
    return null; // no authorization
  }

  // Validate capability binding exists (unknown capability -> reject)
  const cmdName = getCapabilityBinding(intent.capabilityRef);
  if (!cmdName) {
    return null; // no binding
  }

  // Reject ambiguous destinations
  if (checkAmbiguousDestination(intent.capabilityRef)) {
    return null;
  }

  // Create instruction from explicit intent, preserving inline operands
  const instruction = enqueueInstruction(
    intent.capabilityRef,
    intent.dataRefs,
    intent.tenantRef,
    intent.actorRef,
    intent.dependencyRefs ?? [],
    intent.continuationRef,
    intent.traceRef,
    intent.occurrenceTime,
    intent.receivedAt,
    intent.args ?? {},
  );

  // Backward-compatible side channel
  (instruction as Instruction & { _args?: Record<string, unknown> })._args = intent.args ?? {};
  (instruction as Instruction & { idempotencyKey?: string }).idempotencyKey = intent.idempotencyKey;

  return instruction;
}

export async function submitAndExecuteIntent(intent: ExecutionIntent): Promise<Instruction | null> {
  const instruction = submitExecutionIntent(intent);
  if (!instruction) return null;

  // Persist queued instruction to DB (acknowledged)
  const dbRef = await persistInstructionToDb(instruction);

  // Execute
  await executeInstruction(instruction);

  // Update instruction state in DB (acknowledged)
  if (dbRef) {
    await updateInstructionStateInDb(
      dbRef,
      instruction.tenantRef,
      instruction.state === "completed" ? "succeeded" : instruction.state === "failed" ? "failed" : "processing",
      instruction.state === "completed" ? retrieveResult(instruction.resultRef!, instruction.tenantRef)?.data : null,
      instruction.error,
    );
  }

  // Persist result to DB if completed
  if (instruction.state === "completed" && instruction.resultRef) {
    await persistResultToDb(
      instruction.resultRef,
      instruction.tenantRef,
      instruction.capabilityRef,
      instruction.actorRef,
      true,
      retrieveResult(instruction.resultRef, instruction.tenantRef)?.data,
      undefined,
      (instruction as Instruction & { idempotencyKey?: string }).idempotencyKey,
    );
  }

  return instruction;
}

// ── Dependency Resolution ──

export function resolveDependencies(instructions: Instruction[]): void {
  // Build map: capabilityRef → instructionId
  const capToInstr = new Map<string, string>();
  for (const instr of instructions) {
    capToInstr.set(instr.capabilityRef, instr.instructionId);
  }

  // For each instruction, resolve capability dependencies
  for (const instr of instructions) {
    const capEntry = (capabilityRegistry as { capabilities: Array<{ CapabilityId: string; Dependencies?: string[] }> }).capabilities
      .find((c) => c.CapabilityId === instr.capabilityRef);
    const depCaps = capEntry?.Dependencies ?? [];

    const depInstrIds: string[] = [];
    for (const depCap of depCaps) {
      const depInstrId = capToInstr.get(depCap);
      if (depInstrId) {
        depInstrIds.push(depInstrId);
      }
    }
    instr.dependencyRefs = depInstrIds;
  }
}

// ── Topological Sort (deterministic) ──

export function topologicalSort(instructions: Instruction[]): string[] {
  const idSet = new Set(instructions.map((i) => i.instructionId));
  const inDegree = new Map<string, number>();
  const dependents = new Map<string, string[]>();

  for (const instr of instructions) {
    inDegree.set(instr.instructionId, 0);
    dependents.set(instr.instructionId, []);
  }

  for (const instr of instructions) {
    for (const dep of instr.dependencyRefs) {
      if (idSet.has(dep)) {
        inDegree.set(instr.instructionId, (inDegree.get(instr.instructionId) ?? 0) + 1);
        const deps = dependents.get(dep) ?? [];
        deps.push(instr.instructionId);
        dependents.set(dep, deps);
      }
    }
  }

  // Kahn's algorithm with deterministic tie-breaking (smallest instructionId)
  const ready: string[] = [];
  for (const [id, deg] of inDegree) {
    if (deg === 0) ready.push(id);
  }
  ready.sort();

  const result: string[] = [];
  while (ready.length > 0) {
    const current = ready.shift()!;
    result.push(current);

    const deps = dependents.get(current) ?? [];
    for (const dep of deps) {
      const newDeg = (inDegree.get(dep) ?? 1) - 1;
      inDegree.set(dep, newDeg);
      if (newDeg === 0) {
        ready.push(dep);
        ready.sort();
      }
    }
  }

  // Cycle detection
  if (result.length !== instructions.length) {
    return []; // cycle detected
  }

  return result;
}

// ── Parallel Group Identification ──

export function identifyParallelGroups(instructions: Instruction[]): ExecutionGroup[] {
  const sorted = topologicalSort(instructions);
  if (sorted.length === 0 && instructions.length > 0) {
    return []; // cycle
  }

  // Compute depth for each instruction
  const depthMap = new Map<string, number>();
  const instrMap = new Map(instructions.map((i) => [i.instructionId, i]));

  for (const id of sorted) {
    const instr = instrMap.get(id)!;
    let maxDepDepth = -1;
    for (const dep of instr.dependencyRefs) {
      if (depthMap.has(dep)) {
        maxDepDepth = Math.max(maxDepDepth, depthMap.get(dep)!);
      }
    }
    depthMap.set(id, maxDepDepth + 1);
  }

  // Group by depth
  const groups = new Map<number, string[]>();
  for (const [id, depth] of depthMap) {
    if (!groups.has(depth)) groups.set(depth, []);
    groups.get(depth)!.push(id);
  }

  const result: ExecutionGroup[] = [];
  for (const [depth, ids] of Array.from(groups.entries()).sort((a, b) => a[0] - b[0])) {
    result.push({ depth, instructionIds: ids.sort() });
  }

  return result;
}

// ── Instruction Execution ──

async function executeInstruction(instruction: Instruction): Promise<void> {
  instruction.state = "executing";
  instruction.processingStartedAt = getTrustedTime();
  const processingStart = getMonotonicNow();

  const capRef = instruction.capabilityRef;
  const cmdName = getCapabilityBinding(capRef);

  if (!instruction.tenantRef || !instruction.actorRef) {
    instruction.state = "blocked";
    instruction.error = `Missing authority evidence for capability: ${capRef}`;
    return;
  }

  if (!cmdName) {
    instruction.state = "blocked";
    instruction.error = `No command binding for capability: ${capRef}`;
    return;
  }

  // Reject ambiguous destinations
  if (checkAmbiguousDestination(capRef)) {
    instruction.state = "blocked";
    instruction.error = `Ambiguous destination for capability: ${capRef}`;
    return;
  }

  // Retrieve data from dataRefs (async, DB-aware, tenant-isolated)
  const composedData: Record<string, unknown> = {};
  for (const addr of instruction.dataRefs) {
    const stored = await retrieveResultAsync(addr.addressId, instruction.tenantRef);
    if (!stored || stored.status !== "succeeded") {
      instruction.state = "failed";
      instruction.error = `Data not found, unauthorized, or not completed: ${addr.addressId}`;
      return;
    }
    composedData[addr.addressId] = stored.data;
  }

  // Handle continuation ref (async, DB-aware)
  if (instruction.continuationRef) {
    const stored = await retrieveResultAsync(instruction.continuationRef, instruction.tenantRef);
    if (!stored || stored.status !== "succeeded") {
      instruction.state = "failed";
      instruction.error = `Continuation not found, unauthorized, or not completed: ${instruction.continuationRef}`;
      return;
    }
    composedData._continuation = stored.data;
  }

  // Inline operands preserved on the instruction (with side-channel fallback)
  const args = instruction.args ?? (instruction as Instruction & { _args?: Record<string, unknown> })._args ?? {};

  // Merge args and composed data (composed data takes precedence for refs)
  const finalArgs = { ...args, ...composedData };

  const traceId = instruction.traceRef ?? uuid();

  try {
    const result = await executeCommand({
      version: 1,
      command: cmdName,
      args: finalArgs,
      traceId,
      tenantRef: instruction.tenantRef,
      actorRef: instruction.actorRef,
    });

    if (result.success) {
      instruction.state = "completed";
      instruction.resultRef = result.resultRef;
    } else {
      instruction.state = "failed";
      instruction.error = result.error;
    }
    instruction.processingCompletedAt = getTrustedTime();
    instruction.processingDurationMs = getMonotonicNow() - processingStart;
  } catch (e) {
    instruction.state = "failed";
    instruction.error = (e as Error).message;
    instruction.processingCompletedAt = getTrustedTime();
    instruction.processingDurationMs = getMonotonicNow() - processingStart;
  }
}

// ── Scheduling with parallel execution ──

export async function scheduleInstructions(instructions: Instruction[], maxIterations: number = 100): Promise<ScheduleResult> {
  const executed: string[] = [];
  const failed: string[] = [];
  const blocked: string[] = [];
  let terminated = false;
  let lastContinuationGenerated = false;
  let iteration = 0;

  // Resolve dependencies first
  resolveDependencies(instructions);

  while (iteration < maxIterations) {
    iteration++;

    // Promote pending → ready
    for (const instr of instructions) {
      if (instr.state === "pending") {
        const allDepsCompleted = instr.dependencyRefs.every((dep) => {
          const depInstr = instructionQueue.get(dep);
          return depInstr?.state === "completed";
        });
        if (allDepsCompleted) {
          instr.state = "ready";
        }
      }
    }

    // Check for blocked instructions
    for (const instr of instructions) {
      if (instr.state === "pending") {
        const hasUnresolvable = instr.dependencyRefs.some((dep) => {
          const depInstr = instructionQueue.get(dep);
          return !depInstr || depInstr.state === "blocked" || depInstr.state === "failed";
        });
        if (hasUnresolvable) {
          instr.state = "blocked";
          blocked.push(instr.instructionId);
        }
      }
    }

    // Identify ready group
    const readyGroup = instructions.filter((i) => i.state === "ready");

    if (readyGroup.length === 0) {
      // Check termination
      const pendingCount = instructions.filter((i) => i.state === "pending").length;
      const executingCount = instructions.filter((i) => i.state === "executing").length;
      if (pendingCount === 0 && executingCount === 0) {
        terminated = true;
        break;
      }
      // Wait for async (none in sync model) → break
      break;
    }

    // Execute ready group in parallel
    for (const instr of readyGroup) {
      instr.state = "executing";
    }

    await Promise.all(readyGroup.map((instr) => executeInstruction(instr)));

    for (const instr of readyGroup) {
      if (instr.state === "completed") {
        executed.push(instr.instructionId);
      } else if (instr.state === "failed") {
        failed.push(instr.instructionId);
      } else if (instr.state === "blocked") {
        blocked.push(instr.instructionId);
      }
    }

    // Check termination after this round
    const remainingReady = instructions.filter((i) => i.state === "ready").length;
    const remainingPending = instructions.filter((i) => i.state === "pending").length;
    const remainingExecuting = instructions.filter((i) => i.state === "executing").length;

    if (remainingReady === 0 && remainingPending === 0 && remainingExecuting === 0) {
      terminated = true;
      break;
    }
  }

  if (iteration >= maxIterations) {
    // Timeout: block remaining
    for (const instr of instructions) {
      if (instr.state === "pending" || instr.state === "ready" || instr.state === "executing") {
        instr.state = "blocked";
        blocked.push(instr.instructionId);
      }
    }
    terminated = true;
  }

  return { executed, failed, blocked, terminated };
}

// ── Ambiguous Destination Rejection ──

export function checkAmbiguousDestination(capabilityRef: string): boolean {
  // Multiple capabilities may legitimately share one command (shared handlers).
  // Conflicting bindings are rejected at registration time, so no binding is ambiguous.
  return false;
}

// ── Generic Event Subscriber (Recording Only) ──
// Records events only. Does NOT auto-generate or execute instructions.
// Business actions require explicit authorized execution intent.
registerSubscriber(async (event: RuntimeEvent) => {
  // Event recorded. No auto-execution.
});

// ── Recent Events ──

export function getRecentEvents(count = 20): RuntimeEvent[] {
  return eventLog.slice(-count);
}

export function getEventsByTrace(traceId: string): RuntimeEvent[] {
  return eventLog.filter((e) => e.traceId === traceId);
}

// ── Standard Result ──

export function createResult(success: boolean, command: string, traceId: string, data?: unknown, error?: string): RuntimeResult {
  return {
    success,
    command,
    traceId,
    timestamp: getTrustedTime(),
    source: "runtime",
    data,
    error,
    events: getEventsByTrace(traceId),
  };
}

// ── UUID ──

function uuid(): string {
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
  });
}
