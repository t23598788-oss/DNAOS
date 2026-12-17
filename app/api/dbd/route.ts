/**
 * GET /api/dbd
 * DBD Control Center — aggregates ALL registries + Runtime in one shot.
 * No mock data. No AI. Pure Registry + Runtime read.
 *
 * Component identity & relationships are DERIVED at read time from the
 * existing registries (module-registry, architecture-book, database registry,
 * command-registry, capability-registry) + real source files. No second
 * registry is created and no runtime behavior is changed.
 */

import { NextResponse } from "next/server";
import { requireAuth } from "@/core/auth/requireAuth";
import { ADMIN_TIER } from "@/core/auth/session";
import { readFileSync, existsSync, readdirSync } from "fs";
import { join, relative } from "path";
import { execSync } from "child_process";
import { getRecentTraces } from "@/core/runtime/trace";
import { getRecentEvents } from "@/core/runtime/engine";

const ROOT = process.cwd();

function readJSON(rel: string): any {
  const p = join(ROOT, rel);
  if (!existsSync(p)) return null;
  try { return JSON.parse(readFileSync(p, "utf-8")); } catch { return null; }
}

function readText(rel: string): string {
  const p = join(ROOT, rel);
  if (!existsSync(p)) return "";
  try { return readFileSync(p, "utf-8"); } catch { return ""; }
}

// ── Component identity vocabulary (existing icon/label vocabulary) ─────────

type ComponentKey = "cloudflare" | "supabase" | "api" | "engine" | "ui" | "gateway" | "registry" | "workflow";
type ComponentStatus = "VERIFIED" | "UNVERIFIED" | "BLOCKED";

const COMPONENT_TYPES: Record<ComponentKey, { icon: string; label: string }> = {
  cloudflare: { icon: "☁️", label: "Cloudflare" },
  supabase: { icon: "🗄️", label: "Supabase" },
  api: { icon: "🔌", label: "API / Connector" },
  engine: { icon: "⚙️", label: "Processing Engine" },
  ui: { icon: "▣", label: "UI / Form" },
  gateway: { icon: "◇", label: "Gateway" },
  registry: { icon: "▤", label: "Registry" },
  workflow: { icon: "⇄", label: "Workflow" },
};

interface ComponentIdentity {
  type: ComponentKey;
  icon: string;
  label: string;
  service: string;
  status: ComponentStatus;
  evidence: string;
  version: string;
  missingEvidence?: string[];
}

interface ComponentLinks {
  receivesFrom: string[];
  receivesFromCount: number;
  sendsTo: string[];
  sendsToCount: number;
  gateways: string[];
  gatewaysCount: number;
  apis: string[];
  apisCount: number;
  tables: string[];
  capabilities: string[];
  unknown: string[];
  owner?: string | null;
  usedBy?: string[];
  relations?: unknown[];
  commands?: string[];
  domain?: string;
}

interface ModuleTypeRule {
  key: ComponentKey;
  explicit: boolean;
  rule: string;
}

interface DbdContext {
  book: any | null;
  moduleRegistry: any;
  capabilityRegistry: any;
  commandRegistry: any;
  databaseIndex: any;
  nodeByPath: Map<string, any>;
  regModules: Record<string, any>;
  moduleTypes: Map<string, ModuleTypeRule>;
  capsByOwner: Map<string, any[]>;
  gitHash: string | null;
}

function classifyModule(name: string, layer?: string): ModuleTypeRule {
  const path = String(name ?? "").replace(/\\/g, "/");
  const l = String(layer ?? "unknown");
  const explicit = (key: ComponentKey, rule: string): ModuleTypeRule => ({ key, explicit: true, rule });

  if (
    path.startsWith("workers/") ||
    l === "workers" ||
    path === "cloudflare.config.ts" ||
    path === "vite.config.ts" ||
    path.includes("wrangler") ||
    path === "engines/domains/cloudflare.ts" ||
    /(^|\/)cloudflare(\.config)?\.(ts|tsx|js|jsx|json|jsonc)$/.test(path)
  ) {
    return explicit("cloudflare", "Cloudflare config / Worker / domain module path or layer");
  }
  if (
    path.startsWith("gateway/") ||
    path.startsWith("app/api/gateway/") ||
    path.startsWith("core/workspace/gateway/") ||
    l === "gateway" ||
    path === "middleware.ts" ||
    l === "middleware.ts"
  ) {
    return explicit("gateway", "gateway path/layer or request middleware");
  }
  if (path.startsWith("registry/") || l === "registry" || l === "config") {
    return explicit("registry", "registry path/layer");
  }
  if (path.startsWith("supabase/") || path.startsWith("services/supabase/") || l === "supabase") {
    return explicit("supabase", "Supabase function/service path or layer");
  }
  if (
    path.startsWith("app/plugins/") ||
    path.startsWith("plugins/") ||
    path.startsWith("dna-os-mcp-server/") ||
    path.startsWith("dna-os-contractor/") ||
    l === "plugins" ||
    l === "mcp" ||
    l === "dna-os-mcp-server" ||
    l === "dna-os-contractor"
  ) {
    return explicit("api", "connector/plugin/MCP path or layer");
  }
  if (path.startsWith("app/api/")) {
    return explicit("api", "Next.js API route/helper path");
  }
  if (
    l === "presentation" ||
    l === "components" ||
    l === "ui" ||
    l === "browser" ||
    path.endsWith(".html") ||
    (l === "app" && /\.(tsx|jsx)$/.test(path))
  ) {
    return explicit("ui", "UI presentation/component/page path or layer");
  }
  if (
    ["engines", "cognitive", "core", "services", "scripts", "local-runtime", "e2e", "tests", "sim", "engine.ts", "playwright.config.ts"].includes(l)
  ) {
    return explicit("engine", "processing/runtime/engine path or layer");
  }
  if (l === "app") {
    return explicit("engine", "app non-UI module");
  }
  if (path.endsWith(".tsx") || path.endsWith(".jsx")) {
    return { key: "ui", explicit: false, rule: "fallback by extension (.tsx/.jsx)" };
  }
  if (path.endsWith(".json")) {
    return { key: "registry", explicit: false, rule: "fallback by extension (.json)" };
  }
  return { key: "engine", explicit: false, rule: `fallback for unmapped layer "${l}"` };
}

