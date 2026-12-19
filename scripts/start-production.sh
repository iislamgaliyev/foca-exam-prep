#!/bin/sh
# Production start command (Railway runs `npm run start:prod`, see railway.json).
# npm puts node_modules/.bin on PATH, so prisma, tsx and next resolve locally.
#
# 1. check the environment (fail fast on a bad config);
# 2. apply pending migrations (`prisma migrate deploy`, never `migrate dev`);
# 3. seed the shared content unless SEED_ON_DEPLOY=false. The seed upserts by
#    slug and never touches users or progress, so it is safe on every deploy
#    and content edits ship with the deploy (it takes a couple of seconds);
# 4. replace this shell with `next start` on Railway's $PORT, so it receives
#    SIGTERM directly when Railway stops the old deployment.
set -eu

tsx scripts/check-production-env.ts

echo "[start] applying migrations"
prisma migrate deploy

if [ "${SEED_ON_DEPLOY:-true}" != "false" ]; then
  echo "[start] seeding content"
  prisma db seed
else
  echo "[start] SEED_ON_DEPLOY=false: skipping the content seed"
fi

echo "[start] starting Next.js on port ${PORT:-3000}"
exec next start --hostname 0.0.0.0 --port "${PORT:-3000}"
