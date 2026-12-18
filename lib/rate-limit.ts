/**
 * Login rate limiting (pure; takes `now`).
 *
 * Rule: 5 failed logins for the same email, or from the same IP, within 15
 * minutes lock that email/IP out for 15 minutes. Only failures after the most
 * recent successful login for that key count. Attempts made while locked out
 * are rejected without checking the password and are not recorded, so the
 * lockout ends exactly 15 minutes after the failure that triggered it.
 */

export const MAX_FAILED_ATTEMPTS = 5;
export const ATTEMPT_WINDOW_MS = 15 * 60 * 1000;

export type LoginAttemptRecord = {
  success: boolean;
  createdAt: Date;
};

export type LockoutState = { locked: false } | { locked: true; retryAt: Date };

/** Start of the window that `lockoutState` looks at (query attempts since then). */
export function windowStart(now: Date): Date {
  return new Date(now.getTime() - ATTEMPT_WINDOW_MS);
}

/** Lockout state for one key (an email or an IP), given its recent attempts in any order. */
export function lockoutState(attempts: readonly LoginAttemptRecord[], now: Date): LockoutState {
  const since = windowStart(now).getTime();
  const recent = attempts
    .filter((a) => a.createdAt.getTime() > since && a.createdAt.getTime() <= now.getTime())
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  const failures: Date[] = [];
  for (const attempt of recent) {
    if (attempt.success) break; // a successful login resets the count
    failures.push(attempt.createdAt);
  }

  if (failures.length < MAX_FAILED_ATTEMPTS) return { locked: false };
  // Still locked while at least MAX failures remain in the window, i.e. until
  // the MAX-th most recent failure ages out.
  const deciding = failures[MAX_FAILED_ATTEMPTS - 1];
  return { locked: true, retryAt: new Date(deciding.getTime() + ATTEMPT_WINDOW_MS) };
}

/** Combine the email and IP lockouts: locked if either is, until the later one ends. */
export function combineLockouts(...states: LockoutState[]): LockoutState {
  let retryAt: Date | null = null;
  for (const state of states) {
    if (state.locked && (!retryAt || state.retryAt > retryAt)) retryAt = state.retryAt;
  }
  return retryAt ? { locked: true, retryAt } : { locked: false };
}

/** Whole minutes until `retryAt`, at least 1. */
export function minutesUntil(retryAt: Date, now: Date): number {
  return Math.max(1, Math.ceil((retryAt.getTime() - now.getTime()) / 60_000));
}

/**
 * The client IP from proxy headers. Railway (like most proxies) appends the
 * real client address to `x-forwarded-for`; the first entry is the client.
 */
export function clientIp(headers: Pick<Headers, "get">): string {
  const forwarded = headers.get("x-forwarded-for");
  const first = forwarded?.split(",")[0]?.trim();
  if (first) return first;
  return headers.get("x-real-ip")?.trim() || "unknown";
}
