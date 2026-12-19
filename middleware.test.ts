// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { isPublicPath } from "@/lib/session-cookie";

import { config, middleware } from "./middleware";

function request(path: string, cookie?: string) {
  return new NextRequest(new URL(path, "http://localhost:3000"), {
    headers: cookie ? { cookie } : undefined,
  });
}

describe("middleware", () => {
  it("redirects signed-out visitors to /login with a callbackUrl", () => {
    const res = middleware(request("/topics/relational-model?tab=quiz"));
    expect(res.status).toBe(307);
    const location = new URL(res.headers.get("location")!);
    expect(location.pathname).toBe("/login");
    expect(location.searchParams.get("callbackUrl")).toBe("/topics/relational-model?tab=quiz");
  });

  it("redirects / to /login without a callbackUrl", () => {
    const res = middleware(request("/"));
    expect(res.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("protects admin and account pages too", () => {
    for (const path of ["/admin/users", "/account", "/reviews", "/stats"]) {
      expect(new URL(middleware(request(path)).headers.get("location")!).pathname).toBe("/login");
    }
  });

  it("answers signed-out API calls with 401 instead of a redirect", async () => {
    const res = middleware(request("/api/something"));
    expect(res.status).toBe(401);
    await expect(res.json()).resolves.toEqual({ error: "Unauthorized" });
  });

  it("lets /login, the Auth.js endpoints and the health check through", () => {
    for (const path of ["/login", "/api/auth/session", "/api/auth/signout", "/api/health"]) {
      expect(middleware(request(path)).headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("lets requests with a session cookie through (http and https cookie names)", () => {
    for (const cookie of ["authjs.session-token=abc", "__Secure-authjs.session-token=abc"]) {
      const res = middleware(request("/topics", cookie));
      expect(res.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("treats an empty session cookie as signed out", () => {
    expect(middleware(request("/topics", "authjs.session-token=")).status).toBe(307);
  });

  it("does not run for Next.js internals and static files", () => {
    const matcher = new RegExp(`^${config.matcher[0]}$`);
    expect(matcher.test("/topics")).toBe(true);
    expect(matcher.test("/_next/static/chunks/app.js")).toBe(false);
    expect(matcher.test("/favicon.ico")).toBe(false);
    expect(matcher.test("/logo.svg")).toBe(false);
  });
});

describe("isPublicPath", () => {
  it("only /login, /api/health and /api/auth/* are public", () => {
    expect(isPublicPath("/login")).toBe(true);
    expect(isPublicPath("/api/health")).toBe(true);
    expect(isPublicPath("/api/health/extra")).toBe(false);
    expect(isPublicPath("/api/healthz")).toBe(false);
    expect(isPublicPath("/api/auth/callback/credentials")).toBe(true);
    expect(isPublicPath("/login/extra")).toBe(false);
    expect(isPublicPath("/api/authx")).toBe(false);
    expect(isPublicPath("/")).toBe(false);
  });
});
