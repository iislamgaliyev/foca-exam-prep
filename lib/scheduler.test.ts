import { describe, expect, it } from "vitest";

import {
  LAST_REVIEW_DATE,
  REVIEW_STAGES,
  addDays,
  clampToLastReviewDay,
  daysUntilDue,
  dueLabel,
  firstReviewDueAt,
  groupReviews,
  isReviewDue,
  nextReview,
  reviewBucket,
} from "./scheduler";
import { calendarDateIn } from "./exam";

const JAN6_MIDNIGHT = new Date("2027-01-05T23:00:00Z"); // 00:00 on Jan 6 in Debrecen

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
      expect(due).toEqual(JAN6_MIDNIGHT);
    }
  });
});

describe("clampToLastReviewDay", () => {
  it("keeps every moment of Jan 6 (Debrecen time) and moves anything later to its start", () => {
    const lastMinute = new Date("2027-01-06T22:59:00Z"); // 23:59 in Debrecen
    expect(clampToLastReviewDay(lastMinute)).toBe(lastMinute);
    expect(clampToLastReviewDay(new Date("2027-01-06T23:00:00Z"))).toEqual(JAN6_MIDNIGHT);
    expect(clampToLastReviewDay(addDays(new Date("2027-01-06T12:00:00Z"), 30))).toEqual(JAN6_MIDNIGHT);
  });
});

describe("nextReview", () => {
  const now = new Date("2026-12-21T09:00:00Z");

  it("moves a passed review on to the next stage: 5 days after stage 1, 7 days after stage 2", () => {
    expect(nextReview(1, true, now)).toEqual({ mastered: false, stage: 2, dueAt: new Date("2026-12-26T09:00:00Z") });
    expect(nextReview(2, true, now)).toEqual({ mastered: false, stage: 3, dueAt: new Date("2026-12-28T09:00:00Z") });
  });

  it("masters the topic after passing the last stage", () => {
    expect(REVIEW_STAGES).toBe(3);
    expect(nextReview(3, true, now)).toEqual({ mastered: true });
  });

  it("brings a failed review back the next day at the same stage", () => {
    for (const stage of [1, 2, 3]) {
      expect(nextReview(stage, false, now)).toEqual({ mastered: false, stage, dueAt: new Date("2026-12-22T09:00:00Z") });
    }
  });

  it("pulls reviews that would fall after Jan 6 back to Jan 6", () => {
    // Passed stage 1 on Jan 2: 5 days later is Jan 7.
    expect(nextReview(1, true, new Date("2027-01-02T10:00:00Z"))).toEqual({ mastered: false, stage: 2, dueAt: JAN6_MIDNIGHT });
    // Failed on Jan 6: tomorrow is the exam, so it is due again on Jan 6 (straight away).
    const failed = nextReview(2, false, new Date("2027-01-06T08:00:00Z"));
    expect(failed).toEqual({ mastered: false, stage: 2, dueAt: JAN6_MIDNIGHT });
    expect(isReviewDue(JAN6_MIDNIGHT, new Date("2027-01-06T08:00:00Z"))).toBe(true);
    // Earlier dates are untouched.
    expect(nextReview(1, true, new Date("2027-01-01T10:00:00Z"))).toMatchObject({ dueAt: new Date("2027-01-06T10:00:00Z") });
  });

  it("rejects an invalid stage", () => {
    for (const stage of [0, 4, 1.5, Number.NaN]) {
      expect(() => nextReview(stage, true, now)).toThrow(RangeError);
    }
  });

  it("walks the full cycle 3 → 5 → 7 days, with a failure in between, to MASTERED", () => {
    const learnt = new Date("2026-12-18T12:00:00Z");
    let due = firstReviewDueAt(learnt); // Dec 21
    expect(due).toEqual(new Date("2026-12-21T12:00:00Z"));

    let step = nextReview(1, true, due); // pass stage 1 on Dec 21 → stage 2 on Dec 26
    expect(step).toEqual({ mastered: false, stage: 2, dueAt: new Date("2026-12-26T12:00:00Z") });
    if (step.mastered) throw new Error("unreachable");
    due = step.dueAt;

    step = nextReview(2, false, due); // fail stage 2 on Dec 26 → again on Dec 27
    expect(step).toEqual({ mastered: false, stage: 2, dueAt: new Date("2026-12-27T12:00:00Z") });
    if (step.mastered) throw new Error("unreachable");

    step = nextReview(2, true, step.dueAt); // pass on Dec 27 → stage 3 on Jan 3
    expect(step).toEqual({ mastered: false, stage: 3, dueAt: new Date("2027-01-03T12:00:00Z") });
    if (step.mastered) throw new Error("unreachable");

    expect(nextReview(3, true, step.dueAt)).toEqual({ mastered: true });
  });
});

