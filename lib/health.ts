/**
 * Health check used by Railway (`/api/health`, see `railway.json`). Healthy
 * means the app is up *and* can reach the database. Pure apart from the
 * injected `ping`, so it is unit-tested without a database.
 */

export type HealthResult =
  | { status: 200; body: { status: "ok"; database: "ok" } }
  | { status: 503; body: { status: "error"; database: "unreachable" | "timeout" } };

/** How long the database may take to answer before the check fails. */
export const HEALTH_TIMEOUT_MS = 5_000;

const TIMED_OUT = Symbol("timeout");

export async function checkHealth(
  ping: () => Promise<unknown>,
  timeoutMs: number = HEALTH_TIMEOUT_MS,
): Promise<HealthResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<typeof TIMED_OUT>((resolve) => {
    timer = setTimeout(() => resolve(TIMED_OUT), timeoutMs);
  });
  try {
    const outcome = await Promise.race([ping(), timeout]);
    if (outcome === TIMED_OUT) return { status: 503, body: { status: "error", database: "timeout" } };
    return { status: 200, body: { status: "ok", database: "ok" } };
  } catch {
    // Don't leak connection strings or driver messages to an unauthenticated caller.
    return { status: 503, body: { status: "error", database: "unreachable" } };
  } finally {
    clearTimeout(timer);
  }
}
