/**
 * DNA OS Cognitive Layer — Module 2: CONTEXT ENGINE
 *
 * จำสถานะปัจจุบัน — กำลังทำอะไร กับใคร ถึงขั้นตอนไหน
 *
 * ข้อมูลเข้า:
 *   - goal_output จาก Goal Engine
 *   - executor_results จาก Executor (feedback loop)
 *
 * ข้อมูลออก:
 *   - context ที่อัปเดตแล้ว
 *
 * กฎ:
 *   - is_continuation = true → เก็บ who เดิม เพิ่ม what ใหม่
 *   - is_continuation = false → ล้าง context สร้างใหม่
 *   - executor ส่ง who_id กลับมา → จำไว้ ไม่ต้องหาอีก
 */

import { getTrustedTimeMs } from "@/core/runtime/time";

// ── Types ──

export interface Context {
  who: string | null;
  who_id: string | null;
  who_source: string | null;
  what: string | null;
  stage: string;
  history: string[];
  workspace_data: Record<string, unknown>;
  updated_at: number;
}

export interface GoalOutput {
  goal: string;
  entities: {
    who?: string;
    what?: string;
    action?: string;
    detail?: string;
  };
  is_continuation: boolean;
  is_general: boolean;
}

export interface ExecutorResult {
  tool: string;
  success: boolean;
  data: any;
  resolved_id?: string;
  resolved_name?: string;
  resolved_source?: string;
}

// ── Empty Context ──

function empty(): Context {
  return {
    who: null,
    who_id: null,
    who_source: null,
    what: null,
    stage: "idle",
    history: [],
    workspace_data: {},
    updated_at: getTrustedTimeMs(),
  };
}

// ── Context Engine ──

// The context is keyed by sessionKey so that the working context is
// separated per account/conversation (each conversation gets its own
// context). When no key is given, a shared default context is used.
const _contexts = new Map<string, Context>();

function contextKey(sessionKey?: string | null): string {
  return sessionKey ?? "";
}

function currentCtx(sessionKey?: string | null): Context {
  const key = contextKey(sessionKey);
  let c = _contexts.get(key);
  if (!c) {
    c = empty();
    _contexts.set(key, c);
  }
  return c;
}

function resetCtx(sessionKey?: string | null): Context {
  const c = empty();
  _contexts.set(contextKey(sessionKey), c);
  return c;
}

export function get(sessionKey?: string | null): Readonly<Context> {
  return { ...currentCtx(sessionKey) };
}

export function clear(sessionKey?: string | null): Context {
  resetCtx(sessionKey);
  return get(sessionKey);
}

export function updateFromGoal(goal: GoalOutput, sessionKey?: string | null): Context {
  if (goal.is_general) {
    return get(sessionKey);
  }

  let c: Context;
  if (!goal.is_continuation) {
    c = resetCtx(sessionKey);
  } else {
    c = currentCtx(sessionKey);
  }

  if (goal.entities.who) {
    c.who = goal.entities.who;
    c.who_id = null;
    c.who_source = null;
  }

  if (goal.entities.what) {
    c.what = goal.entities.what;
  }

  if (goal.entities.action) {
    const entry = `${goal.entities.action}:${c.what ?? ""}`;
    c.history.push(entry);
  }

  c.stage = resolveStage(goal);
  c.updated_at = getTrustedTimeMs();

  return get(sessionKey);
}

export function updateFromExecutor(results: ExecutorResult[], sessionKey?: string | null): Context {
  const c = currentCtx(sessionKey);
  for (const r of results) {
    if (!r.success) continue;

    if (r.resolved_id && !c.who_id) {
      c.who_id = r.resolved_id;
      c.who_source = r.resolved_source ?? r.tool;
      if (r.resolved_name) {
        c.who = r.resolved_name;
      }
    }

    if (r.data && typeof r.data === "object") {
      c.workspace_data[r.tool] = r.data;
    }

    c.history.push(`executed:${r.tool}`);
  }

  c.stage = advanceStage(c.stage, results);
  c.updated_at = getTrustedTimeMs();

  return get(sessionKey);
}

export function hasWho(sessionKey?: string | null): boolean {
  return currentCtx(sessionKey).who !== null;
}

export function hasWhoId(sessionKey?: string | null): boolean {
  return currentCtx(sessionKey).who_id !== null;
}

export function isSameSubject(name: string, sessionKey?: string | null): boolean {
  const c = currentCtx(sessionKey);
  if (!c.who) return false;
  const current = c.who.toLowerCase();
  const incoming = name.toLowerCase().replace(/^คุณ\s*/, "").trim();
  return current.includes(incoming) || incoming.includes(current);
}

export function isStale(sessionKey?: string | null): boolean {
  const c = currentCtx(sessionKey);
  const fiveMinutes = 5 * 60 * 1000;
  return getTrustedTimeMs() - c.updated_at > fiveMinutes;
}

// ── Stage Resolution ──

function resolveStage(goal: GoalOutput): string {
  const action = goal.entities.action;

  if (!action) return "viewing";

  switch (action) {
    case "ดู":
    case "หา":
    case "ค้นหา":
      return "viewing";
    case "สร้าง":
    case "ออก":
      return "creating";
    case "แก้":
    case "เปลี่ยน":
      return "editing";
    case "ลบ":
      return "deleting";
    default:
      return "viewing";
  }
}

function advanceStage(current: string, results: ExecutorResult[]): string {
  const hasIdentity = results.some(r => r.tool === "identity.resolve" && r.success);
  const hasData = results.some(r => r.success && r.tool !== "identity.resolve");

  if (current === "viewing") {
    if (hasIdentity && hasData) return "reviewing";
    if (hasIdentity) return "identified";
  }

  if (current === "creating") {
    const created = results.some(r => r.tool.includes("create") && r.success);
    if (created) return "created";
  }

  if (current === "deleting") {
    const deleted = results.some(r => r.tool.includes("delete") && r.success);
    if (deleted) return "deleted";
  }

  return current;
}
