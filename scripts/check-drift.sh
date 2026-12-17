#!/bin/bash
set -e

echo "=== DNA OS Architecture Drift Check ==="

DRIFT=0

ARCH="registry/architecture.json"
if [ ! -f "$ARCH" ]; then
  echo "ERROR: $ARCH not found"
  exit 1
fi

# 1. Check that every layer in architecture.json has actual files
echo "--- Checking layers exist ---"

check_layer() {
  local layer="$1"
  local path="$2"

  if [ ! -d "$path" ]; then
    echo "  DRIFT: Layer '$layer' declared in architecture.json but directory $path missing"
    DRIFT=$((DRIFT + 1))
  fi
}

check_layer "core" "core"
check_layer "gateway" "gateway"
check_layer "engines" "engines"
check_layer "cognitive" "cognitive"
check_layer "presenter" "presenter"
check_layer "services" "services"
check_layer "plugins" "plugins"
check_layer "registry" "registry"

# 2. Check for undeclared directories (new folders not in architecture)
echo "--- Checking for undeclared top-level directories ---"

# docs/ (20 real policy .md files) and styles/ (real design tokens, imported by
# app/page.tsx) were both real, pre-existing folders this list simply never
# named — found via scripts/check-drift.sh's own DRIFT output (Autonomous
# Runtime Evolution pass, DNA-000044). Added rather than left flagging real,
# legitimate folders as a "Shadow Layer" every run.
# src-tauri/ (owner, 2026-07-30) — the native desktop wrapper (Tauri/Rust)
# around the existing Next.js app, per the local-migration effort (wraps
# the same app, no separate business logic of its own — just window/build
# config + a Rust entrypoint that loads the real Next.js UI).
# local-runtime/ (owner, 2026-07-31) — the persistent Mac LaunchAgent workers
# (ai-task-watcher.mjs etc.) that were previously outside git entirely at
# ~/dna-os-ollama/; see local-runtime/README.md.
# dna-os-mcp-server/ (owner-approved Phase 1B, 2026-08-04) — the MCP protocol
# adapter for DNA OS. Standalone npm package (own package.json/tsconfig/
# node_modules) by design, so it cannot resolve the main app's path aliases
# and its cross-layer isolation is structural, not just conventional; see
# registry/dependency-graph.json's "mcp" layer (empty allow-list) and
# registry/mcp-planned-manifest.json.
# _inventory/, platform/, project/, system/, workers/, e2e/ (owner-approved Phase 4
# deploy-repair, 2026-09-18) — real tracked folders from the 2026-09-17 repo
# reorganization (source inventory snapshots, archived local-runtime docs, project
# policy docs, system policy/observability/registry metadata, worker evidence,
# Playwright e2e specs). Real folders with real tracked content — declaring them
# instead of leaving them flagging as a "Shadow Layer" every run, same treatment
# as docs/ and styles/ above.
# presentation/ (owner-approved workspace consolidation, 2026-09-23) — the real, tracked
# presentation layer (shell/navigation/table/viewer/form/primitives) built for the new
# Business Workspace; it is a UI layer above app/, not business logic of its own, and it
# is registered in registry/module-registry.json like every other layer.
# NOTE (2026-10-25, DNA-000230 reconciliation): an intermediate wip commit (5806c269)
# accidentally REPLACED this allowlist, dropping the earlier declarations (architecture/
# from 34840dce; connections/ + assets/ from 83eb397c) while adding external-packages/
# and reports/ — the wip version's own note claimed those two were untracked, but they
# now hold tracked content too. This file merges BOTH declaration sets; provenance
# comments below are restored verbatim from 83eb397c where possible.
# dna-os-contractor/ (owner-approved contractor adapter, 2026-09-23) — the standalone
# contractor/worker coordination package (own package.json/tsconfig, lease client over
# registry/LOCK_MANAGER.json, Freebuff pull-mode adapter). Same treatment as
# dna-os-mcp-server/ above: a real tracked top-level folder with its own package.
# external-packages/ (semantic-preflight tool package, own package.json+tsconfig+src;
# tracked content as of 2026-10-25 — 7 files) and reports/ (generated report bundles;
# tracked content as of 2026-10-25 — 45 files) — declared with the same treatment the
# script already gives tmp/ and output/ (generated/local outputs that would otherwise
# flag a false "Shadow Layer" DRIFT on every build). If either folder is later adopted
# as real architecture, it must then be registered in
# registry/module-registry.json like every other layer.
# architecture/ (BATCH 3, repository-authority-phase1 ace8cda, 2026-10-08) — the frozen
# declarative repository.manifest.json of the Nine-Repo Architecture Contract Phase 1
# (data-only, no code reads it; declares which repository owns which authority so the
# boundaries are reviewable). Real tracked content — declared rather than flagged as a
# "Shadow Layer" every run. RESTORED 2026-10-25: the wip snapshot 5806c269 accidentally
# dropped the declarations made in 83eb397c/34840dce, flagging real tracked folders.
# connections/ (owner mission 2026-10-10, RESTORE LINE WEBHOOK/CONNECT) — the Connect
# workspace folder (same shape as dna-os-step2's tracked connections/ tree); declared
# here even though this worktree has no connections/ dir at HEAD so the check is
# future-proof for worktrees that do (same treatment, NOT a business logic layer).
# assets/ (owner mission 2026-10-10, FINANCIAL DOCUMENT IMAGE & PREVIEW, 83eb397c) —
# holds the OFL-licensed Noto Sans Thai TTFs that engines/documents/artifact.ts
# installs into the fontconfig user dir before SVG→PNG render (the production
# container ships zero fonts; real tofu incident). Data-only folder, no code imports
# it directly. RESTORED 2026-10-25 for the same reason as architecture/ above.
# deploy/ tests/ sim/ (2026-11-10, deploy-ready pass) — deploy/ holds the
# non-secret env template for deploy-full.sh (Cloud Run); tests/e2e/ holds the
# KBank/order-dispatch/truck-tracking e2e suites; sim/ is the simulator CLI
# (`npx tsx sim/run.ts`) that drives the real endpoints. All three are tracked
# source folders the build never imports, so they were flagged as Shadow Layers
# on every run. Declared rather than deleted — deleting them would drop tests
# and the deploy template.
DECLARED_TOP_LEVEL="deploy sim tests core gateway engines cognitive presenter services plugins registry app components scripts supabase config node_modules backups public observatory docs styles src-tauri local-runtime dna-os-mcp-server _inventory platform project system workers e2e presentation dna-os-contractor device-connector tmp output sites handoff architecture connections assets external-packages reports _release audits dist preview registry-backups sandbox_workspace_events test-results"

