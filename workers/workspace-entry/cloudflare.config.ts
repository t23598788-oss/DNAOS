// Cloudflare configuration for the independent Workspace Worker.
import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "dnaos-workspace",
    workersDev: false,
    previewUrls: false,
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-07",
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: [
        "/*",
        "!/workspace-assets/*",
        "!/gov-logos/*",
      ],
    },
    triggers: [
      triggers.fetch({ pattern: "dnaos.dev/workspace", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/workspace/", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/workspace-assets/*", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/gov-logos/*", zone: "dnaos.dev" }),
    ],
    env: {
      ASSETS: bindings.assets(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.secret(),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.secret(),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
    },
  }),
});
