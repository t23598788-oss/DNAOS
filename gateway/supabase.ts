// TASK-033 (registry/CHANGELOG.json DNA-000067): thin Gateway wrapper so
// core/runtime/engine.ts can access the service-role Supabase client without
// importing services/ directly, which dependency-graph.json does not allow for
// the core layer. gateway is already allowed to import services
// (registry/dependency-graph.json allowed_imports.gateway) and is the
// architecturally sanctioned "one door". Read-only re-export; no new service
// is created here.
export { supabaseAdmin } from "@/services/supabase/queries";