const stripModuleId = (id: unknown): string => String(id ?? "").replace(/^module:/, "");

function identityFor(
  key: ComponentKey,
  service: string,
  status: ComponentStatus,
  evidence: string,
  version: string,
  missingEvidence: string[] = [],
): ComponentIdentity {
  const meta = COMPONENT_TYPES[key];
  return {
    type: key,
    icon: meta.icon,
    label: meta.label,
    service,
    status,
    evidence,
    version,
    ...(missingEvidence.length > 0 ? { missingEvidence } : {}),
  };
}

function buildDbdContext(gitHash: string | null): DbdContext {
  const book = readJSON("registry/architecture-book.json");
  const moduleRegistry = readJSON("registry/module-registry.json") ?? {};
  const capabilityRegistry = readJSON("registry/capability-registry.json") ?? {};
  const commandRegistry = readJSON("registry/command-registry.json") ?? {};
  const databaseIndex = readJSON("registry/database/database.registry.json") ?? {};
  const regModules: Record<string, any> = moduleRegistry.modules ?? {};
  const nodeByPath = new Map<string, any>();
  for (const n of book?.nodes ?? []) {
    if (n?.type === "Module" && typeof n.name_en === "string") nodeByPath.set(n.name_en, n);
  }
  const moduleTypes = new Map<string, ModuleTypeRule>();
  for (const node of nodeByPath.values()) {
    moduleTypes.set(node.name_en, classifyModule(node.name_en, node.layer ?? regModules[node.name_en]?.layer));
  }
  for (const [name, entry] of Object.entries(regModules)) {
    if (!moduleTypes.has(name)) moduleTypes.set(name, classifyModule(name, entry?.layer));
  }
  const capsByOwner = new Map<string, any[]>();
  for (const cap of capabilityRegistry.capabilities ?? []) {
    const owner = cap?.OwnerModule;
    if (!owner) continue;
    const list = capsByOwner.get(owner) ?? [];
    list.push(cap);
    capsByOwner.set(owner, list);
  }
  return {
    book,
    moduleRegistry,
    capabilityRegistry,
    commandRegistry,
    databaseIndex,
    nodeByPath,
    regModules,
    moduleTypes,
    capsByOwner,
    gitHash,
  };
}

function buildNodeLinks(node: any, ctx: DbdContext): ComponentLinks {
  const deps = (node?.internal_dependencies ?? []).map(stripModuleId);
  const dependents = (node?.dependents ?? []).map(stripModuleId);
  const neighborType = (p: string): ComponentKey | undefined => ctx.moduleTypes.get(p)?.key;
  const gateways = [...new Set([...deps, ...dependents].filter((p) => neighborType(p) === "gateway"))];
  const apis = [...new Set([...deps, ...dependents].filter((p) => p.startsWith("app/api/") && neighborType(p) !== "gateway"))];
  const tables: string[] = Array.isArray(node?.data_tables)
    ? node.data_tables.filter((t: unknown): t is string => typeof t === "string")
    : [];
  const capabilities: string[] = Array.isArray(node?.business_capabilities)
    ? node.business_capabilities.filter((c: unknown): c is string => typeof c === "string")
    : [];
  const unknown: string[] = [];
  if (!node) {
    unknown.push("architecture-book node");
  } else {
    if (!Array.isArray(node.data_tables)) unknown.push("data_tables=UNKNOWN");
    if (deps.length === 0 && dependents.length === 0) unknown.push("no dependency edges in registry");
    if (!Array.isArray(node.business_capabilities)) unknown.push("business_capabilities=UNKNOWN");
  }
  return {
    receivesFrom: deps.slice(0, 6),
    receivesFromCount: deps.length,
    sendsTo: dependents.slice(0, 6),
    sendsToCount: dependents.length,
    gateways: gateways.slice(0, 6),
    gatewaysCount: gateways.length,
    apis: apis.slice(0, 6),
    apisCount: apis.length,
    tables,
    capabilities,
    unknown,
  };
}

