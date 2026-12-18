import { describe, expect, it, vi } from "vitest";

// Only the pure helpers are tested here; the Prisma calls are covered by the
// end-to-end walkthrough. Stub the client so importing doesn't connect.
vi.mock("./db", () => ({ prisma: {} }));

const { SESSION_MAX_AGE_SECONDS, newSessionToken, sessionExpiry, shouldExtendSession } = await import("./session-store");

const NOW = new Date("2026-12-18T12:00:00Z");
const DAY = 86_400_000;

describe("session expiry", () => {
  it("lasts 30 days", () => {
    expect(SESSION_MAX_AGE_SECONDS).toBe(30 * 24 * 60 * 60);
    expect(sessionExpiry(NOW).getTime() - NOW.getTime()).toBe(30 * DAY);
  });

  it("is extended at most once a day", () => {
    const fresh = sessionExpiry(NOW);
    expect(shouldExtendSession(fresh, NOW)).toBe(false);
    expect(shouldExtendSession(fresh, new Date(NOW.getTime() + DAY - 1))).toBe(false);
    expect(shouldExtendSession(fresh, new Date(NOW.getTime() + DAY))).toBe(true);
  });
});

describe("newSessionToken", () => {
  it("is a long random url-safe string", () => {
    const tokens = new Set(Array.from({ length: 20 }, newSessionToken));
    expect(tokens.size).toBe(20);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });
});
