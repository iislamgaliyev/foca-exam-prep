/**
 * Session guards for pages, layouts and server actions. Every server action
 * and every query of per-user data starts with `requireUser()` (or
 * `requireAdmin()`) and uses the returned `id`, never a client-sent user id.
 */
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";

import { auth } from "@/auth";

import { checkAccess, type SessionUser } from "./access";
import { SESSION_COOKIE_NAMES } from "./session-cookie";

/** The signed-in user, or null. Cached for the duration of one request. */
export const currentUser = cache(async (): Promise<SessionUser | null> => {
  const session = await auth();
  const user = session?.user;
  if (!user?.id || !user.role) return null;
  return { id: user.id, email: user.email ?? "", name: user.name ?? "", role: user.role };
});

/** The signed-in user; redirects to /login when signed out. */
export async function requireUser(): Promise<SessionUser> {
  const user = await currentUser();
  if (!user || checkAccess(user, "user") !== "allow") redirect("/login");
  return user;
}

/** The signed-in admin; redirects to /login when signed out, 404 for other roles. */
export async function requireAdmin(): Promise<SessionUser> {
  const user = await currentUser();
  const decision = checkAccess(user, "admin");
  if (!user || decision === "unauthenticated") redirect("/login");
  if (decision === "forbidden") notFound();
  return user;
}

/** The signed-in student; redirects to /login when signed out, 404 for admins (mirrors `requireAdmin()`). */
export async function requireStudent(): Promise<SessionUser> {
  const user = await currentUser();
  const decision = checkAccess(user, "student");
  if (!user || decision === "unauthenticated") redirect("/login");
  if (decision === "forbidden") notFound();
  return user;
}

/** The raw session token of the current request (to keep it when ending other sessions). */
export async function currentSessionToken(): Promise<string | undefined> {
  const jar = await cookies();
  for (const name of SESSION_COOKIE_NAMES) {
    const value = jar.get(name)?.value;
    if (value) return value;
  }
  return undefined;
}