function enrichModule(name: string, node: any, regEntry: any, ctx: DbdContext): { identity: ComponentIdentity; links: ComponentLinks } {
  const layer = node?.layer ?? regEntry?.layer ?? "unknown";
  const cls = ctx.moduleTypes.get(name) ?? classifyModule(name, layer);
  const missingEvidence: string[] = [];
  let status: ComponentStatus = "VERIFIED";

  if (node?.status === "BROKEN") {
    status = "BLOCKED";
    missingEvidence.push("architecture-book status=BROKEN");
  } else {
    if (!cls.explicit) {
      status = "UNVERIFIED";
      missingEvidence.push(`type inferred (${cls.rule})`);
    }
    if (!node) {
      status = "UNVERIFIED";
      missingEvidence.push("not present in registry/architecture-book.json");
    }
    if (!regEntry) {
      status = "UNVERIFIED";
      missingEvidence.push("not present in registry/module-registry.json");
    }
  }

  const version = `module-registry v${ctx.moduleRegistry.version ?? 1} · arch-book ${ctx.book?.generated_at ?? "UNKNOWN"} · HEAD ${ctx.gitHash ?? "UNKNOWN"}`;
  const evidence = `registry/module-registry.json#modules["${name}"]${node ? ` + registry/architecture-book.json#module:${name}` : ""}`;
  return {
    identity: identityFor(cls.key, String(layer), status, evidence, version, missingEvidence),
    links: buildNodeLinks(node, ctx),
  };
}

// ── Runtime / Build ────────────────────────────────────────────────────────
function getRuntimeStatus(ctx: DbdContext) {
  const book = ctx.book;
  if (!book) return { status: "not_built", health_pct: 0, summary: null, generated_at: null };
  const s = book.summary ?? {};
  const health = s.total > 0 ? Math.round((s.ok / s.total) * 100) : 0;
  return {
    status: (s.broken ?? 0) === 0 ? "clean" : "has_issues",
    health_pct: health,
    summary: s,
    generated_at: book.generated_at ?? null,
  };
}

// ── AI / Capabilities ──────────────────────────────────────────────────────
function getAIRegistry() {
  const ex = readJSON("registry/existence.json") ?? {};
  const caps = ex.capabilities ?? {};
  const goals = Object.entries(ex.goals ?? {}).map(([key, v]: [string, any]) => ({
    key,
    label: v.label,
    workflows: v.workflows ?? [],
    metrics: v.metrics ?? [],
  }));
  return {
    capabilities: Object.entries(caps).map(([name, v]: [string, any]) => ({
      name,
      status: v.status ?? "unknown",
      interfaces: v.interfaces ?? [],
      used_by: v.used_by ?? [],
      gap: v.gap ?? null,
    })),
    environment: {
      current: ex.environment?.current ?? "unknown",
      supported: ex.environment?.supported ?? [],
      planned: ex.environment?.planned ?? [],
    },
    goals,
  };
}

// ── API Registry ───────────────────────────────────────────────────────────
const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD"] as const;

function scanAPIs(ctx: DbdContext) {
  const apiRoot = join(ROOT, "app/api");
  const routes: {
    method: string;
    path: string;
    source: string;
    identity: ComponentIdentity;
    links: ComponentLinks;
  }[] = [];
  function walk(dir: string) {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const abs = join(dir, entry.name);
      if (entry.isDirectory()) { walk(abs); continue; }
      if (entry.name !== "route.ts") continue;
      const content = readFileSync(abs, "utf-8");
      const rel = relative(join(ROOT, "app"), abs);
      const path = "/" + rel.replace(/\/route\.ts$/, "").replace(/\\/g, "/");
      const source = `app${path}/route.ts`;
      const node = ctx.nodeByPath.get(source);
      const regEntry = ctx.regModules[source];
      const isGateway = path.startsWith("/api/gateway/");
      const key: ComponentKey = isGateway ? "gateway" : "api";
      const missingEvidence: string[] = [];
      let status: ComponentStatus = "VERIFIED";
      if (node?.status === "BROKEN") {
        status = "BLOCKED";
        missingEvidence.push("architecture-book status=BROKEN");
      } else {
        if (!node) {
          status = "UNVERIFIED";
          missingEvidence.push("not present in registry/architecture-book.json (registry sync required)");
        }
        if (!regEntry) {
          status = "UNVERIFIED";
          missingEvidence.push("not present in registry/module-registry.json (registry sync required)");
        }
      }
      const version = `source scan + HEAD ${ctx.gitHash ?? "UNKNOWN"}${node ? ` · arch-book ${ctx.book?.generated_at ?? "UNKNOWN"}` : ""}`;
      const evidence = `${source} (scanned route file)${node ? ` + registry/architecture-book.json#module:${source}` : " + NOT REGISTERED in module-registry/architecture-book"}`;
      const identity = identityFor(key, isGateway ? "api/gateway" : "api", status, evidence, version, missingEvidence);
      const links = buildNodeLinks(node, ctx);
      for (const m of HTTP_METHODS) {
        if (new RegExp(`export\\s+(async\\s+)?function\\s+${m}\\b`).test(content)) {
          routes.push({ method: m, path, source, identity, links });
        }
      }
    }
  }
  walk(apiRoot);
  return routes.sort((a, b) => a.path.localeCompare(b.path));
}

