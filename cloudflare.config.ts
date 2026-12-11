// Cloudflare cf config for dnaos-core-runtime (vinext entrypoint, Assets + KV bindings).
import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "dnaos-core-runtime",
    workersDev: false,
    previewUrls: false,
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-07",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      // Worker-first for app routes, but static brand/icon files must be
      // served from Assets. public/brand/** is already copied into the
      // Cloudflare Assets output at build time; without these exclusions
      // the /* worker-first rule sends icon requests to the Worker, which
      // does not serve public/ files and returns 404 (InboxSidebar channel
      // icons). Only the two brand prefixes used by that sidebar are
      // excluded here; every other path keeps the existing worker-first
      // behaviour, and /_next/static stays assets-first as before.
      runWorkerFirst: [
        "/*",
        "!/_next/static/*",
        "!/*/_next/static/*",
        "!/brand/connectors/*",
        "!/brand/dna-os/*",
      ],
    },
    env: {
      ASSETS: bindings.assets(),
      VINEXT_KV_CACHE: bindings.kv(),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
    },
  }),
});