for dir in */; do
  dirname=$(basename "$dir")
  FOUND=0
  for declared in $DECLARED_TOP_LEVEL; do
    if [ "$dirname" = "$declared" ]; then
      FOUND=1
      break
    fi
  done

  if [ $FOUND -eq 0 ]; then
    echo "  DRIFT: $dirname/ exists but is not declared in architecture — Shadow Layer"
    DRIFT=$((DRIFT + 1))
  fi
done

# lib/ must not exist at all — every layer (including registry) moved to top-level in the 2026-07 reorg
if [ -d "lib" ]; then
  echo "  DRIFT: lib/ still exists — every layer moved to top-level folders in the 2026-07 reorg"
  DRIFT=$((DRIFT + 1))
fi

# 3. Check Constitution compliance — specific structural rules
echo "--- Checking Constitution structural rules ---"

# Rule: types/command.ts must not exist (unified into core/shared/types.ts)
if [ -f "types/command.ts" ]; then
  echo "  DRIFT: types/command.ts exists — must use core/shared/types.ts"
  DRIFT=$((DRIFT + 1))
fi

# Rule: lib/core/ must not exist (Core lives at top-level core/)
if [ -d "lib/core" ]; then
  echo "  DRIFT: lib/core/ exists — must use core/"
  DRIFT=$((DRIFT + 1))
fi

# Rule: No .ts files in lib/drivers/ (drivers live at plugins/drivers/)
if find lib/drivers -maxdepth 1 -name "*.ts" 2>/dev/null | grep -q .; then
  echo "  DRIFT: lib/drivers/*.ts exists — must use plugins/drivers/"
  DRIFT=$((DRIFT + 1))
fi