// ── Module Registry ────────────────────────────────────────────────────────
function getModuleRegistry(ctx: DbdContext) {
  const book = ctx.book;
  const regModules = ctx.regModules;

  if (!book) {
    const layers: Record<string, any[]> = {};
    for (const [path, m] of Object.entries(regModules) as [string, any][]) {
      const layer = m.layer ?? "unknown";
      if (!layers[layer]) layers[layer] = [];
      const { identity, links } = enrichModule(path, null, m, ctx);
      layers[layer].push({ id: `module:${path}`, name_en: path, purpose_th: m.purpose_th ?? m.purpose ?? "", status: "OK", exports: m.exports ?? [], identity, links });
    }
    return { total: Object.keys(regModules).length, layers, nodes: [] };
  }

  const moduleNodes = (book.nodes ?? []).filter((n: any) => n.type === "Module");
  const layers: Record<string, any[]> = {};
  for (const n of moduleNodes) {
    const l = n.layer ?? "unknown";
    if (!layers[l]) layers[l] = [];
    const regEntry = regModules[n.name_en];
    const { identity, links } = enrichModule(n.name_en, n, regEntry, ctx);
    layers[l].push({
      ...n,
      purpose_th: n.purpose_th || regEntry?.purpose_th || regEntry?.purpose || "",
      identity,
      links,
    });
  }
  return { total: book.summary?.total ?? 0, layers, nodes: moduleNodes.slice(0, 80) };
}

// ── Workflow / Command Registry ────────────────────────────────────────────
function getWorkflowRegistry(ctx: DbdContext) {
  const cmd = ctx.commandRegistry ?? {};
  const commandVersion = `command-registry v${cmd.version ?? 1} · HEAD ${ctx.gitHash ?? "UNKNOWN"}`;
  const commands = Object.entries(cmd.commands ?? {}).map(([name, v]: [string, any]) => {
    const owner = typeof v.owner === "string" ? v.owner : "";
    const ownerNode = owner ? ctx.nodeByPath.get(owner) : null;
    const ownerReg = owner ? ctx.regModules[owner] : null;
    const missingEvidence: string[] = [];
    let status: ComponentStatus = "VERIFIED";
    if (!owner) {
      status = "UNVERIFIED";
      missingEvidence.push("owner module is not declared in command-registry.json");
    } else if (!ownerReg) {
      status = "UNVERIFIED";
      missingEvidence.push("owner module not present in registry/module-registry.json");
    } else if (!ownerNode) {
      status = "UNVERIFIED";
      missingEvidence.push("owner module not present in registry/architecture-book.json");
    } else if (ownerNode.status === "BROKEN") {
      status = "BLOCKED";
      missingEvidence.push("owner module status=BROKEN");
    }
    if (v.available === false) {
      status = "UNVERIFIED";
      missingEvidence.push("command-registry available=false");
    }
    const links = buildNodeLinks(ownerNode, ctx);
    links.owner = owner || null;
    links.capabilities = [...new Set((ctx.capsByOwner.get(owner) ?? []).map((c) => c.CapabilityId).filter(Boolean))].slice(0, 8);
    const identity = identityFor(
      "workflow",
      v.layer ?? v.owner ?? "workflow",
      status,
      `registry/command-registry.json#commands.${name}${owner ? ` + owner module ${owner}` : ""}`,
      commandVersion,
      missingEvidence,
    );
    return {
      name,
      description: v.description ?? v.th ?? "",
      layer: v.layer ?? v.owner ?? "",
      input:  v.input  != null ? JSON.stringify(v.input).slice(0, 80) : null,
      output: v.output != null ? String(v.output).slice(0, 60) : null,
      capabilities_needed: v.capabilities_needed ?? [],
      available: v.available !== false,
      identity,
      links,
    };
  });

  // Group by layer
  const byLayer: Record<string, typeof commands> = {};
  for (const c of commands) {
    const l = c.layer || "unknown";
    if (!byLayer[l]) byLayer[l] = [];
    byLayer[l].push(c);
  }

  const ex = readJSON("registry/existence.json") ?? {};
  const gaps = (ex.evolution_suggestions ?? []).slice(0, 8).map((s: any) => ({
    action: s.action,
    effort: s.effort ?? "",
    impact: typeof (s.impact_th ?? s.impact) === "string" ? (s.impact_th ?? s.impact) : JSON.stringify(s.impact_th ?? s.impact ?? {}),
  }));

  return { commands_total: commands.length, by_layer: byLayer, gaps };
}

