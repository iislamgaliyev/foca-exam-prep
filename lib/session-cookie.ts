/**
 * Auth.js session cookie names. Over HTTPS Auth.js uses the `__Secure-`
 * prefixed name. Kept free of server-only imports so `middleware.ts` (Edge
 * runtime) can use it.
 */
export const SESSION_COOKIE = "authjs.session-token";
export const SECURE_SESSION_COOKIE = `__Secure-${SESSION_COOKIE}`;
export const SESSION_COOKIE_NAMES = [SECURE_SESSION_COOKIE, SESSION_COOKIE] as const;

/** Paths that are reachable without a session (`/api/health` is Railway's health check). */
export function isPublicPath(pathname: string): boolean {
  return pathname === "/login" || pathname === "/api/health" || pathname.startsWith("/api/auth/");
}
