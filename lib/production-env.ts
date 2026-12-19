/**
 * Production configuration rules (Railway). Pure, so they are unit-tested.
 *
 * - `secureCookies(env)` decides Auth.js's `useSecureCookies`.
 * - `checkProductionEnv(env)` runs before migrations in
 *   `scripts/start-production.sh` (via `scripts/check-production-env.ts`), so a
 *   misconfigured deploy fails fast and never passes the health check.
 */

type EnvKey = "DATABASE_URL" | "AUTH_SECRET" | "AUTH_URL" | "AUTH_TRUST_HOST" | "DEV_NOW_ENABLED";
/** `process.env`, or the subset of it these rules read. */
export type ProductionEnv = Partial<Record<EnvKey, string | undefined>> & Record<string, string | undefined>;

/** The value `.env.example` ships with; must never reach production. */
export const PLACEHOLDER_AUTH_SECRET = "replace-me-with-a-long-random-string";
/** `openssl rand -base64 32` gives 44 characters. */
export const MIN_AUTH_SECRET_LENGTH = 32;

function parseUrl(value: string | undefined): URL | null {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

/**
 * Secure (`__Secure-` prefixed, HTTPS-only) session cookies whenever the app's
 * public URL is HTTPS, as it always is on Railway. Without `AUTH_URL` Auth.js
 * decides per request from the (forwarded) protocol, which keeps
 * `npm run build && npm run start` over plain http://localhost working.
 */
export function secureCookies(env: ProductionEnv): boolean | undefined {
  const url = parseUrl(env.AUTH_URL);
  return url ? url.protocol === "https:" : undefined;
}

function isTrue(value: string | undefined): boolean {
  return value === "true" || value === "1";
}

export type EnvCheck = { errors: string[]; warnings: string[] };

export function checkProductionEnv(env: ProductionEnv): EnvCheck {
  const errors: string[] = [];
  const warnings: string[] = [];

  const db = parseUrl(env.DATABASE_URL);
  if (!env.DATABASE_URL) {
    errors.push("DATABASE_URL is not set. On Railway use ${{Postgres.DATABASE_URL}}.");
  } else if (!db || (db.protocol !== "postgresql:" && db.protocol !== "postgres:")) {
    errors.push("DATABASE_URL must be a postgresql:// connection string.");
  }

  const secret = env.AUTH_SECRET ?? "";
  if (!secret) {
    errors.push("AUTH_SECRET is not set. Generate one with: openssl rand -base64 32");
  } else if (secret === PLACEHOLDER_AUTH_SECRET) {
    errors.push("AUTH_SECRET is still the placeholder from .env.example.");
  } else if (secret.length < MIN_AUTH_SECRET_LENGTH) {
    errors.push(`AUTH_SECRET must be at least ${MIN_AUTH_SECRET_LENGTH} characters long.`);
  }

  if (env.AUTH_URL) {
    const url = parseUrl(env.AUTH_URL);
    if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) {
      errors.push("AUTH_URL must be the app's public URL, e.g. https://foca-exam.up.railway.app");
    } else if (url.protocol !== "https:") {
      warnings.push("AUTH_URL is not https://, so session cookies are not marked Secure.");
    }
  } else {
    warnings.push("AUTH_URL is not set; set it to the app's public https:// URL.");
  }

  if (!isTrue(env.AUTH_TRUST_HOST)) {
    if (env.AUTH_URL) warnings.push("AUTH_TRUST_HOST is not true; set AUTH_TRUST_HOST=true behind Railway's proxy.");
    else errors.push("AUTH_TRUST_HOST must be true (or AUTH_URL set), otherwise every login fails with UntrustedHost.");
  }

  if (isTrue(env.DEV_NOW_ENABLED)) {
    errors.push("DEV_NOW_ENABLED must not be set in production: it lets anyone shift the app's clock.");
  }

  return { errors, warnings };
}
