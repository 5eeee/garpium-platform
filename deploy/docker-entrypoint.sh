#!/bin/sh
set -eu

npx prisma migrate deploy

if [ "${RUN_SEED:-false}" = "true" ]; then
  npx prisma db seed
fi

exec "$@"
