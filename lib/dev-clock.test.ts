import { describe, expect, it } from "vitest";

import { MAX_DEV_OFFSET_DAYS, applyOffset, daysToOffset, devClockEnabled, formatOffset, parseOffset } from "./dev-clock";

const DAY = 86_400_000;

describe("devClockEnabled", () => {
  it("is on in development, or when explicitly enabled", () => {
    expect(devClockEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(devClockEnabled({ NODE_ENV: "production", DEV_NOW_ENABLED: "true" })).toBe(true);
  });

  it("is off in production and tests by default", () => {
    expect(devClockEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(devClockEnabled({ NODE_ENV: "production", DEV_NOW_ENABLED: "1" })).toBe(false);
    expect(devClockEnabled({ NODE_ENV: "test" })).toBe(false);
    expect(devClockEnabled({})).toBe(false);
  });
});

describe("parseOffset", () => {
  it("reads a whole number of milliseconds", () => {
    expect(parseOffset(String(3 * DAY))).toBe(3 * DAY);
    expect(parseOffset(String(-DAY))).toBe(-DAY);
    expect(parseOffset("0")).toBe(0);
  });

  it("ignores missing, malformed and out-of-range values", () => {
    for (const value of [undefined, null, "", "abc", "1e9", "1.5", " 5", String((MAX_DEV_OFFSET_DAYS + 1) * DAY)]) {
      expect(parseOffset(value)).toBe(0);
    }
  });
});

describe("daysToOffset", () => {
  it("converts days to milliseconds within the limit", () => {
    expect(daysToOffset(3)).toBe(3 * DAY);
    expect(daysToOffset(-MAX_DEV_OFFSET_DAYS)).toBe(-MAX_DEV_OFFSET_DAYS * DAY);
    expect(() => daysToOffset(MAX_DEV_OFFSET_DAYS + 1)).toThrow(RangeError);
    expect(() => daysToOffset(Number.NaN)).toThrow(RangeError);
  });
});

describe("applyOffset and formatOffset", () => {
  it("shifts the real time", () => {
    expect(applyOffset(new Date("2026-12-18T12:00:00Z"), 3 * DAY)).toEqual(new Date("2026-12-21T12:00:00Z"));
  });

  it("formats the offset", () => {
    expect(formatOffset(0)).toBe("now");
    expect(formatOffset(3 * DAY)).toBe("+3 d");
    expect(formatOffset(-1.5 * DAY)).toBe("−1 d 12 h");
    expect(formatOffset(2 * 3_600_000)).toBe("+2 h");
    expect(formatOffset(1000)).toBe("now");
  });
});
