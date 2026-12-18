import { describe, expect, it } from "vitest";

import { LAST_REVIEW_DATE, addDays, clampToLastReviewDay, firstReviewDueAt } from "./scheduler";
import { calendarDateIn } from "./exam";

describe("firstReviewDueAt", () => {
  it("is 3 days after the topic was learnt", () => {
    const learnt = new Date("2026-12-18T15:30:00Z");
    expect(firstReviewDueAt(learnt)).toEqual(new Date("2026-12-21T15:30:00Z"));
  });

  it("still falls on Jan 6 when learnt on Jan 3", () => {
    const due = firstReviewDueAt(new Date("2027-01-03T10:00:00Z"));
    expect(due).toEqual(new Date("2027-01-06T10:00:00Z"));
  });

  it("is pulled back to Jan 6 when it would land after it", () => {
    for (const learnt of ["2027-01-04T08:00:00Z", "2027-01-05T22:30:00Z", "2027-01-06T12:00:00Z"]) {
      const due = firstReviewDueAt(new Date(learnt));
      expect(calendarDateIn(due)).toBe(LAST_REVIEW_DATE);
      expect(due).toEqual(new Date("2027-01-05T23:00:00Z")); // midnight in Debrecen
    }
  });
});

describe("clampToLastReviewDay", () => {
  it("keeps every moment of Jan 6 (Debrecen time) and moves anything later to its start", () => {
    const lastMinute = new Date("2027-01-06T22:59:00Z"); // 23:59 in Debrecen
    expect(clampToLastReviewDay(lastMinute)).toBe(lastMinute);
    expect(clampToLastReviewDay(new Date("2027-01-06T23:00:00Z"))).toEqual(new Date("2027-01-05T23:00:00Z"));
    expect(clampToLastReviewDay(addDays(new Date("2027-01-06T12:00:00Z"), 30))).toEqual(
      new Date("2027-01-05T23:00:00Z"),
    );
  });
});
