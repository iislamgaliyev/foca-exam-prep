import { describe, expect, it } from "vitest";
import { EXAM_DATE, calendarDateIn, countdownLabel, daysUntilExam, formatExamDate } from "./exam";

describe("daysUntilExam", () => {
  it("counts whole calendar days to 7 January 2027", () => {
    expect(EXAM_DATE).toBe("2027-01-07");
    expect(daysUntilExam(new Date("2026-12-18T10:00:00Z"))).toBe(20);
    expect(daysUntilExam(new Date("2026-12-31T12:00:00Z"))).toBe(7);
    expect(daysUntilExam(new Date("2027-01-06T12:00:00Z"))).toBe(1);
  });

  it("is 0 on exam day and negative afterwards", () => {
    expect(daysUntilExam(new Date("2027-01-07T08:00:00Z"))).toBe(0);
    expect(daysUntilExam(new Date("2027-01-08T08:00:00Z"))).toBe(-1);
  });

  it("does not depend on the time of day", () => {
    // 00:30 and 23:30 Budapest time (CET = UTC+1) on 18 Dec are the same day.
    expect(daysUntilExam(new Date("2026-12-17T23:30:00Z"))).toBe(20);
    expect(daysUntilExam(new Date("2026-12-18T22:30:00Z"))).toBe(20);
  });

  it("uses the Budapest calendar date, not UTC", () => {
    // 23:30 UTC on 6 Jan is already 00:30 on 7 Jan in Budapest: exam day.
    const lateUtc = new Date("2027-01-06T23:30:00Z");
    expect(calendarDateIn(lateUtc)).toBe("2027-01-07");
    expect(calendarDateIn(lateUtc, "UTC")).toBe("2027-01-06");
    expect(daysUntilExam(lateUtc)).toBe(0);
  });

  it("handles summer time (CEST = UTC+2)", () => {
    // 22:30 UTC on 1 Jul is 00:30 on 2 Jul in Budapest.
    expect(calendarDateIn(new Date("2026-07-01T22:30:00Z"))).toBe("2026-07-02");
  });

  it("accepts a custom exam date and rejects malformed ones", () => {
    expect(daysUntilExam(new Date("2026-12-18T10:00:00Z"), "2026-12-25")).toBe(7);
    expect(() => daysUntilExam(new Date(), "7 Jan 2027")).toThrow(/Invalid ISO date/);
  });
});

describe("countdownLabel", () => {
  it.each([
    [20, "20 days to go"],
    [2, "2 days to go"],
    [1, "1 day to go"],
    [0, "Exam day"],
    [-3, "Exam finished"],
  ])("%i → %s", (days, label) => {
    expect(countdownLabel(days)).toBe(label);
  });
});

describe("formatExamDate", () => {
  it("formats the exam date in British style", () => {
    expect(formatExamDate()).toBe("7 January 2027");
  });
});
