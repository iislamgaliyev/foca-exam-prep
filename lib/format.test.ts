import { describe, expect, it } from "vitest";

import { formatDateTime, initials } from "./format";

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
