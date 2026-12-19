# Deploying to Railway

The app runs as one Railway service (built from this GitHub repo) next to a Railway-managed PostgreSQL service. All data lives in Postgres, so redeploys never lose users or progress. The container's own disk is wiped on every deploy.

## What the repo already configures

| File | What it does |
| --- | --- |
| `railway.json` | Railway reads it automatically (config as code). It sets the Railpack builder, `npx prisma generate && npm run build` as the build, `npm run start:prod` as the start command, `/api/health` as the health check (300 s timeout) and restart on failure. |
| `scripts/start-production.sh` (`npm run start:prod`) | 1. checks the environment (`scripts/check-production-env.ts`) and exits if the config is broken; 2. runs `prisma migrate deploy`; 3. seeds the content (`prisma db seed`) unless `SEED_ON_DEPLOY=false`; 4. `exec next start` on Railway's `$PORT`. |
| `app/api/health/route.ts` | `GET /api/health` runs `SELECT 1` and returns 200 `{"status":"ok","database":"ok"}`, or 503 if the database is down or takes more than 5 s to answer. It is public and never cached. |
| `package.json` `engines.node` + `.nvmrc` | Pin Node **24.x**. Railpack reads `engines`. |
| `auth.ts` (`useSecureCookies`) | When `AUTH_URL` is `https://…`, session cookies are `__Secure-`/`__Host-` prefixed and marked `Secure`. |

`prisma` and `tsx` are regular dependencies, because the start command, the seed and `user:create` need them at runtime.

Seeding on every deploy is safe and quick (about 2 s). The seed upserts topics, sections and questions by slug and never touches users or progress, so content edits go live with the deploy. Set `SEED_ON_DEPLOY=false` to switch this off and seed by hand instead (see step 7).

