/**
 * The credentials check behind the login form: rate limit → password check →
 * record the attempt. Database access is injected (`LoginStore`) so the flow
 * can be unit-tested; `auth.ts` wires it to Prisma.
 */
import type { RoleName } from "./auth-schemas";
import { verifyAgainstDummy, verifyPassword } from "./password";
import { combineLockouts, lockoutState, windowStart, type LoginAttemptRecord } from "./rate-limit";

export type LoginUser = {
  id: string;
  email: string;
  name: string;
  role: RoleName;
  active: boolean;
  passwordHash: string;
};

export type LoginStore = {
  findUserByEmail(email: string): Promise<LoginUser | null>;
  /** Attempts for this email, and from this IP, made after `since`. */
  recentAttempts(email: string, ip: string, since: Date): Promise<{
    byEmail: LoginAttemptRecord[];
    byIp: LoginAttemptRecord[];
  }>;
  recordAttempt(attempt: { email: string; ip: string; success: boolean; createdAt: Date }): Promise<void>;
  markLoggedIn(userId: string, at: Date): Promise<void>;
};

export type LoginResult =
  | { ok: true; user: { id: string; email: string; name: string; role: RoleName } }
  | { ok: false; reason: "invalid" }
  | { ok: false; reason: "locked"; retryAt: Date };

/**
 * Check a login. `email` must already be normalised (trimmed, lower-case).
 * Unknown email, wrong password and deactivated account all give "invalid",
 * so the response never reveals which accounts exist.
 */
export async function attemptLogin(
  input: { email: string; password: string; ip: string },
  store: LoginStore,
  now: Date,
): Promise<LoginResult> {
  const { email, password, ip } = input;

  const { byEmail, byIp } = await store.recentAttempts(email, ip, windowStart(now));
  const lockout = combineLockouts(lockoutState(byEmail, now), lockoutState(byIp, now));
  if (lockout.locked) return { ok: false, reason: "locked", retryAt: lockout.retryAt };

  const user = await store.findUserByEmail(email);
  const passwordOk = user ? await verifyPassword(password, user.passwordHash) : await verifyAgainstDummy(password);
  const success = Boolean(user && user.active && passwordOk);

  await store.recordAttempt({ email, ip, success, createdAt: now });
  if (!success || !user) return { ok: false, reason: "invalid" };

  await store.markLoggedIn(user.id, now);
  return { ok: true, user: { id: user.id, email: user.email, name: user.name, role: user.role } };
}

/** Only allow redirects to a path on this site (no "//evil.com", no absolute URLs). */
export function safeCallbackUrl(value: unknown, fallback = "/"): string {
  if (typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value === "/login" || value.startsWith("/login?") || value.startsWith("/api/auth")) return fallback;
  return value;
}
