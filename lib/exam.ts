/**
 * Exam date and countdown maths (pure; takes `now` so it can be tested).
 *
 * The exam is a calendar date in Debrecen, so day counts are worked out in the
 * Europe/Budapest time zone. That keeps the countdown right even when the
 * server runs in UTC (as it does on Railway).
 */

export const EXAM_DATE = "2027-01-07";
export const EXAM_TIME_ZONE = "Europe/Budapest";

const MS_PER_DAY = 86_400_000;

/** "YYYY-MM-DD" → whole days since 1970-01-01 (calendar arithmetic, no time zone). */
function isoDateToDayNumber(isoDate: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!match) throw new Error(`Invalid ISO date: ${isoDate}`);
  const [, y, m, d] = match;
  return Date.UTC(Number(y), Number(m) - 1, Number(d)) / MS_PER_DAY;
}

/** The calendar date ("YYYY-MM-DD") that `now` falls on in `timeZone`. */
export function calendarDateIn(now: Date, timeZone: string = EXAM_TIME_ZONE): string {
  // en-CA formats dates as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Whole calendar days from today (in the exam's time zone) until the exam.
 * 0 on exam day, negative once the exam is over.
 */
export function daysUntilExam(now: Date, examDate: string = EXAM_DATE): number {
  return isoDateToDayNumber(examDate) - isoDateToDayNumber(calendarDateIn(now));
}

/** Short human label for the header countdown. */
export function countdownLabel(days: number): string {
  if (days > 1) return `${days} days to go`;
  if (days === 1) return "1 day to go";
  if (days === 0) return "Exam day";
  return "Exam finished";
}

/** "7 January 2027": the exam date for display. */
export function formatExamDate(examDate: string = EXAM_DATE): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDateToDayNumber(examDate) * MS_PER_DAY));
}
