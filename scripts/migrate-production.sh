#!/bin/sh
# Runs Payload migrations only on Vercel production deploys, so preview and
# local builds never change the database their POSTGRES_URL points to.
set -eu

if [ "${VERCEL_ENV:-}" != "production" ]; then
  echo "Skipping payload migrate: VERCEL_ENV is '${VERCEL_ENV:-unset}', not 'production'."
  exit 0
fi

# The production DB carries a dev-push marker, so Payload asks to confirm every
# migrate; auto-accept until that marker is cleared.
yes | cross-env NODE_ENV=production NODE_OPTIONS=--no-deprecation payload migrate