// ── Database Registry ──────────────────────────────────────────────────────
function getDatabaseRegistry(ctx: DbdContext) {
  const dbDir = join(ROOT, "registry/database");
  if (!existsSync(dbDir)) return { domains: [], total_tables: 0, provider: "UNKNOWN" };

  const domains: any[] = [];
  let totalTables = 0;
  const index = ctx.databaseIndex ?? {};
  const provider = String(index.provider ?? "UNKNOWN");
  const databaseVersion = `database.registry.json v${index.version ?? "UNKNOWN"} · HEAD ${ctx.gitHash ?? "UNKNOWN"}`;
  const providerVerified = provider.toLowerCase() === "supabase";
  const missingEvidence = providerVerified ? [] : [`database provider is "${provider}", not the expected supabase`];

  for (const fname of readdirSync(dbDir).sort()) {
    if (!fname.endsWith(".json")) continue;
    if (fname === "database.registry.json") continue; // index file
    const raw = readJSON(`registry/database/${fname}`);
    if (!raw) continue;

    // Handle both formats: {domain, tables:[]} and {name, used_by}
    const domainName = raw.domain ?? raw.name ?? fname.replace(".registry.json", "");
    const tables: any[] = [];

    if (Array.isArray(raw.tables)) {
      for (const t of raw.tables) {
        tables.push({
          name: t.table ?? t.name ?? t,
          description: t.description ?? "",
          columns: t.columns ?? [],
          softDelete: t.softDelete ?? false,
        });
      }
    } else if (raw.tables && typeof raw.tables === "object") {
      for (const [tname, tval] of Object.entries(raw.tables) as [string, any][]) {
        tables.push({
          name: tname,
          description: tval.description ?? tval.purpose ?? "",
          columns: tval.columns ?? Object.keys(tval.schema ?? {}),
          softDelete: tval.softDelete ?? false,
        });
      }
    }

    totalTables += tables.length;

    const rawCmds = raw.commands ?? [];
    const commands = Array.isArray(rawCmds)
      ? rawCmds.slice(0, 10)
      : Object.keys(rawCmds).slice(0, 10);

    const usedBy = Array.isArray(raw.used_by) ? raw.used_by : (Array.isArray(raw.used_by_th) ? raw.used_by_th : []);
    const relations = Array.isArray(raw.relations) ? raw.relations.slice(0, 5) : [];
    const status: ComponentStatus = providerVerified ? "VERIFIED" : "UNVERIFIED";
    const domainEvidence = `registry/database/${fname} + registry/database/database.registry.json#provider=${provider}`;
    const domainIdentity = identityFor("supabase", `database/${domainName}`, status, domainEvidence, databaseVersion, missingEvidence);

    for (const t of tables) {
      t.identity = identityFor(
        "supabase",
        `database/${domainName}`,
        status,
        `${domainEvidence} + tables.${t.name}`,
        databaseVersion,
        missingEvidence,
      );
      t.links = { domain: domainName };
    }

    domains.push({
      name: domainName,
      name_th: raw.name_th ?? null,
      purpose_th: raw.purpose_th ?? raw.description_th ?? null,
      tables,
      commands,
      used_by: usedBy,
      relations,
      identity: domainIdentity,
      links: {
        domain: domainName,
        usedBy,
        relations,
        commands,
        tables: tables.map((t) => t.name),
      },
    });
  }

  return { domains, total_tables: totalTables, provider };
}

// ── Governance Decisions ──────────────────────────────────────────────────
function getGovernanceDecisions() {
  const dec = readJSON("registry/decision-coverage.json") ?? {};
  const domains = Object.entries(dec.decisions ?? {}).map(([key, v]: [string, any]) => ({
    key,
    label:        v.label ?? key,
    total:        v.total_decision_points ?? 0,
    codified:     v.codified ?? 0,
    coverage_pct: v.coverage_pct ?? 0,
    rules: (v.rules ?? []).map((r: any) => ({
      decision:    r.decision,
      codified_in: r.codified_in ?? null,
      source:      r.source ?? null,
    })),
  }));

  const overall_pct = domains.length > 0
    ? Math.round(domains.reduce((s, d) => s + d.coverage_pct, 0) / domains.length)
    : 0;

  return { policy: dec.policy ?? "", domains, overall_pct };
}

// ── Events ────────────────────────────────────────────────────────────────
function getEventLog() {
  const ev = readJSON("registry/events.json") ?? {};
  const rawEvents = ev.events ?? {};

  // events can be an array of strings or an object of {name: {source, data}}
  const registered: { name: string; source: string; data: string[] }[] = Array.isArray(rawEvents)
    ? rawEvents.map((name: string) => ({ name, source: "", data: [] }))
    : Object.entries(rawEvents).map(([name, v]: [string, any]) => ({
        name,
        source: v?.source ?? "",
        data: v?.data ?? [],
      }));

  // recent events from trace steps
  const traces = getRecentTraces(20);
  const recentEvents: { event: string; layer: string; trace_id: string; timestamp: string }[] = [];
  for (const t of traces) {
    for (const step of (t.steps ?? [])) {
      recentEvents.push({
        event: step.action,
        layer: step.layer,
        trace_id: t.trace_id,
        timestamp: step.timestamp,
      });
    }
  }

  return { registered, recent: recentEvents.slice(0, 40) };
}

