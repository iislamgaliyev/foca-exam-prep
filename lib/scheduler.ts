/**
 * Spaced-review schedule (pure; everything takes `now`).
 *
 * After a topic is Learnt its first review (stage 1) is due 3 days later.
 * Passing stage 1 schedules stage 2 five days later, passing stage 2
 * schedules stage 3 seven days later, and passing stage 3 makes the topic
 * MASTERED. A failed review comes back the next day at the same stage.
 *
 * No review is due after the last review day, Jan 6, 2027 (the day before
 * the exam): a date after it is pulled back to the start of that day.
 *
 * Reviews are grouped by calendar day in Debrecen: a review is due for the
 * whole of its due day (whatever the time of day it was scheduled at), and
 * stays due (overdue) until it is taken.
 */
import { calendarDateIn } from "./exam";

export const LAST_REVIEW_DATE = "2027-01-06";
/** Days from Learnt to the first review, then between later reviews (stages 1–3). */
export const REVIEW_INTERVAL_DAYS = [3, 5, 7] as const;
/** Number of review stages; passing the last one masters the topic. */
export const REVIEW_STAGES = REVIEW_INTERVAL_DAYS.length;
/** Days until a failed review comes back (at the same stage). */
export const FAILED_REVIEW_RETRY_DAYS = 1;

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

/** What follows a completed review: the next review, or MASTERED. */
export type ReviewStep = { mastered: true } | { mastered: false; stage: number; dueAt: Date };

/**
 * The step after a review of `stage` (1–3) taken at `now`: a pass moves on to
 * the next stage (5 then 7 days later) or masters the topic after stage 3; a
 * failure repeats the same stage the next day.
 */
export function nextReview(stage: number, passed: boolean, now: Date): ReviewStep {
  if (!Number.isInteger(stage) || stage < 1 || stage > REVIEW_STAGES) {
    throw new RangeError(`Invalid review stage: ${stage}`);
  }
  if (!passed) {
    return { mastered: false, stage, dueAt: clampToLastReviewDay(addDays(now, FAILED_REVIEW_RETRY_DAYS)) };
  }
  if (stage === REVIEW_STAGES) return { mastered: true };
  return { mastered: false, stage: stage + 1, dueAt: clampToLastReviewDay(addDays(now, REVIEW_INTERVAL_DAYS[stage])) };
}

export type ReviewBucket = "overdue" | "today" | "upcoming";

/** Whether a review due at `dueAt` is overdue, due today or upcoming (calendar days in Debrecen). */
export function reviewBucket(dueAt: Date, now: Date): ReviewBucket {
  const due = calendarDateIn(dueAt);
  const today = calendarDateIn(now);
  if (due < today) return "overdue";
  return due === today ? "today" : "upcoming";
}

/** A review can be taken from the start of its due day on. */
export function isReviewDue(dueAt: Date, now: Date): boolean {
  return reviewBucket(dueAt, now) !== "upcoming";
}

/** Splits reviews into overdue, due today and upcoming, each sorted by due date. */
export function groupReviews<T extends { dueAt: Date }>(reviews: readonly T[], now: Date): Record<ReviewBucket, T[]> {
  const groups: Record<ReviewBucket, T[]> = { overdue: [], today: [], upcoming: [] };
  const sorted = [...reviews].sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  for (const review of sorted) groups[reviewBucket(review.dueAt, now)].push(review);
  return groups;
}

/** Calendar days (in Debrecen) from today to the due day: 0 today, 1 tomorrow, negative when overdue. */
export function daysUntilDue(dueAt: Date, now: Date): number {
  const day = (d: Date) => Date.parse(`${calendarDateIn(d)}T00:00:00Z`) / MS_PER_DAY;
  return day(dueAt) - day(now);
}

/** "Due today", "Due tomorrow", "Due in 4 days", "1 day overdue", "3 days overdue". */
export function dueLabel(dueAt: Date, now: Date): string {
  const days = daysUntilDue(dueAt, now);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  return days === -1 ? "1 day overdue" : `${-days} days overdue`;
}
