#!/usr/bin/env bash
# =============================================================================
# Start a throwaway local PostgreSQL 16 and prepare it for the backend, with no
# Docker, no Supabase CLI and no internet access.
#
#   backend/dev/local-db.sh          # same as "start"
#   backend/dev/local-db.sh stop
#
# "start" does the following, and is safe to repeat:
#   1. finds the PostgreSQL binaries;
#   2. creates a cluster in $PGDATA, unless one already exists;
#   3. starts it on $PGPORT, unless a server already answers there;
#   4. creates the database $PGDB, unless it already exists;
#   5. applies dev/supabase-shim.sql and then every migration in
#      supabase/migrations/, in file-name order.
#
# Settings (all optional, environment variables):
#   PGBIN     directory with initdb, pg_ctl, psql and pg_isready
#             (default: /usr/lib/postgresql/16/bin, then `pg_config --bindir`)
#   PGDATA    cluster directory      (default: /tmp/kb-pgdata)
#   PGPORT    TCP port               (default: 5432)
#   PGLOG     server log file        (default: /tmp/kb-pg.log)
#   PGDB      database name          (default: kb)
#   PGLOCALE  locale for initdb      (default: C.UTF-8; use C if that is missing)
#
# As root, PostgreSQL refuses to run, so the server and psql are executed as the
# "postgres" operating-system user (created by the PostgreSQL package) via runuser.
#
# Never point this at a real Supabase project: the shim creates objects that
# already exist there. It only ever talks to the local server it starts.
# =============================================================================
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SHIM="$DIR/supabase-shim.sql"
MIGRATIONS="$DIR/../supabase/migrations"

PGDATA="${PGDATA:-/tmp/kb-pgdata}"
PGPORT="${PGPORT:-5432}"
PGLOG="${PGLOG:-/tmp/kb-pg.log}"
PGDB="${PGDB:-kb}"
PGLOCALE="${PGLOCALE:-C.UTF-8}"
CMD="${1:-start}"

# Hide the harmless "... does not exist, skipping" notices of the idempotent migrations.
export PGOPTIONS="${PGOPTIONS:+$PGOPTIONS }-c client_min_messages=warning"

die() { echo "local-db: $*" >&2; exit 1; }

# --- 1. PostgreSQL binaries ---------------------------------------------------
find_bin() {
  if [ -n "${PGBIN:-}" ]; then
    return
  elif [ -x /usr/lib/postgresql/16/bin/initdb ]; then
    PGBIN=/usr/lib/postgresql/16/bin
  elif command -v pg_config >/dev/null 2>&1 && [ -x "$(pg_config --bindir)/initdb" ]; then
    PGBIN="$(pg_config --bindir)"
  else
    die "PostgreSQL binaries not found. Install PostgreSQL 16 or set PGBIN to the directory that contains initdb."
  fi
}
find_bin
for tool in initdb pg_ctl psql pg_isready; do
  [ -x "$PGBIN/$tool" ] || die "$PGBIN/$tool not found or not executable (check PGBIN)."
done

# --- run a PostgreSQL command as the right operating-system user -------------
if [ "$(id -u)" -eq 0 ]; then
  id postgres >/dev/null 2>&1 || die "running as root needs the 'postgres' OS user (installed with the PostgreSQL package)."
  as_pg() { runuser -u postgres -- "$@"; }
else
  as_pg() { "$@"; }
fi
psql_kb() { as_pg "$PGBIN/psql" -h localhost -p "$PGPORT" -U postgres -v ON_ERROR_STOP=1 -q "$@"; }
is_up() { "$PGBIN/pg_isready" -q -h localhost -p "$PGPORT"; }

if [ "$CMD" = "stop" ]; then
  if [ -s "$PGDATA/PG_VERSION" ] && as_pg "$PGBIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
    as_pg "$PGBIN/pg_ctl" -D "$PGDATA" -m fast -w -s stop
    echo "Stopped the server in $PGDATA."
  else
    echo "No server of this cluster is running."
  fi
  exit 0
fi
[ "$CMD" = "start" ] || die "unknown command '$CMD' (use start or stop)."

[ -f "$SHIM" ] || die "$SHIM not found."
ls "$MIGRATIONS"/*.sql >/dev/null 2>&1 || die "no migrations found in $MIGRATIONS."

# --- 2. cluster ----------------------------------------------------------------
if [ ! -s "$PGDATA/PG_VERSION" ]; then
  echo "Creating a cluster in $PGDATA (locale $PGLOCALE)..."
  mkdir -p "$PGDATA"
  if [ "$(id -u)" -eq 0 ]; then chown postgres:postgres "$PGDATA"; fi
  chmod 700 "$PGDATA"
  as_pg "$PGBIN/initdb" -D "$PGDATA" -U postgres --auth=trust -E UTF8 --locale="$PGLOCALE" >/dev/null \
    || die "initdb failed. If the locale '$PGLOCALE' is not installed, retry with PGLOCALE=C."
fi

# --- 3. server -----------------------------------------------------------------
if is_up; then
  echo "A server already answers on port $PGPORT; using it."
else
  echo "Starting PostgreSQL on port $PGPORT (log: $PGLOG)..."
  as_pg "$PGBIN/pg_ctl" -D "$PGDATA" -o "-p $PGPORT -k /tmp" -l "$PGLOG" -w -s start \
    || die "the server did not start. See $PGLOG; is port $PGPORT already in use? (set PGPORT to another port)"
fi

# --- 4. database ---------------------------------------------------------------
if ! psql_kb -d postgres -tAc "select 1 from pg_database where datname = '$PGDB'" | grep -q 1; then
  echo "Creating database $PGDB..."
  psql_kb -d postgres -c "create database \"$PGDB\""
fi

# --- 5. shim and migrations ------------------------------------------------------
echo "Applying the Supabase stand-in..."
psql_kb -d "$PGDB" -f - < "$SHIM"
for f in "$MIGRATIONS"/*.sql; do
  echo "Applying $(basename "$f")..."
  psql_kb -d "$PGDB" -f - < "$f"
done

TABLES="$(psql_kb -d "$PGDB" -tAc "select count(*) from information_schema.tables where table_schema = 'public'")"
echo
echo "Ready: $TABLES tables in schema public."
echo "DATABASE_URL=postgresql://postgres@localhost:$PGPORT/$PGDB?sslmode=disable"
