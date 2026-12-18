/**
 * Route protection. Runs on the Edge runtime, where Prisma isn't available,
 * so this is an optimistic check: no session cookie → redirect to /login.
 * The real check (does the session exist, is the user active?) happens in
 * `requireUser()` / `requireAdmin()`, which every protected layout, page and
 * server action calls.
 */
import { NextResponse, type NextRequest } from "next/server";

import { SESSION_COOKIE_NAMES, isPublicPath } from "@/lib/session-cookie";

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (isPublicPath(pathname)) return NextResponse.next();

  const hasSession = SESSION_COOKIE_NAMES.some((name) => request.cookies.get(name)?.value);
  if (hasSession) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";
  if (pathname !== "/") loginUrl.searchParams.set("callbackUrl", `${pathname}${search}`);
  return NextResponse.redirect(loginUrl);
}

export const config = {
  // Everything except Next.js internals and static files in /public.
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|txt|xml)$).*)"],
};
