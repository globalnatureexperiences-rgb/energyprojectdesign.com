#!/bin/bash
# Auto-snapshot script — rulat după fiecare 5 pagini noi (V5.3 workflow)
# Salvează VISION_MANIFEST.md + PRD.md + test_credentials.md + HANDOFF cu timestamp
# Rotire ultimele 50 snapshot-uri.
set -e
TS=$(date +%Y%m%d_%H%M%S)
DIR="/app/memory/vision_backups"
mkdir -p "$DIR"
cp /app/VISION_MANIFEST.md "$DIR/VISION_${TS}.md"
cp /app/memory/PRD.md "$DIR/PRD_${TS}.md" 2>/dev/null || true
cp /app/memory/test_credentials.md "$DIR/test_creds_${TS}.md" 2>/dev/null || true
cp /app/HANDOFF_FOR_NEXT_EMERGENT.md "$DIR/HANDOFF_${TS}.md" 2>/dev/null || true
# rotire ultimele 50
cd "$DIR"
ls -t VISION_*.md 2>/dev/null | tail -n +51 | xargs rm -f 2>/dev/null || true
ls -t PRD_*.md 2>/dev/null | tail -n +51 | xargs rm -f 2>/dev/null || true
ls -t test_creds_*.md 2>/dev/null | tail -n +51 | xargs rm -f 2>/dev/null || true
ls -t HANDOFF_*.md 2>/dev/null | tail -n +51 | xargs rm -f 2>/dev/null || true
echo "[$(date +%H:%M:%S)] Snapshot $TS — $(ls VISION_*.md | wc -l) versions, $(ls *.md | wc -l) files"
