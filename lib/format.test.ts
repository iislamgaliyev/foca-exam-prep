import { describe, expect, it } from "vitest";

import { formatClock, formatDateTime, formatDuration, formatShortDate, formatTime, initials } from "./format";

describe("initials", () => {
  it("uses the first and last name", () => {
    expect(initials("Ada Lovelace", "a@x.io")).toBe("AL");
    expect(initials("  ada  king lovelace ", "a@x.io")).toBe("AL");
    expect(initials("Sam", "s@x.io")).toBe("S");
  });

  it("falls back to the email", () => {
    expect(initials("", "zoe@x.io")).toBe("Z");
    expect(initials("", "")).toBe("?");
  });
});

describe("formatDateTime", () => {
  it("formats in Budapest time", () => {
    expect(formatDateTime(new Date("2026-12-18T14:20:00Z"))).toBe("18 Dec 2026, 15:20");
  });

  it("shows a fallback for null", () => {
    expect(formatDateTime(null)).toBe("Never");
    expect(formatDateTime(undefined, "—")).toBe("—");
  });
});

describe("formatDuration", () => {
  it("shows a dash when nothing has been tracked", () => {
    expect(formatDuration(0)).toBe("—");
    expect(formatDuration(-5)).toBe("—");
    expect(formatDuration(Number.NaN)).toBe("—");
  });

  it("formats seconds, minutes and hours", () => {
    expect(formatDuration(30)).toBe("< 1 min");
    expect(formatDuration(60)).toBe("1 min");
    expect(formatDuration(45 * 60 + 59)).toBe("45 min");
    expect(formatDuration(3600)).toBe("1 h 00 min");
    expect(formatDuration(3600 + 5 * 60)).toBe("1 h 05 min");
    expect(formatDuration(26 * 3600 + 30 * 60)).toBe("26 h 30 min");
  });
});

describe("formatShortDate", () => {
  it("uses the Budapest calendar date", () => {
    expect(formatShortDate(new Date("2026-12-21T10:00:00Z"))).toBe("21 Dec");
    // 23:30 UTC on 31 Dec is already 1 Jan in Budapest.
    expect(formatShortDate(new Date("2026-12-31T23:30:00Z"))).toBe("1 Jan");
  });
});

describe("formatClock", () => {
  it("shows minutes:seconds under an hour and h:mm:ss after", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(9)).toBe("0:09");
    expect(formatClock(754)).toBe("12:34");
    expect(formatClock(3723)).toBe("1:02:03");
    expect(formatClock(36_000)).toBe("10:00:00");
  });

  it("floors fractions and clamps bad input to zero", () => {
    expect(formatClock(59.9)).toBe("0:59");
    expect(formatClock(-5)).toBe("0:00");
    expect(formatClock(Number.NaN)).toBe("0:00");
  });
});

describe("formatTime", () => {
  it("shows hours and minutes in the exam's time zone", () => {
    expect(formatTime(new Date("2026-12-18T14:05:00Z"))).toBe("15:05");
  });
});
