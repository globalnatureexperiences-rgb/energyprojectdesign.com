#!/bin/bash
# Auto-backup: snapshot al fișierelor critice. Run la fiecare punct major.
set -e
BACKUP_DIR="/app/memory/vision_backups"
mkdir -p "$BACKUP_DIR"
TS=$(date -u +%Y%m%d_%H%M%S)
for f in /app/VISION_MANIFEST.md /app/memory/PRD.md /app/memory/test_credentials.md; do
  if [ -f "$f" ]; then
    cp "$f" "$BACKUP_DIR/$(basename ${f%.md})_${TS}.md"
  fi
done
# Rotire — păstrează ultimele 50 per fișier
for prefix in VISION_MANIFEST PRD test_credentials; do
  ls -t "$BACKUP_DIR"/${prefix}_*.md 2>/dev/null | tail -n +51 | xargs -r rm
done
echo "BACKUP OK $TS"