// ── Deploy / Git ──────────────────────────────────────────────────────────
function getDeployInfo() {
  try {
    const run = (cmd: string) => execSync(cmd, { cwd: ROOT, stdio: "pipe" }).toString().trim();
    return {
      hash:    run("git rev-parse --short HEAD"),
      branch:  run("git rev-parse --abbrev-ref HEAD"),
      message: run("git log -1 --format=%s"),
      author:  run("git log -1 --format=%an"),
      date:    run("git log -1 --format=%ci"),
    };
  } catch { return null; }
}

// ── Architecture Graph Summary ─────────────────────────────────────────────
function getArchSummary(ctx: DbdContext) {
  const book = ctx.book;
  if (!book) return { nodes: [], edges: [], summary: null };
  return {
    nodes: (book.nodes ?? []).slice(0, 100),
    edges: (book.edges ?? []).slice(0, 150),
    summary: book.summary,
    generated_at: book.generated_at,
  };
}

// ── Evidence-backed workflow paths ─────────────────────────────────────────

interface PathStep {
  type: ComponentKey;
  icon: string;
  label: string;
  module: string;
  status: ComponentStatus;
  evidence: string;
}

interface EvidencePath {
  id: string;
  title: string;
  status: ComponentStatus;
  steps: PathStep[];
  missingStages: string[];
  blockers: string[];
  scope: string | null;
  evidence: string;
}

function pathStep(
  type: ComponentKey,
  module: string,
  ok: boolean,
  evidence: string,
): PathStep {
  const meta = COMPONENT_TYPES[type];
  return {
    type,
    icon: meta.icon,
    label: meta.label,
    module,
    status: ok ? "VERIFIED" : "UNVERIFIED",
    evidence,
  };
}

function fileHas(rel: string, needle: string): boolean {
  const text = readText(rel);
  return text.length > 0 && text.includes(needle);
}

function fileExists(rel: string): boolean {
  return existsSync(join(ROOT, rel));
}

function nodeDeps(ctx: DbdContext, module: string): string[] {
  const node = ctx.nodeByPath.get(module);
  return (node?.internal_dependencies ?? []).map(stripModuleId);
}

