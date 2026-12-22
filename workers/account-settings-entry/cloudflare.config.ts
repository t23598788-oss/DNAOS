// Cloudflare configuration for the independent Account & Business Registration Worker.
import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "dnaos-account-settings",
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
        "!/account-settings-assets/*",
      ],
    },
    triggers: [
      triggers.fetch({ pattern: "dnaos.dev/account/settings*", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/account/settings/", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/account/settings/*", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/account-settings-assets/*", zone: "dnaos.dev" }),
      triggers.fetch({ pattern: "dnaos.dev/brand/open-dbd.png", zone: "dnaos.dev" }),
    ],
    env: {
      ASSETS: bindings.assets(),
      NEXT_PUBLIC_SUPABASE_URL: bindings.secret(),
      NEXT_PUBLIC_SUPABASE_ANON_KEY: bindings.secret(),
      SUPABASE_SERVICE_ROLE_KEY: bindings.secret(),
    },
  }),
});