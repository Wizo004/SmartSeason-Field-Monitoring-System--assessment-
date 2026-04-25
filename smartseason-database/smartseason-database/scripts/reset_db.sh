#!/usr/bin/env bash
# Drops and recreates the smartseason database, then re-applies migrations + seeds.
set -euo pipefail
USER="${1:-root}"
HOST="${2:-127.0.0.1}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "→ Dropping database..."
mysql -u "$USER" -h "$HOST" -p -e "DROP DATABASE IF EXISTS smartseason;"

echo "→ Recreating + seeding..."
mysql -u "$USER" -h "$HOST" -p < "$DIR/migrations/001_init_schema.sql"
mysql -u "$USER" -h "$HOST" -p < "$DIR/seeds/001_demo_data.sql"
echo "✓ Reset complete."
