/**
 * Database-backed sessions for Auth.js.
 *
 * Auth.js v5 refuses the "database" session strategy when credentials is the
 * only provider, so `auth.ts` uses the "jwt" strategy with a custom
 * encode/decode: the cookie holds an opaque random token (not a JWT), and the
 * session itself is a row in the `Session` table. Deleting the row (logout,
 * deactivation, password reset) ends the session immediately.
 */
import { randomBytes } from "node:crypto";

import type { RoleName } from "./auth-schemas";
import { prisma } from "./db";

export const SESSION_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days
/** Extend a session's expiry at most once a day (one DB write per day per session). */
export const SESSION_UPDATE_AGE_SECONDS = 24 * 60 * 60;

export type StoredSession = {
  sessionToken: string;
  expires: Date;
  user: { id: string; email: string; name: string; role: RoleName };
};

export function newSessionToken(): string {
  return randomBytes(32).toString("base64url");
}

export function sessionExpiry(now: Date, maxAgeSeconds = SESSION_MAX_AGE_SECONDS): Date {
  return new Date(now.getTime() + maxAgeSeconds * 1000);
}

/** Whether a session should get a fresh expiry (pure). */
export function shouldExtendSession(
  expires: Date,
  now: Date,
  maxAgeSeconds = SESSION_MAX_AGE_SECONDS,
  updateAgeSeconds = SESSION_UPDATE_AGE_SECONDS,
): boolean {
  const lastExtended = expires.getTime() - maxAgeSeconds * 1000;
  return now.getTime() - lastExtended >= updateAgeSeconds * 1000;
}

export async function createSession(userId: string, now: Date): Promise<string> {
  const sessionToken = newSessionToken();
  await prisma.session.create({ data: { sessionToken, userId, expires: sessionExpiry(now) } });
  return sessionToken;
}

/** The live session for a token, or null if it is unknown, expired or its user is deactivated. */
export async function findSession(sessionToken: string, now: Date): Promise<StoredSession | null> {
  const session = await prisma.session.findUnique({
    where: { sessionToken },
    include: { user: { select: { id: true, email: true, name: true, role: true, active: true } } },
  });
  if (!session) return null;
  if (session.expires <= now || !session.user.active) {
    await prisma.session.deleteMany({ where: { sessionToken } });
    return null;
  }
  const { id, email, name, role } = session.user;
  return { sessionToken, expires: session.expires, user: { id, email, name, role } };
}

export async function extendSession(sessionToken: string, now: Date): Promise<void> {
  await prisma.session.updateMany({ where: { sessionToken }, data: { expires: sessionExpiry(now) } });
}

export async function deleteSession(sessionToken: string): Promise<void> {
  await prisma.session.deleteMany({ where: { sessionToken } });
}

/** End every session of a user, optionally keeping one (e.g. the current one). */
export async function deleteUserSessions(userId: string, keepSessionToken?: string): Promise<void> {
  await prisma.session.deleteMany({
    where: { userId, ...(keepSessionToken ? { sessionToken: { not: keepSessionToken } } : {}) },
  });
}
