/**
 * Dashboard and stats maths (pure; everything takes `now` or a calendar day).
 *
 * Days are calendar days in Debrecen (Europe/Budapest), like the countdown
 * and the review schedule. Study time per day is the learning timer's banked
 * runs (StudyInterval rows, split at midnight) plus the live part of a
 * running timer, plus review quizzes (REVIEW attempt durations, counted on
 * the day the quiz was finished). Practice quizzes are taken inside the
 * Learn view while its timer runs, so they aren't counted a second time.
 */
import type { Category } from "./content";
import { EXAM_TIME_ZONE, calendarDateIn } from "./exam";
import { CATEGORY_LABELS, CATEGORY_ORDER, type TopicOverview, type TopicStatus } from "./topics";

const MS_PER_DAY = 86_400_000;

/** New topics should all be learnt by the end of this day, leaving the last week for reviews. */
export const PACE_TARGET_DATE = "2026-12-31";
/** How many days the daily study-time chart shows (ending today). */
export const DAILY_CHART_DAYS = 14;
/** How many suggested topics the Today panel shows at most. */
export const MAX_SUGGESTIONS = 3;

// ---------------------------------------------------------------------------
// Calendar days ("YYYY-MM-DD")
// ---------------------------------------------------------------------------

function dayNumber(isoDate: string): number {
  return Date.parse(`${isoDate}T00:00:00Z`) / MS_PER_DAY;
}

/** The calendar day `days` after `isoDate` (negative goes back). */
export function addCalendarDays(isoDate: string, days: number): string {
  return new Date((dayNumber(isoDate) + days) * MS_PER_DAY).toISOString().slice(0, 10);
}

/** Whole days from `from` to `to` (0 on the same day). */
export function calendarDaysBetween(from: string, to: string): number {
  return dayNumber(to) - dayNumber(from);
}

/** The instant a calendar day starts in Debrecen (handles the UTC+1 / UTC+2 switch). */
export function startOfCalendarDay(isoDate: string): Date {
  for (const offset of ["+01:00", "+02:00"]) {
    const candidate = new Date(`${isoDate}T00:00:00${offset}`);
    if (
      calendarDateIn(candidate, EXAM_TIME_ZONE) === isoDate &&
      calendarDateIn(new Date(candidate.getTime() - 1), EXAM_TIME_ZONE) !== isoDate
    ) {
      return candidate;
    }
  }
  // Budapest is always UTC+1 or UTC+2; this is only reached for invalid input.
  throw new RangeError(`Invalid calendar date: ${isoDate}`);
}

/**
 * Splits `seconds` of study that started at `startedAt` into calendar days,
 * so a run across midnight counts on both days. Returns [day, seconds] pairs.
 */
export function splitByDay(startedAt: Date, seconds: number): [string, number][] {
  const parts: [string, number][] = [];
  let cursor = startedAt.getTime();
  const end = cursor + Math.max(0, seconds) * 1000;
  while (cursor < end) {
    const day = calendarDateIn(new Date(cursor));
    const nextMidnight = startOfCalendarDay(addCalendarDays(day, 1)).getTime();
    const sliceEnd = Math.min(end, nextMidnight);
    parts.push([day, (sliceEnd - cursor) / 1000]);
    cursor = sliceEnd;
  }
  // Whole seconds per day; the rounding error goes to the last day so the total is exact.
  const rounded = parts.map(([day, s]) => [day, Math.floor(s)] as [string, number]);
  if (rounded.length > 0) {
    const drift = Math.max(0, Math.round(seconds)) - rounded.reduce((sum, [, s]) => sum + s, 0);
    rounded[rounded.length - 1][1] += drift;
  }
  return rounded;
}

// ---------------------------------------------------------------------------
// Daily study time and streak
// ---------------------------------------------------------------------------

export interface StudyRun {
  startedAt: Date;
  seconds: number;
}

export interface ReviewTime {
  /** When the review quiz was finished. */
  at: Date;
  seconds: number;
}

export interface DailyStudy {
  /** "YYYY-MM-DD" (Debrecen). */
  date: string;
  learnSeconds: number;
  reviewSeconds: number;
}

