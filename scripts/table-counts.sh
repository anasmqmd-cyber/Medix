#!/usr/bin/env bash
# Prints "table|rowcount" for every table in the public schema. Usage: table-counts.sh <postgres-url>
set -euo pipefail
url="$1"
psql "$url" -At -c "select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1" |
while read -r t; do
  printf '%s|%s\n' "$t" "$(psql "$url" -At -c "select count(*) from public.\"$t\"")"
done
