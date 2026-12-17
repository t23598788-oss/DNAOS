#!/usr/bin/env bash
# Build the standalone Cloudflare artifact for POST /api/gateway/observe/line.
#
# Bundles ONLY the dependency graph of the existing route
# (app/api/gateway/observe/line/route.ts): the LINE adapter, the integration
# gateway event bus + evidence stores, the Connect credential accessor and
# supabase-js. No Next.js app, no pdfkit/sharp/playwright.
#
# `next/server` is aliased to ./next-server.ts, which supplies the two members
# the route uses, so the route file runs unchanged.
set -euo pipefail
cd "$(dirname "$0")/../.."

npx esbuild workers/line-observe/index.ts \
  --bundle --format=esm --platform=browser --target=es2022 \
  --main-fields=browser,module,main \
  --alias:next/server=./workers/line-observe/next-server.ts \
  --external:node:async_hooks --external:node:crypto --external:crypto \
  --tsconfig=tsconfig.json \
  --outfile=workers/line-observe/dist/worker.js \
  --metafile=workers/line-observe/dist/meta.json

ls -l workers/line-observe/dist/worker.js | awk '{printf "bundle: %d bytes (%.1f KiB)\n", $5, $5/1024}'
gzip -c workers/line-observe/dist/worker.js | wc -c | awk '{printf "gzip:   %d bytes (%.2f KiB)\n", $1, $1/1024}'