/** Learning and review seconds per calendar day, for every day that has any. */
export function studyTimeByDay(runs: readonly StudyRun[], reviews: readonly ReviewTime[]): Map<string, DailyStudy> {
  const days = new Map<string, DailyStudy>();
  const entry = (date: string) => {
    let day = days.get(date);
    if (!day) {
      day = { date, learnSeconds: 0, reviewSeconds: 0 };
      days.set(date, day);
    }
    return day;
  };
  for (const run of runs) {
    for (const [date, seconds] of splitByDay(run.startedAt, run.seconds)) {
      if (seconds > 0) entry(date).learnSeconds += seconds;
    }
  }
  for (const review of reviews) {
    if (review.seconds > 0) entry(calendarDateIn(review.at)).reviewSeconds += review.seconds;
  }
  return days;
}

/** The last `count` days ending today, oldest first, with zeros for days without study. */
export function dailySeries(byDay: Map<string, DailyStudy>, today: string, count = DAILY_CHART_DAYS): DailyStudy[] {
  return Array.from({ length: count }, (_, i) => {
    const date = addCalendarDays(today, i - count + 1);
    return byDay.get(date) ?? { date, learnSeconds: 0, reviewSeconds: 0 };
  });
}

export interface Streak {
  /** Consecutive study days up to today (or up to yesterday if today has no study yet). */
  current: number;
  longest: number;
  studiedToday: boolean;
}

/**
 * Study streak from the days with any study activity. A streak isn't broken
 * until a whole day passes without study, so before studying today the
 * current streak still counts the days up to yesterday.
 */
export function studyStreak(activeDays: Iterable<string>, today: string): Streak {
  const days = new Set([...activeDays].filter((d) => d <= today));
  const studiedToday = days.has(today);

  let current = 0;
  for (let day = studiedToday ? today : addCalendarDays(today, -1); days.has(day); day = addCalendarDays(day, -1)) {
    current++;
  }

  let longest = 0;
  let run = 0;
  let previous: string | null = null;
  for (const day of [...days].sort()) {
    run = previous !== null && calendarDaysBetween(previous, day) === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = day;
  }
  return { current, longest, studiedToday };
}

// ---------------------------------------------------------------------------
// Progress and pace
// ---------------------------------------------------------------------------

/** Learnt and mastered topics both count as learnt. */
export function isLearnt(status: TopicStatus): boolean {
  return status === "LEARNT" || status === "MASTERED";
}

export interface CategoryProgress {
  category: Category;
  label: string;
  total: number;
  learnt: number;
  inProgress: number;
}

export interface ProgressSummary {
  total: number;
  learnt: number;
  mastered: number;
  inProgress: number;
  notStarted: number;
  byCategory: CategoryProgress[];
}

export function summarizeProgress(topics: readonly Pick<TopicOverview, "status" | "category">[]): ProgressSummary {
  const count = (list: readonly Pick<TopicOverview, "status">[], test: (s: TopicStatus) => boolean) =>
    list.filter((t) => test(t.status)).length;
  return {
    total: topics.length,
    learnt: count(topics, isLearnt),
    mastered: count(topics, (s) => s === "MASTERED"),
    inProgress: count(topics, (s) => s === "IN_PROGRESS"),
    notStarted: count(topics, (s) => s === "NOT_STARTED"),
    byCategory: CATEGORY_ORDER.map((category) => {
      const inCategory = topics.filter((t) => t.category === category);
      return {
        category,
        label: CATEGORY_LABELS[category],
        total: inCategory.length,
        learnt: count(inCategory, isLearnt),
        inProgress: count(inCategory, (s) => s === "IN_PROGRESS"),
      };
    }).filter((c) => c.total > 0),
  };
}

export type PaceStatus = "done" | "on-track" | "behind";

export interface Pace {
  status: PaceStatus;
  learnt: number;
  total: number;
  /** Topics that should be learnt by the start of today to keep a steady pace. */
  expectedByNow: number;
  /** How many topics short of `expectedByNow` (0 when on track). */
  behindBy: number;
  /** Topics to learn today to stay on pace (0 when already ahead or done). */
  todayGoal: number;
  /** Days left until the target date, today included (0 after it). */
  daysLeft: number;
  /** Topics per day needed from today to finish by the target date. */
  perDayNeeded: number;
}

/**
 * "On track / behind" against a steady pace from the day the user started
 * (`startDay`) to the end of PACE_TARGET_DATE: by the start of day i of n,
 * floor(total × i / n) topics should be learnt. After the target date every
 * topic should be learnt.
 */
