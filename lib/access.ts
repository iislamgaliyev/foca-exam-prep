/**
 * Role rules (pure). `lib/auth-guard.ts` turns the decision into a redirect
 * (signed out) or a 404 (signed in without the right role).
 */
import type { RoleName } from "./auth-schemas";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: RoleName;
};

export type AccessDecision = "allow" | "unauthenticated" | "forbidden";

export function checkAccess(user: SessionUser | null | undefined, required: "user" | "admin"): AccessDecision {
  if (!user) return "unauthenticated";
  if (required === "admin" && user.role !== "ADMIN") return "forbidden";
  return "allow";
}

export function isAdmin(user: Pick<SessionUser, "role"> | null | undefined): boolean {
  return user?.role === "ADMIN";
}

/** Whether `actor` may deactivate or demote `targetId` (admins can't lock themselves out). */
export function canChangeOwnAccess(actor: SessionUser, targetId: string): boolean {
  return actor.id !== targetId;
}
