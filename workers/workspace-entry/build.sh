#!/usr/bin/env bash
# Build the independent Workspace-only Cloudflare Worker.
set -euo pipefail
cd "$(dirname "$0")"

export NEXT_TELEMETRY_DISABLED=1
../../node_modules/.bin/vite build