export function computePace(input: {
  learnt: number;
  total: number;
  startDay: string;
  today: string;
  targetDay?: string;
}): Pace {
  const { learnt, total, today } = input;
  const targetDay = input.targetDay ?? PACE_TARGET_DATE;
  const startDay = input.startDay > targetDay ? targetDay : input.startDay;
  const remaining = Math.max(0, total - learnt);
  const planDays = calendarDaysBetween(startDay, targetDay) + 1;
  const dayIndex = Math.min(planDays, Math.max(0, calendarDaysBetween(startDay, today)));
  const daysLeft = Math.max(0, calendarDaysBetween(today, targetDay) + 1);

  const expectedByNow = Math.floor((total * dayIndex) / planDays);
  const expectedByTonight = daysLeft === 0 ? total : Math.ceil((total * (dayIndex + 1)) / planDays);
  const behindBy = Math.max(0, expectedByNow - learnt);
  let status: PaceStatus = "on-track";
  if (total > 0 && remaining === 0) status = "done";
  else if (behindBy > 0) status = "behind";

  return {
    status,
    learnt,
    total,
    expectedByNow,
    behindBy,
    todayGoal: Math.max(0, Math.min(remaining, expectedByTonight - learnt)),
    daysLeft,
    perDayNeeded: daysLeft > 0 ? remaining / daysLeft : remaining,
  };
}

/** Short text for the pace card. */
export function paceMessage(pace: Pace): string {
  if (pace.status === "done") return "Every topic is learnt. Keep up with your reviews.";
  const plural = (n: number) => `${n} topic${n === 1 ? "" : "s"}`;
  if (pace.daysLeft === 0) return `${plural(pace.total - pace.learnt)} still to learn. The review week has started.`;
  if (pace.status === "behind") {
    return `${plural(pace.behindBy)} behind. Learn ${plural(pace.todayGoal)} today to catch up.`;
  }
  return pace.todayGoal > 0 ? `Learn ${plural(pace.todayGoal)} today to stay on pace.` : "Ahead of pace for today.";
}

/**
 * Topics to study next: ones already in progress first, then not-started ones,
 * each in topic order.
 */
export function suggestNextTopics<T extends Pick<TopicOverview, "number" | "status">>(
  topics: readonly T[],
  limit = MAX_SUGGESTIONS,
): T[] {
  const byNumber = (a: T, b: T) => a.number - b.number;
  const inProgress = topics.filter((t) => t.status === "IN_PROGRESS").sort(byNumber);
  const notStarted = topics.filter((t) => t.status === "NOT_STARTED").sort(byNumber);
  return [...inProgress, ...notStarted].slice(0, Math.max(0, limit));
}

// ---------------------------------------------------------------------------
// Stats page series
// ---------------------------------------------------------------------------

export interface TopicTime {
  number: number;
  title: string;
  slug: string;
  learnSeconds: number;
  reviewSeconds: number;
}

/** Topics with any study or review time, in topic order. */
export function timePerTopic(
  topics: readonly Pick<TopicOverview, "id" | "number" | "title" | "slug" | "timeSpent">[],
  reviewSecondsByTopic: ReadonlyMap<string, number>,
): TopicTime[] {
  return [...topics]
    .sort((a, b) => a.number - b.number)
    .map((t) => ({
      number: t.number,
      title: t.title,
      slug: t.slug,
      learnSeconds: t.timeSpent,
      reviewSeconds: reviewSecondsByTopic.get(t.id) ?? 0,
    }))
    .filter((t) => t.learnSeconds + t.reviewSeconds > 0);
}

export interface QuizPoint {
  id: string;
  /** ISO timestamp. */
  at: string;
  topicNumber: number;
  topicTitle: string;
  kind: "LEARN" | "REVIEW";
  score: number;
  total: number;
  /** Rounded percentage, 0–100. */
  percent: number;
  passed: boolean;
}

/** Quiz attempts in time order, with percentages. */
export function quizHistory(
  attempts: readonly {
    id: string;
    createdAt: Date;
    kind: "LEARN" | "REVIEW";
    score: number;
    total: number;
    passed: boolean;
    topic: { number: number; title: string };
  }[],
): QuizPoint[] {
  return [...attempts]
    .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    .map((a) => ({
      id: a.id,
      at: a.createdAt.toISOString(),
      topicNumber: a.topic.number,
      topicTitle: a.topic.title,
      kind: a.kind,
      score: a.score,
      total: a.total,
      percent: a.total > 0 ? Math.round((a.score / a.total) * 100) : 0,
      passed: a.passed,
    }));
}