function buildEvidencePaths(ctx: DbdContext): EvidencePath[] {
  const paths: EvidencePath[] = [];

  // Path 1 — real confirmed document/payment write path:
  // UI (WorkspaceFrame fetch /api/chat/confirm) → API → Gateway → Processing → Supabase
  {
    const ui = "app/workspace/WorkspaceFrame.tsx";
    const api = "app/api/chat/confirm/route.ts";
    const gw = "gateway/actions.ts";
    const proc = "engines/canonical/document-write.ts";
    const uiOk = fileExists(ui) && fileHas(ui, "/api/chat/confirm") && ctx.nodeByPath.has(ui);
    const apiOk =
      fileExists(api) &&
      ctx.nodeByPath.has(api) &&
      nodeDeps(ctx, api).includes(gw) &&
      fileHas(api, "dispatchAction") &&
      fileHas(api, "requireAuth(ADMIN_TIER)");
    const gwOk =
      fileExists(gw) &&
      ctx.nodeByPath.has(gw) &&
      nodeDeps(ctx, gw).includes(proc) &&
      fileHas(gw, "export async function dispatchAction");
    const procOk = fileExists(proc) && ctx.nodeByPath.has(proc) && fileHas(gw, "@/engines/canonical/document-write");
    const gwNode = ctx.nodeByPath.get(gw);
    const tables: string[] = Array.isArray(gwNode?.data_tables) ? gwNode.data_tables : [];
    const dbOk = tables.includes("invoices") && tables.includes("standalone_documents");
    const ownerScoped = fileHas(api, "ownerAccountId: auth.id") && fileHas(api, "dispatchAction");
    const shownTables = tables.slice(0, 6);
    const more = tables.length > shownTables.length ? ` (+${tables.length - shownTables.length})` : "";
    const steps: PathStep[] = [
      pathStep("ui", `${ui} → fetch("/api/chat/confirm")`, uiOk, "source scan: fetch(\"/api/chat/confirm\") + module registered in architecture-book"),
      pathStep("api", api, apiOk, `source scan: requireAuth(ADMIN_TIER) + dispatchAction + graph edge ${api} → ${gw}`),
      pathStep("gateway", `${gw} · dispatchAction()`, gwOk, `source scan: export dispatchAction + graph edge ${gw} → ${proc}`),
      pathStep("engine", proc, procOk, `source scan: gateway imports @/engines/canonical/document-write + module registered in architecture-book`),
      pathStep("supabase", `supabase tables: ${shownTables.join(", ") || "UNKNOWN"}${more}`, dbOk, `architecture-book.json gateway/actions.ts data_tables (${tables.length} tables) + gateway source .from() writes`),
    ];
    const ok = steps.every((s) => s.status === "VERIFIED");
    paths.push({
      id: "chat-confirm-document-write",
      title: "UI/Form → API/Connector → Gateway → Processing Engine → Supabase",
      status: ok ? "VERIFIED" : "UNVERIFIED",
      steps,
      missingStages: ok ? [] : steps.filter((s) => s.status !== "VERIFIED").map((s) => `${s.icon} ${s.label}`),
      blockers: [],
      scope: ownerScoped ? "ADMIN_TIER + actor=auth.email + ownerAccountId=auth.id (owner-scoped write)" : null,
      evidence: `source files + registry/architecture-book.json dependency edges + data_tables; HEAD ${ctx.gitHash ?? "UNKNOWN"}`,
    });
  }

  // Path 2 — real account company-registry connect path (shows real gaps honestly)
  {
    const ui = "app/account/settings/BusinessSettingsForm.tsx";
    const api = "app/api/account/company-registry/connect/route.ts";
    const proc = "app/api/account/_lib/companyLegalIdentity.ts";
    const uiOk = fileExists(ui) && fileHas(ui, "/api/account/company-registry/connect");
    const apiSourceOk =
      fileExists(api) &&
      fileHas(api, "@/app/api/account/_lib/companyLegalIdentity") &&
      fileHas(api, "requireAuth(ANY_AUTHENTICATED)") &&
      fileHas(api, "owner_user_id");
    const apiRegistered = ctx.nodeByPath.has(api) && !!ctx.regModules[api];
    const procSourceOk = fileExists(proc) && fileHas(proc, "requestOfficialRegistryVerification");
    const procRegistered = ctx.nodeByPath.has(proc) && !!ctx.regModules[proc];
    const dbOk = fileHas(api, '.from("companies")') && fileHas(api, '.from("business_profiles")');
    const dbdConfigured = Boolean(process.env.DBD_BDEX_API_BASE_URL && process.env.DBD_BDEX_API_KEY);
    const steps: PathStep[] = [
      pathStep("ui", `${ui} → fetch("/api/account/company-registry/connect")`, uiOk, "source scan: fetch target literal present in UI form"),
      pathStep("api", api, apiSourceOk && apiRegistered, apiRegistered
        ? `source scan: requireAuth(ANY_AUTHENTICATED) + owner_user_id filter; registered in module-registry/architecture-book`
        : "source scan: route exists + auth/owner filter present, BUT route is NOT in module-registry/architecture-book (registry sync required)"),
      pathStep("engine", proc, procSourceOk && procRegistered, procRegistered
        ? "source scan: requestOfficialRegistryVerification/validateRegistryEvidence + registered in module-registry/architecture-book"
        : "source scan: library exists and is imported by route, BUT not in module-registry/architecture-book (registry sync required)"),
      pathStep("supabase", "supabase tables: companies, business_profiles", dbOk, "source scan: route.ts .from(\"companies\") and .from(\"business_profiles\") + owner_user_id scope"),
    ];
    const missingStages = ["◇ Gateway"];
    const blockers: string[] = [];
    if (!dbdConfigured) blockers.push("DBD_BDEX external registry provider not configured/approved — external verification is fail-closed BLOCKED (STOP CONDITION)");
    const ok = steps.every((s) => s.status === "VERIFIED") && missingStages.length === 0 && blockers.length === 0;
    paths.push({
      id: "company-registry-connect",
      title: "UI/Form → API/Connector → Processing Engine → Supabase (no Gateway edge)",
      status: ok ? "VERIFIED" : "UNVERIFIED",
      steps,
      missingStages,
      blockers,
      scope: fileHas(api, ".eq(\"owner_user_id\", auth.id)") || fileHas(api, "owner_user_id") ? "ANY_AUTHENTICATED + company owner filter owner_user_id=auth.id" : null,
      evidence: `source scan of route/form/lib + registry/database/account-settings-mapping.json; HEAD ${ctx.gitHash ?? "UNKNOWN"}`,
    });
  }

  // Path 3 — real external connector ingress path (Processing/Owner tail not evidenced)
  {
    const api = "app/api/connectors/webhook/[slug]/route.ts";
    const gw = "gateway/connectors.ts";
    const apiOk =
      fileExists(api) &&
      ctx.nodeByPath.has(api) &&
      nodeDeps(ctx, api).includes(gw) &&
      fileHas(api, "recordWebhookEvent") &&
      fileHas(api, "evaluateWebhookRequest");
    const gwNode = ctx.nodeByPath.get(gw);
    const gwTables: string[] = Array.isArray(gwNode?.data_tables) ? gwNode.data_tables : [];
    const gwOk =
      fileExists(gw) &&
      !!gwNode &&
      fileHas(gw, "export async function recordWebhookEvent") &&
      fileHas(gw, '.from("connector_webhook' + '_events")') &&
      fileHas(gw, '.from("' + 'connectors")');
    const dbOk = gwTables.includes("connector_webhook_events") && gwTables.includes("connectors");
    const steps: PathStep[] = [
      pathStep("api", `External API → ${api}`, apiOk, "source scan: POST webhook ingress imports recordWebhookEvent + fail-closed evaluateWebhookRequest"),
      pathStep("gateway", `${gw} · recordWebhookEvent()`, gwOk, `source scan: gateway upserts connector_webhook_events + updates connectors; graph edge ${api} → ${gw}`),
      pathStep("supabase", "supabase tables: connector_webhook_events, connectors", dbOk, "architecture-book.json gateway/connectors.ts data_tables + gateway source .from() calls"),
    ];
    const missingStages = ["⚙️ Processing Engine", "เจ้าของข้อมูลที่มีสิทธิ์ (owner-scoped dispatch)"];
    paths.push({
      id: "external-webhook-ingress",
      title: "External API → Connector/API → Gateway → Supabase (no verified Processing/Owner tail)",
      status: "UNVERIFIED",
      steps,
      missingStages,
      blockers: [],
      scope: fileHas(api, "getConnectedConnector") ? "connector resolution requires connected+enabled; signature gate fail-closed" : null,
      evidence: `source scan of webhook route + gateway/connectors.ts + registry/architecture-book.json data_tables; HEAD ${ctx.gitHash ?? "UNKNOWN"}`,
    });
  }

  return paths;
}

