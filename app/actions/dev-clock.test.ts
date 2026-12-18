import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ current: { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" } as unknown }));
const jar = vi.hoisted(() => ({ set: vi.fn(), delete: vi.fn() }));

vi.mock("@/lib/auth-guard", () => ({
  requireUser: vi.fn(async () => {
    if (!user.current) throw new Error("REDIRECT:/login");
    return user.current;
  }),
}));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => jar) }));

const { setDevClock } = await import("./dev-clock");
const { DEV_NOW_COOKIE } = await import("@/lib/dev-clock");

const DAY = 86_400_000;

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  jar.set.mockReset();
  jar.delete.mockReset();
  vi.stubEnv("NODE_ENV", "development");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("setDevClock", () => {
  it("requires a signed-in user", async () => {
    user.current = null;
    await expect(setDevClock({ days: 3 })).rejects.toThrow("REDIRECT:/login");
    expect(jar.set).not.toHaveBeenCalled();
  });

  it("is refused when the override is disabled (production)", async () => {
    vi.stubEnv("NODE_ENV", "production");
    await expect(setDevClock({ days: 3 })).resolves.toEqual({ ok: false, error: "The dev clock is disabled." });
    expect(jar.set).not.toHaveBeenCalled();
    expect(jar.delete).not.toHaveBeenCalled();
  });

  it("stores the offset in an http-only cookie", async () => {
    await expect(setDevClock({ days: 3 })).resolves.toEqual({ ok: true, offsetMs: 3 * DAY });
    expect(jar.set).toHaveBeenCalledWith(DEV_NOW_COOKIE, String(3 * DAY), expect.objectContaining({ httpOnly: true, path: "/" }));
  });

  it("deletes the cookie on reset", async () => {
    await expect(setDevClock({ days: 0 })).resolves.toEqual({ ok: true, offsetMs: 0 });
    expect(jar.delete).toHaveBeenCalledWith(DEV_NOW_COOKIE);
    expect(jar.set).not.toHaveBeenCalled();
  });

  it("rejects fractional and out-of-range days", async () => {
    for (const days of [1.5, 61, -61, Number.NaN]) {
      await expect(setDevClock({ days })).resolves.toMatchObject({ ok: false });
    }
    expect(jar.set).not.toHaveBeenCalled();
  });
});