## Environment variables (app service)

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}`, a reference to the Postgres service (private network) |
| `AUTH_SECRET` | output of `openssl rand -base64 32` (at least 32 characters; never the `.env.example` placeholder) |
| `AUTH_URL` | `https://${{RAILWAY_PUBLIC_DOMAIN}}`, or your custom domain with `https://` |
| `AUTH_TRUST_HOST` | `true` (the app runs behind Railway's proxy) |
| `SEED_ON_DEPLOY` | optional; `false` skips the seed in the start command |

Don't set `PORT` (Railway provides it), and never set `DEV_NOW_ENABLED`: the start command refuses to run with it, because it would let anyone shift the app's clock. Leave `NODE_ENV` unset too, since Railpack sets `production`.

The environment check stops the deploy when `DATABASE_URL` is missing or not a Postgres URL, `AUTH_SECRET` is missing, the placeholder or too short, `AUTH_URL` is not an http(s) URL, neither `AUTH_URL` nor `AUTH_TRUST_HOST` is set, or `DEV_NOW_ENABLED` is on. It only warns when `AUTH_URL` is missing or uses `http://`.

## Step by step

You need a Railway account with access to the GitHub repo, the [Railway CLI](https://docs.railway.com/guides/cli) (`npm i -g @railway/cli`, then `railway login`), and Node 24 with `npm install` run locally (for `railway run`).

1. **Create the project.** Railway dashboard → *New Project* → *Deploy from GitHub repo* → pick `foca-exam`. Railway creates the app service and starts a first build. That build fails the environment check (no variables yet), which is expected.
2. **Add Postgres.** In the project: *+ Create* → *Database* → *PostgreSQL*. Keep the service name `Postgres`, because the variable references below use it.
3. **Give the app a domain.** App service → *Settings* → *Networking* → *Generate Domain* (or add a custom domain). Do this before step 4 so `RAILWAY_PUBLIC_DOMAIN` exists.
4. **Set the variables** from the table above: app service → *Variables* → *Raw Editor*:
   ```
   DATABASE_URL="${{Postgres.DATABASE_URL}}"
   AUTH_SECRET="<output of: openssl rand -base64 32>"
   AUTH_URL="https://${{RAILWAY_PUBLIC_DOMAIN}}"
   AUTH_TRUST_HOST="true"
   ```
5. **Deploy.** Saving the variables triggers a redeploy (or use *Deploy* / `railway up`). Later pushes to `main` deploy automatically. The deploy logs should show, in order:
   ```
   [env] production environment looks good
   [start] applying migrations      … All migrations have been successfully applied.
   [start] seeding content          … Seeded: 22 topics, 365 lesson sections, 953 questions.
   [start] starting Next.js on port …
   ```
   Railway sends traffic to the new deployment only after `/api/health` returns 200. Until then the previous deployment keeps serving.
6. **Create the first admin.** Link the CLI once with `railway link` (pick the project and the app service), then:
   ```bash
   railway run -s Postgres -- sh -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" npm run user:create -- --email you@example.com --name "Your Name" --admin'
   ```
   `railway run` runs the command **on your machine** with the variables of the service passed to `-s`. The app's `DATABASE_URL` points at `postgres.railway.internal`, which only resolves inside Railway, so this takes the Postgres service's `DATABASE_PUBLIC_URL` (its TCP proxy). Without `--password`, a temporary password is generated and printed. Log in at `https://<domain>/login`, then change the password on `/account`. Create students on `/admin/users`.

   Alternative: `railway ssh` opens a shell in the running app container, where the private `DATABASE_URL` works: `npm run user:create -- --email … --name … --admin`.
7. **Seed by hand** (only needed with `SEED_ON_DEPLOY=false`, or to reseed without a deploy). Run it from a checkout of the deployed commit:
   ```bash
   railway run -s Postgres -- sh -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" npm run db:seed'
   ```
   It is safe to re-run at any time.

## Checking the deployment

- `curl -i https://<domain>/api/health` → `200` with `{"status":"ok","database":"ok"}`.
- `curl -I https://<domain>/` → `307` to `/login`.
- Logging in sets `__Secure-authjs.session-token` with `Secure; HttpOnly; SameSite=Lax` (browser dev tools → Application → Cookies).
- The admin can log in and create a student on `/admin/users`. The student can log in, can't open `/admin/users` (404) and can study a topic.
- **Persistence:** after the student has read a section, redeploy (*Deployments* → ⋯ → *Redeploy*, or push a commit). The student is still logged in and their progress is still there. The logs show `No pending migrations to apply.`

## Backups and restore (`pg_dump`)

Railway's Postgres also offers volume backups (Postgres service → *Backups*). A `pg_dump` file is a portable backup on top of that, and you can restore it anywhere, including into local Docker.

`pg_dump` must be the **same major version as the server or newer**. Check the server's version with `railway run -s Postgres -- sh -c 'psql "$DATABASE_PUBLIC_URL" -c "show server_version"'`. The commands below use the `postgres:17` image, which can dump 16 and 17 servers. Change the tag if the server is newer.

**Back up** (custom format, compressed, into the current folder):
```bash
railway run -s Postgres -- sh -c 'docker run --rm -v "$PWD":/backup postgres:17-alpine \
  pg_dump "$DATABASE_PUBLIC_URL" --format=custom --no-owner --no-acl --file=/backup/foca-$(date +%F).dump'
```
Back up before risky changes (a new migration, a big content restructure), and regularly until the exam. The dump contains password hashes and sessions, so keep it private and never commit it.

**Restore into production** (this replaces the data):
1. Stop traffic: app service → *Settings* → remove the active deployment, or scale it to 0 replicas.
2. Restore:
   ```bash
   railway run -s Postgres -- sh -c 'docker run --rm -v "$PWD":/backup postgres:17-alpine \
     pg_restore --clean --if-exists --no-owner --no-acl --dbname="$DATABASE_PUBLIC_URL" /backup/foca-YYYY-MM-DD.dump'
   ```
3. Redeploy the app. The start command applies any migrations newer than the backup and reseeds the content.

**Restore into local Docker** (to inspect a backup or debug with production data): with `npm run db:up` running,
```bash
docker run --rm --network host -v "$PWD":/backup postgres:17-alpine \
  pg_restore --clean --if-exists --no-owner --no-acl \
  --dbname="postgresql://foca:foca@localhost:5433/foca_exam" /backup/foca-YYYY-MM-DD.dump
```
(On macOS, Docker's `--network host` may not reach the host. Use `host.docker.internal` instead of `localhost` and drop `--network host`.)

## Rehearsing locally

The production start path can be run against local Docker Postgres:
```bash
npm run build
NODE_ENV=production PORT=4130 AUTH_URL=http://localhost:4130 AUTH_TRUST_HOST=true \
  AUTH_SECRET="$(openssl rand -base64 32)" npm run start:prod
curl -i localhost:4130/api/health
```
`npm run start:prod` uses the `DATABASE_URL` from your shell or `.env`, so point it at a scratch database if you don't want to touch your dev data. With an `http://` `AUTH_URL` the cookies aren't `Secure` (you'll see a warning), which is what lets login work over plain HTTP.

## Troubleshooting

- **Deploy fails at `[env] error: …`**: fix the variable that is named and redeploy.
- **Health check times out**: read the deploy logs. Usually `prisma migrate deploy` couldn't reach the database (check that `DATABASE_URL` is `${{Postgres.DATABASE_URL}}` and that the Postgres service is running).
- **Login loops back to `/login`**: `AUTH_URL` doesn't match the domain in the browser, or is `http://` while the site is served over HTTPS.
- **`UntrustedHost` in the logs**: set `AUTH_TRUST_HOST=true`.
- **A migration failed partway**: fix it, then `railway run -s Postgres -- sh -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" npx prisma migrate resolve --rolled-back <migration_name>'` and redeploy.
