import { beforeEach, describe, expect, it, vi } from "vitest";

// requireUser()/requireAdmin() wired to a fake session, with Next's redirect()
// and notFound() replaced by throwing markers (the real ones throw too).
const session = vi.hoisted(() => ({ current: null as unknown }));
const cookieJar = vi.hoisted(() => ({ values: new Map<string, string>() }));

vi.mock("@/auth", () => ({ auth: vi.fn(async () => session.current) }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
}));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: (name: string) => (cookieJar.values.has(name) ? { name, value: cookieJar.values.get(name) } : undefined),
  })),
}));

const { currentSessionToken, requireAdmin, requireStudent, requireUser } = await import("./auth-guard");

const studentSession = { user: { id: "s1", email: "s@x.io", name: "Sam", role: "STUDENT" }, expires: "" };
const adminSession = { user: { id: "a1", email: "a@x.io", name: "Ada", role: "ADMIN" }, expires: "" };

beforeEach(() => {
  session.current = null;
  cookieJar.values.clear();
});

describe("requireUser", () => {
  it("redirects to /login when signed out", async () => {
    await expect(requireUser()).rejects.toThrow("REDIRECT:/login");
  });

  it("redirects when the session has no user id or role", async () => {
    session.current = { user: { email: "x@y.z" }, expires: "" };
    await expect(requireUser()).rejects.toThrow("REDIRECT:/login");
  });

  it("returns the signed-in user", async () => {
    session.current = studentSession;
    await expect(requireUser()).resolves.toEqual({ id: "s1", email: "s@x.io", name: "Sam", role: "STUDENT" });
  });
});

describe("requireAdmin", () => {
  it("redirects to /login when signed out", async () => {
    await expect(requireAdmin()).rejects.toThrow("REDIRECT:/login");
  });

  it("gives students a 404", async () => {
    session.current = studentSession;
    await expect(requireAdmin()).rejects.toThrow("NOT_FOUND");
  });

  it("returns the admin", async () => {
    session.current = adminSession;
    await expect(requireAdmin()).resolves.toMatchObject({ id: "a1", role: "ADMIN" });
  });
});

describe("requireStudent", () => {
  it("redirects to /login when signed out", async () => {
    await expect(requireStudent()).rejects.toThrow("REDIRECT:/login");
  });

  it("gives admins a 404", async () => {
    session.current = adminSession;
    await expect(requireStudent()).rejects.toThrow("NOT_FOUND");
  });

  it("returns the student", async () => {
    session.current = studentSession;
    await expect(requireStudent()).resolves.toMatchObject({ id: "s1", role: "STUDENT" });
  });
});

describe("currentSessionToken", () => {
  it("reads the secure cookie first, then the plain one", async () => {
    await expect(currentSessionToken()).resolves.toBeUndefined();
    cookieJar.values.set("authjs.session-token", "plain");
    await expect(currentSessionToken()).resolves.toBe("plain");
    cookieJar.values.set("__Secure-authjs.session-token", "secure");
    await expect(currentSessionToken()).resolves.toBe("secure");
  });
});
