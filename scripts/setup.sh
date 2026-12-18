#!/usr/bin/env sh
# One-command setup: secrets, containers, test account.
#
#   ./scripts/setup.sh          build the images from this folder
#   ./scripts/setup.sh --pull   use the images published on GitHub (ghcr.io)
#
# Safe to run again: existing secrets are kept, the test password is renewed.
set -eu
cd "$(dirname "$0")/.."

say() { printf '\n\033[1;32m▸ %s\033[0m\n' "$1"; }
fail() { printf '\n\033[1;31m✖ %s\033[0m\n' "$1" >&2; exit 1; }

command -v docker >/dev/null 2>&1 || fail "Docker is not installed: https://docs.docker.com/get-docker/"
docker info >/dev/null 2>&1 || fail "Docker is not running. Start Docker Desktop and try again."

random_secret() { # $1 = number of bytes
  if command -v openssl >/dev/null 2>&1; then
    openssl rand -hex "$1"
  else
    od -An -N"$1" -tx1 /dev/urandom | tr -d ' \n'
  fi
}

# Sets KEY=value in a file, replacing the line if it exists
set_var() { # $1 file, $2 key, $3 value
  if grep -q "^$2=" "$1"; then
    tmp="$1.tmp"
    sed "s|^$2=.*|$2=$3|" "$1" > "$tmp" && mv "$tmp" "$1"
  else
    printf '%s=%s\n' "$2" "$3" >> "$1"
  fi
}

# Value of KEY in a file, without surrounding spaces
get_var() { grep "^$2=" "$1" 2>/dev/null | tail -n1 | cut -d= -f2- | tr -d ' \r'; }

# ── 1. Configuration files ────────────────────────────────────────────────
say "1/4  Configuration"
if [ ! -f .env ]; then
  cp .env.example .env
  # New install: replace the example database password with a random one
  db_password="$(random_secret 16)"
  set_var .env POSTGRES_PASSWORD "$db_password"
  set_var .env DATABASE_URL "postgresql://user:${db_password}@localhost:5433/db"
  echo "  .env created"
fi
if [ ! -f .env.production ]; then
  cp .env.production.example .env.production
  echo "  .env.production created"
fi

# ── 2. JWT secret (signs the login tokens) ────────────────────────────────
say "2/4  JWT secret"
if [ -z "$(get_var .env JWT_SECRET)" ]; then
  set_var .env JWT_SECRET "$(random_secret 48)"
  echo "  New secret generated in .env"
else
  echo "  Already set in .env, kept"
fi
chmod 600 .env # secrets: readable by you only

# ── 3. Start the application ──────────────────────────────────────────────
COMPOSE="docker compose --env-file .env --env-file .env.production"
if [ "${1:-}" = "--pull" ]; then
  say "3/4  Downloading the images and starting (this can take a minute)"
  $COMPOSE pull
  $COMPOSE up -d --no-build --wait
else
  say "3/4  Building and starting (the first time takes a few minutes)"
  $COMPOSE up -d --build --wait
fi

# ── 4. Test account + posts ───────────────────────────────────────────────
say "4/4  Test account"
APP_PORT="$(get_var .env.production APP_PORT)"
$COMPOSE exec -T -e APP_URL="http://localhost:${APP_PORT:-3000}" api \
  node dist-scripts/scripts/seed.js

printf '\nDone. Stop everything with: docker compose down\n'
