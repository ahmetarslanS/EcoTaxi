#!/usr/bin/env bash
# Applies all migrations + seed to a throwaway PostGIS container and runs the business-rule
# scenarios in 10_scenarios.sql. Faster than `supabase start` for checking SQL changes.
# Exits non-zero on the first failed check. Requires Docker.
set -euo pipefail
cd "$(dirname "$0")/../.."
NAME=ecotaxi-sqltest
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --rm --platform linux/amd64 --name "$NAME" -e POSTGRES_PASSWORD=pw postgis/postgis:17-3.5 >/dev/null
trap 'docker rm -f "$NAME" >/dev/null' EXIT
until docker exec "$NAME" pg_isready -U postgres -h 127.0.0.1 >/dev/null 2>&1; do sleep 1; done

psql_t() { docker exec -i "$NAME" psql -U postgres -d t -q -v ON_ERROR_STOP=1 "$@"; }
docker exec "$NAME" psql -U postgres -q -c "create database t"
quiet() { grep -vE "wal_level|HINT|NOTICE:  extension" || true; }

psql_t < scripts/db-smoke/00_supabase_stub.sql 2>&1 | quiet
for f in supabase/migrations/*.sql; do
  echo "migrate: $f"
  psql_t < "$f" 2>&1 | quiet
done
psql_t < supabase/seed.sql
psql_t -o /dev/null < scripts/db-smoke/10_scenarios.sql 2>&1 | sed -E 's/^(psql:[^ ]+ )?NOTICE:  //'
