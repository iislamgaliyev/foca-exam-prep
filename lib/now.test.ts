import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => ({ value: undefined as string | undefined, get: vi.fn() }));
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: jar.get })),
}));

const { getNow, getDevOffset } = await import("./now");
const { DEV_NOW_COOKIE } = await import("./dev-clock");

const DAY = 86_400_000;
const real = new Date("2026-12-18T12:00:00Z");

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(real);
  jar.get.mockReset().mockImplementation((name: string) =>
    name === DEV_NOW_COOKIE && jar.value !== undefined ? { name, value: jar.value } : undefined,
  );
  jar.value = String(3 * DAY);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("getNow", () => {
  it("is the real time when the override is disabled, whatever the cookie says", async () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(await getNow()).toEqual(real);
    expect(await getDevOffset()).toBe(0);
    expect(jar.get).not.toHaveBeenCalled();
  });

  it("applies the cookie's offset in development", async () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(await getNow()).toEqual(new Date("2026-12-21T12:00:00Z"));
    jar.value = undefined;
    expect(await getNow()).toEqual(real);
    jar.value = "garbage";
    expect(await getNow()).toEqual(real);
  });

  it("applies it in a production build only with DEV_NOW_ENABLED=true", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("DEV_NOW_ENABLED", "true");
    expect(await getNow()).toEqual(new Date("2026-12-21T12:00:00Z"));
  });
});
