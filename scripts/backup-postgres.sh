#!/usr/bin/env bash
set -euo pipefail

# Daily compressed PostgreSQL backup for Efika Creative (keeps last 14 days)
BACKUP_DIR="${BACKUP_DIR:-/var/backups/efika-creative}"
CONTAINER_NAME="${CONTAINER_NAME:-efika-postgres-prod}"
PG_USER="${POSTGRES_USER:-efika}"
PG_DB="${POSTGRES_DB:-efika_creative}"
STAMP="$(date +%Y%m%d-%H%M%S)"

mkdir -p "$BACKUP_DIR"
OUT_FILE="$BACKUP_DIR/efika-${STAMP}.sql.gz"

docker exec "$CONTAINER_NAME" pg_dump -U "$PG_USER" -d "$PG_DB" | gzip > "$OUT_FILE"
find "$BACKUP_DIR" -name "efika-*.sql.gz" -type f -mtime +14 -delete

echo "[OK] Backup tersimpan: $OUT_FILE"
