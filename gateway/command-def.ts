// TASK-033 (registry/CHANGELOG.json DNA-000067): thin Gateway wrapper so
// core/runtime/engine.ts can resolve command definitions and validate input
// without importing engines/ directly, which dependency-graph.json does not
// allow for the core layer. gateway is already allowed to import engines
// (registry/dependency-graph.json allowed_imports.gateway) and is the
// architecturally sanctioned "one door". Read-only re-export; no new service
// or engine is created here.
export { getCommandDef, validateInput } from "@/engines/validation/dispatcher";
