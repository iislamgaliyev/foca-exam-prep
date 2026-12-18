/**
 * Spaced-review dates (pure; takes `now`).
 *
 * After a topic is Learnt its first review is due 3 days later (stage 1).
 * No review is due after the last review day, Jan 6, 2027 (the day before
 * the exam): a date after it is pulled back to that day.
 *
 * M6 only needs the first review. M7 adds the later stages (5 and 7 days,
 * then MASTERED) and the failed-review rule here.
 */

export const LAST_REVIEW_DATE = "2027-01-06";
/** Days from Learnt to the first review, then between later reviews (stages 1–3). */
export const REVIEW_INTERVAL_DAYS = [3, 5, 7] as const;

const MS_PER_DAY = 86_400_000;

// Midnight in Debrecen (Europe/Budapest is UTC+1 in January; no DST change then).
const LAST_REVIEW_DAY_START = new Date(`${LAST_REVIEW_DATE}T00:00:00+01:00`);
const LAST_REVIEW_DAY_END = new Date(LAST_REVIEW_DAY_START.getTime() + MS_PER_DAY);

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * MS_PER_DAY);
}

/** A due date after the last review day becomes the start of that day; earlier dates are unchanged. */
export function clampToLastReviewDay(dueAt: Date): Date {
  return dueAt.getTime() >= LAST_REVIEW_DAY_END.getTime() ? new Date(LAST_REVIEW_DAY_START) : dueAt;
}

/** When the stage-1 review of a topic learnt at `learntAt` is due. */
export function firstReviewDueAt(learntAt: Date): Date {
  return clampToLastReviewDay(addDays(learntAt, REVIEW_INTERVAL_DAYS[0]));
}
