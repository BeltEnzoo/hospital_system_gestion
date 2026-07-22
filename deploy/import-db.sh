#!/usr/bin/env bash
# Importar dump de PostgreSQL en el servidor
# Uso: bash deploy/import-db.sh /ruta/backup.dump

set -euo pipefail

DUMP="${1:-}"
if [[ -z "$DUMP" || ! -f "$DUMP" ]]; then
  echo "Uso: bash deploy/import-db.sh /ruta/al/backup.dump"
  exit 1
fi

DB_USER="${DB_USER:-hospital}"
DB_NAME="${DB_NAME:-hospital_db}"
DB_HOST="${DB_HOST:-localhost}"

echo "==> Importando $DUMP en ${DB_NAME}..."
# Formato custom (.dump) generado con pg_dump -Fc
pg_restore -h "$DB_HOST" -U "$DB_USER" -d "$DB_NAME" --clean --if-exists --no-owner --no-acl "$DUMP" \
  || echo "Nota: pg_restore puede mostrar avisos; revisá si la app conecta."

echo "Listo. Probá: psql -U $DB_USER -d $DB_NAME -c '\\dt'"
