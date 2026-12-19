/**
 * Role rules (pure). `lib/auth-guard.ts` turns the decision into a redirect
 * (signed out) or a 404 (signed in without the right role). "student" pages
 * (the user guide) are for students only: admins get a 404 there.
 */
import type { RoleName } from "./auth-schemas";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: RoleName;
};

export type AccessDecision = "allow" | "unauthenticated" | "forbidden";

export type AccessLevel = "user" | "admin" | "student";

export function checkAccess(user: SessionUser | null | undefined, required: AccessLevel): AccessDecision {
  if (!user) return "unauthenticated";
  if (required === "admin" && user.role !== "ADMIN") return "forbidden";
  if (required === "student" && user.role !== "STUDENT") return "forbidden";
  return "allow";
}

export function isAdmin(user: Pick<SessionUser, "role"> | null | undefined): boolean {
  return user?.role === "ADMIN";
}

/** Students get the user guide (nav item, help links); admins don't. */
export function isStudent(user: Pick<SessionUser, "role"> | null | undefined): boolean {
  return user?.role === "STUDENT";
}

/** Whether `actor` may deactivate or demote `targetId` (admins can't lock themselves out). */
export function canChangeOwnAccess(actor: SessionUser, targetId: string): boolean {
  return actor.id !== targetId;
}