describe("due days (Debrecen calendar)", () => {
  const now = new Date("2026-12-21T10:00:00Z"); // 11:00 on Dec 21 in Debrecen

  it("a review is due for the whole of its due day, whatever its time", () => {
    expect(reviewBucket(new Date("2026-12-21T20:00:00Z"), now)).toBe("today"); // 21:00 later today
    expect(reviewBucket(new Date("2026-12-20T23:30:00Z"), now)).toBe("today"); // 00:30 on Dec 21 locally
    expect(isReviewDue(new Date("2026-12-21T22:59:00Z"), now)).toBe(true);
  });

  it("earlier days are overdue and later days upcoming", () => {
    expect(reviewBucket(new Date("2026-12-20T22:59:00Z"), now)).toBe("overdue"); // 23:59 on Dec 20 locally
    expect(reviewBucket(new Date("2026-12-21T23:00:00Z"), now)).toBe("upcoming"); // 00:00 on Dec 22 locally
    expect(isReviewDue(new Date("2026-12-21T23:00:00Z"), now)).toBe(false);
  });

  it("groups and sorts reviews by due date", () => {
    const reviews = [
      { id: "later", dueAt: new Date("2026-12-25T09:00:00Z") },
      { id: "today-late", dueAt: new Date("2026-12-21T18:00:00Z") },
      { id: "old", dueAt: new Date("2026-12-19T09:00:00Z") },
      { id: "today-early", dueAt: new Date("2026-12-21T07:00:00Z") },
      { id: "soon", dueAt: new Date("2026-12-22T09:00:00Z") },
    ];
    const groups = groupReviews(reviews, now);
    expect(groups.overdue.map((r) => r.id)).toEqual(["old"]);
    expect(groups.today.map((r) => r.id)).toEqual(["today-early", "today-late"]);
    expect(groups.upcoming.map((r) => r.id)).toEqual(["soon", "later"]);
    expect(groupReviews([], now)).toEqual({ overdue: [], today: [], upcoming: [] });
  });

  it("counts calendar days to the due day and labels them", () => {
    expect(daysUntilDue(new Date("2026-12-21T22:00:00Z"), now)).toBe(0);
    expect(daysUntilDue(new Date("2026-12-24T01:00:00Z"), now)).toBe(3);
    expect(daysUntilDue(new Date("2026-12-18T12:00:00Z"), now)).toBe(-3);

    expect(dueLabel(new Date("2026-12-21T12:00:00Z"), now)).toBe("Due today");
    expect(dueLabel(new Date("2026-12-22T12:00:00Z"), now)).toBe("Due tomorrow");
    expect(dueLabel(new Date("2026-12-25T12:00:00Z"), now)).toBe("Due in 4 days");
    expect(dueLabel(new Date("2026-12-20T12:00:00Z"), now)).toBe("1 day overdue");
    expect(dueLabel(new Date("2026-12-18T12:00:00Z"), now)).toBe("3 days overdue");
  });

  it("counts across the turn of the year", () => {
    expect(daysUntilDue(JAN6_MIDNIGHT, new Date("2026-12-31T12:00:00Z"))).toBe(6);
  });
});
