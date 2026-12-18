import { describe, expect, it } from "vitest";

import {
  ATTEMPT_WINDOW_MS,
  MAX_FAILED_ATTEMPTS,
  clientIp,
  combineLockouts,
  lockoutState,
  minutesUntil,
  windowStart,
  type LoginAttemptRecord,
} from "./rate-limit";

const NOW = new Date("2026-12-18T12:00:00Z");
const minutesAgo = (m: number) => new Date(NOW.getTime() - m * 60_000);
const fail = (m: number): LoginAttemptRecord => ({ success: false, createdAt: minutesAgo(m) });
const ok = (m: number): LoginAttemptRecord => ({ success: true, createdAt: minutesAgo(m) });

describe("lockoutState", () => {
  it("uses 5 failures in 15 minutes", () => {
    expect(MAX_FAILED_ATTEMPTS).toBe(5);
    expect(ATTEMPT_WINDOW_MS).toBe(15 * 60_000);
    expect(windowStart(NOW)).toEqual(minutesAgo(15));
  });

  it("is not locked with no attempts or fewer than 5 failures", () => {
    expect(lockoutState([], NOW)).toEqual({ locked: false });
    expect(lockoutState([fail(1), fail(2), fail(3), fail(4)], NOW)).toEqual({ locked: false });
  });

  it("locks after the 5th failure, until 15 minutes after the 5th most recent failure", () => {
    const state = lockoutState([fail(10), fail(8), fail(6), fail(4), fail(2)], NOW);
    expect(state).toEqual({ locked: true, retryAt: new Date(minutesAgo(10).getTime() + ATTEMPT_WINDOW_MS) });
  });

  it("with more than 5 failures, unlocks when the count in the window drops below 5", () => {
    // 6 failures: the oldest one doesn't matter; the 5th most recent (11 min ago) decides.
    const state = lockoutState([fail(14), fail(11), fail(9), fail(5), fail(3), fail(1)], NOW);
    expect(state).toEqual({ locked: true, retryAt: new Date(minutesAgo(11).getTime() + ATTEMPT_WINDOW_MS) });
  });

  it("ignores failures older than the window", () => {
    expect(lockoutState([fail(20), fail(16), fail(15), fail(3), fail(2), fail(1)], NOW)).toEqual({ locked: false });
  });

  it("ends exactly 15 minutes after the deciding failure", () => {
    const attempts = [fail(10), fail(9), fail(8), fail(7), fail(6)];
    const retryAt = new Date(minutesAgo(10).getTime() + ATTEMPT_WINDOW_MS);
    expect(lockoutState(attempts, new Date(retryAt.getTime() - 1)).locked).toBe(true);
    expect(lockoutState(attempts, retryAt).locked).toBe(false);
  });

  it("only counts failures after the latest success", () => {
    expect(lockoutState([fail(10), fail(9), fail(8), fail(7), ok(6), fail(5)], NOW)).toEqual({ locked: false });
    expect(lockoutState([ok(12), fail(5), fail(4), fail(3), fail(2), fail(1)], NOW).locked).toBe(true);
  });

  it("does not depend on input order", () => {
    const shuffled = [fail(2), fail(10), fail(6), fail(4), fail(8)];
    expect(lockoutState(shuffled, NOW)).toEqual(lockoutState([fail(10), fail(8), fail(6), fail(4), fail(2)], NOW));
  });

  it("ignores attempts dated in the future", () => {
    const future = (m: number): LoginAttemptRecord => ({ success: false, createdAt: minutesAgo(-m) });
    expect(lockoutState([future(1), future(2), future(3), future(4), future(5)], NOW)).toEqual({ locked: false });
  });
});

describe("combineLockouts", () => {
  it("is locked if either key is, until the later end", () => {
    const early = { locked: true as const, retryAt: minutesAgo(-3) };
    const late = { locked: true as const, retryAt: minutesAgo(-9) };
    expect(combineLockouts({ locked: false }, { locked: false })).toEqual({ locked: false });
    expect(combineLockouts({ locked: false }, early)).toEqual(early);
    expect(combineLockouts(late, early)).toEqual(late);
    expect(combineLockouts(early, late)).toEqual(late);
  });
});

describe("minutesUntil", () => {
  it("rounds up and is at least 1", () => {
    expect(minutesUntil(minutesAgo(-15), NOW)).toBe(15);
    expect(minutesUntil(new Date(NOW.getTime() + 61_000), NOW)).toBe(2);
    expect(minutesUntil(new Date(NOW.getTime() + 1_000), NOW)).toBe(1);
    expect(minutesUntil(minutesAgo(1), NOW)).toBe(1);
  });
});

describe("clientIp", () => {
  it("takes the first x-forwarded-for entry", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "203.0.113.7, 10.0.0.1" }))).toBe("203.0.113.7");
  });

  it("falls back to x-real-ip, then 'unknown'", () => {
    expect(clientIp(new Headers({ "x-real-ip": " 198.51.100.2 " }))).toBe("198.51.100.2");
    expect(clientIp(new Headers({ "x-forwarded-for": " " }))).toBe("unknown");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});
