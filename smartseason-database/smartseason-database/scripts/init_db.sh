#!/usr/bin/env bash
# -----------------------------------------------------------------------------
# SmartSeason — Database bootstrap
# Usage:  ./scripts/init_db.sh [mysql_user] [mysql_host]
# Example: ./scripts/init_db.sh root 127.0.0.1
# Will prompt for password.
# -----------------------------------------------------------------------------
set -euo pipefail

USER="${1:-root}"
HOST="${2:-127.0.0.1}"
DIR="$(cd "$(dirname "$0")/.." && pwd)"

echo "→ Applying schema migrations..."
mysql -u "$USER" -h "$HOST" -p < "$DIR/migrations/001_init_schema.sql"

echo "→ Seeding demo data..."
mysql -u "$USER" -h "$HOST" -p < "$DIR/seeds/001_demo_data.sql"

echo "✓ SmartSeason database ready."