# Rule: No hardcoded credentials in source
# .sim-browser-profile/ คือโปรไฟล์ Chromium ที่ sim/_browser สร้าง (gitignored, ไม่ใช่ source
# และไม่อัปขึ้น Cloud Build) — manifest ของ Chrome เองมี eyJ อยู่ ข้ามไป
if grep -rn "eyJ" --include="*.json" --include="*.ts" \
   --exclude-dir=node_modules --exclude-dir=.next --exclude-dir=.sim-browser-profile . 2>/dev/null \
   | grep -v "package" | grep -q .; then
  echo "  DRIFT: JWT token found hardcoded in source — Rule 67, 69"
  DRIFT=$((DRIFT + 1))
fi

# 4. Check module count matches registry
echo "--- Checking module count ---"

ACTUAL_FILES=$(find core gateway engines cognitive presenter services plugins registry app components -type f \( -name "*.ts" -o -name "*.tsx" \) \
  -not -path "plugins/line/*" 2>/dev/null | wc -l | tr -d ' ')

if [ -f "registry/module-registry.json" ]; then
  # Only count registered entries whose path actually falls inside the scanned
  # directories — module-registry.json also legitimately covers supabase/functions,
  # config/, scripts/, and root files (middleware.ts, next.config.ts), which this
  # scan intentionally excludes. Comparing against the full registry count produced
  # a permanently-wrong negative drift once those out-of-scope files were registered.
  REGISTERED=$(python3 -c "
import json
d = json.load(open('registry/module-registry.json'))
scanned = ('core/','gateway/','engines/','cognitive/','presenter/','services/','plugins/','registry/','app/','components/')
print(sum(1 for k in d['modules'] if k.startswith(scanned) and not k.startswith('plugins/line/')))
")
  if [ "$ACTUAL_FILES" != "$REGISTERED" ]; then
    echo "  DRIFT: $ACTUAL_FILES files on disk but $REGISTERED registered — $(( ACTUAL_FILES - REGISTERED )) unaccounted"
    DRIFT=$((DRIFT + 1))
  else
    echo "  OK: $ACTUAL_FILES files = $REGISTERED registered"
  fi
fi

# 5. No Module exists without Registration — this previously only compared
# FILE COUNT against module-registry.json's key count, which already matched
# even for the 97 modules whose own status field literally says "unregistered"
# (sync-registry.ts auto-adds a stub key for every unregistered file it finds,
# so the count matched while the modules themselves were still genuinely
# unregistered — a real enforcement gap, not a false alarm). This reads
# architecture-book.json's real computed status instead of the raw key count
# (System Invariant "No Module exists without Registration", owner, 2026-07-16
# — measured by impossibility of violation, not existence of a rule).
echo "--- Checking for unregistered modules (System Invariant) ---"
if [ -f "registry/architecture-book.json" ]; then
  UNREGISTERED=$(python3 -c "
import json
d = json.load(open('registry/architecture-book.json'))
print(d.get('summary', {}).get('unregistered', 0))
")
  if [ "$UNREGISTERED" -gt 0 ]; then
    echo "  DRIFT: $UNREGISTERED module(s) have status UNREGISTERED in architecture-book.json — every module must be registered with a real purpose_th/owner before deploy, not just auto-stubbed"
    DRIFT=$((DRIFT + 1))
  else
    echo "  OK: 0 unregistered modules"
  fi
fi

# 6. No Platform owns Knowledge — no directory under registry/ may be named
# after an execution platform (System Invariant, owner, 2026-07-16). Real
# incident this catches: this session built registry/platforms/{vercel,supabase}/
# minutes before this check existed, self-corrected only because a human caught
# it verbally — proof this needed a mechanical gate, not just discipline.
echo "--- Checking Registry is not organized by platform ---"
PLATFORM_NAMES="vercel supabase line github cloudflare google aws azure netlify"
if [ -d "registry" ]; then
  for sub in registry/*/; do
    subname=$(basename "$sub")
    for p in $PLATFORM_NAMES; do
      if [ "$subname" = "$p" ]; then
        echo "  DRIFT: registry/$subname/ exists — Registry must never be organized by platform folder (platform is an attribute on an entry, e.g. registry/constraints.json's \"platform\" field, not a directory)"
        DRIFT=$((DRIFT + 1))
      fi
    done
  done
fi

echo ""
if [ $DRIFT -gt 0 ]; then
  echo "ERROR: $DRIFT architecture drifts detected"
  exit 1
fi

echo "Architecture matches design — no drift"
