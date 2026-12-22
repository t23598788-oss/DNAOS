#!/bin/bash -xue
# Persistent preview server for Corporate Portal Local Preview
# Runs until explicitly killed by the user.
# Do not commit or deploy until screen review is complete.
PORT=4173
DIR="/Users/tam/dna-runtime/app/preview/corporate-portal"
LOG="/tmp/corporate-portal-preview-server.log"

echo "[$(date)] starting corporate-portal preview server (pid $$)" >> "$LOG"
cd "$DIR"
exec python3 -m http.server "$PORT" --directory "$DIR" >> "$LOG" 2>&1