// ── Component identity summary ─────────────────────────────────────────────

function countStatuses(items: { identity?: ComponentIdentity }[]) {
  let verified = 0;
  let unverified = 0;
  let blocked = 0;
  for (const item of items) {
    const s = item.identity?.status;
    if (s === "VERIFIED") verified++;
    else if (s === "BLOCKED") blocked++;
    else unverified++;
  }
  return { total: items.length, verified, unverified, blocked };
}

function buildComponentIdentity(ctx: DbdContext, modules: any, apis: any[], workflows: any, database: any) {
  const moduleEntries: any[] = Object.values(modules.layers ?? {}).flat();
  const apiEntries: any[] = apis ?? [];
  const tableEntries: any[] = (database.domains ?? []).flatMap((d: any) => d.tables ?? []);
  const commandEntries: any[] = Object.values(workflows.by_layer ?? {}).flat();

  const byType: Record<string, number> = {};
  const allByType: Record<string, number> = {};
  for (const key of Object.keys(COMPONENT_TYPES)) {
    byType[key] = 0;
    allByType[key] = 0;
  }
  for (const n of moduleEntries) {
    const t = n.identity?.type;
    if (t && t in byType) {
      byType[t]++;
      allByType[t]++;
    }
  }
  for (const item of [...tableEntries, ...commandEntries]) {
    const t = item.identity?.type;
    if (t && t in allByType) allByType[t]++;
  }

  const apiSources = new Set(apiEntries.map((r) => r.source));
  const unregisteredApiSources = new Set(
    apiEntries
      .filter((r) => !ctx.nodeByPath.has(r.source) && !ctx.regModules[r.source])
      .map((r) => r.source),
  );

  const summary = {
    modules: countStatuses(moduleEntries),
    moduleTypes: byType,
    byType: allByType,
    apis: {
      ...countStatuses(apiEntries),
      entries: apiEntries.length,
      uniqueSources: apiSources.size,
      unregisteredSources: unregisteredApiSources.size,
    },
    database: {
      ...countStatuses(tableEntries),
      domains: (database.domains ?? []).length,
      totalTables: tableEntries.length,
      provider: database.provider ?? "UNKNOWN",
    },
    commands: countStatuses(commandEntries),
    labeledTotal: moduleEntries.length + tableEntries.length + commandEntries.length + unregisteredApiSources.size,
    note: "API route entries are a view over route methods; route source files registered in module-registry are not double-counted in labeledTotal. Unregistered API sources are counted separately.",
  };

  return {
    types: COMPONENT_TYPES,
    summary,
    paths: buildEvidencePaths(ctx),
  };
}

// ── Main Handler ──────────────────────────────────────────────────────────
export const dynamic = "force-dynamic";

// Real, live security fix (TASK-001, DNA-000070): was unauthenticated, leaked
// full registry/runtime aggregate data — the biggest single info-disclosure
// surface of the 8 fixed in this pass.
export async function GET() {
  const auth = await requireAuth(ADMIN_TIER);
  if (auth instanceof NextResponse) return auth;

  const deploy = getDeployInfo();
  const ctx = buildDbdContext(deploy?.hash ?? null);

  const runtime    = getRuntimeStatus(ctx);
  const ai         = getAIRegistry();
  const modules    = getModuleRegistry(ctx);
  const workflows  = getWorkflowRegistry(ctx);
  const database   = getDatabaseRegistry(ctx);
  const events     = getEventLog();
  const governance = getGovernanceDecisions();
  const arch       = getArchSummary(ctx);
  const apis       = scanAPIs(ctx);
  const traces     = getRecentTraces(10);
  const runtimeEvents = getRecentEvents(50);
  const component_identity = buildComponentIdentity(ctx, modules, apis, workflows, database);

  return NextResponse.json({
    generated_at: new Date().toISOString(),
    runtime,
    ai,
    apis:      { routes: apis, total: apis.length },
    modules,
    workflows,
    database,
    arch,
    component_identity,
    deploy: {
      git:          deploy,
      environment:  process.env.NODE_ENV ?? "development",
      platform:     process.platform,
      node_version: process.version,
    },
    traces:         { recent: traces, total: traces.length },
    events,
    governance,
    runtime_events: runtimeEvents,
  });
}
