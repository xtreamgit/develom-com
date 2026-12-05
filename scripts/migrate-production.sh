#!/bin/sh
# Runs Payload migrations only on Vercel production deploys, so preview and
# local builds never change the database their POSTGRES_URL points to.
set -eu

if [ "${VERCEL_ENV:-}" != "production" ]; then
  echo "Skipping payload migrate: VERCEL_ENV is '${VERCEL_ENV:-unset}', not 'production'."
  exit 0
fi

# A dev-push marker (batch -1) in payload_migrations makes Payload ask for
# confirmation, and with no answer it exits 0 without migrating. The
# 20261205_000000_clear_dev_push_marker migration removes the marker; keep
# answering yes so one that reappears can never silently skip migrations.
yes | cross-env NODE_ENV=production NODE_OPTIONS=--no-deprecation payload migrate
