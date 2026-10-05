#!/usr/bin/env bash
# Applies all migrations + seed to a throwaway PostGIS container and runs business-rule scenarios.
# Faster than `supabase start` for checking SQL changes. Requires Docker.
# Each scenario line prints its result; lines marked "expect ..." in 10_scenarios.sql should print that ERROR.
set -euo pipefail
cd "$(dirname "$0")/../.."
NAME=ecotaxi-sqltest
docker rm -f "$NAME" >/dev/null 2>&1 || true
docker run -d --rm --platform linux/amd64 --name "$NAME" -e POSTGRES_PASSWORD=pw postgis/postgis:17-3.5 >/dev/null
trap 'docker rm -f "$NAME" >/dev/null' EXIT
until docker exec "$NAME" pg_isready -U postgres >/dev/null 2>&1; do sleep 1; done
sleep 2
psql_t() { docker exec -i "$NAME" psql -U postgres -d t -q "$@"; }
docker exec "$NAME" psql -U postgres -q -c "create database t"
psql_t -v ON_ERROR_STOP=1 < scripts/db-smoke/00_supabase_stub.sql 2>&1 | grep -vE "wal_level|HINT|NOTICE" || true
for f in supabase/migrations/*.sql; do psql_t -v ON_ERROR_STOP=1 < "$f" 2>&1 | grep -vE "wal_level|HINT" || true; done
psql_t -v ON_ERROR_STOP=1 < supabase/seed.sql
psql_t -A -t < scripts/db-smoke/10_scenarios.sql 2>&1
