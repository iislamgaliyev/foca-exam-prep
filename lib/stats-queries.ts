/**
 * Database reads for the dashboard, /stats and the admin user list
 * (server-only). Callers pass the id from `requireUser()`; every per-user
 * table is filtered by it. The admin summary is only called after
 * `requireAdmin()`. The maths lives in `lib/stats.ts`.
 */
import { prisma } from "./db";
import { calendarDateIn } from "./exam";
import { elapsedSeconds } from "./progress";
import { getReviewQueue, type ReviewItem } from "./review-store";
import {
  computePace,
  dailySeries,
  isLearnt,
  quizHistory,
  studyStreak,
  studyTimeByDay,
  suggestNextTopics,
  summarizeProgress,
  timePerTopic,
  type DailyStudy,
  type Pace,
  type ProgressSummary,
  type QuizPoint,
  type Streak,
  type StudyRun,
  type TopicTime,
} from "./stats";
import { getTopicOverviews } from "./topic-queries";
import type { TopicOverview } from "./topics";

type RunningTimer = {
  activeSeconds: number;
  timerRunningSince: Date | null;
  timerLastSeenAt: Date | null;
};

/** The not-yet-banked part of running timers, as runs (so today's chart includes it). */
function liveRuns(rows: readonly RunningTimer[], now: Date): StudyRun[] {
  return rows.flatMap((row) => {
    if (!row.timerRunningSince) return [];
    const seconds = elapsedSeconds(row, now) - row.activeSeconds;
    return seconds > 0 ? [{ startedAt: row.timerRunningSince, seconds }] : [];
  });
}

/** Study time per day and the days with any study activity, for one user. */
async function loadActivity(userId: string, now: Date) {
  const [intervals, running, reviewAttempts, attemptDates, reads] = await Promise.all([
    prisma.studyInterval.findMany({ where: { userId }, select: { startedAt: true, seconds: true } }),
    prisma.topicProgress.findMany({
      where: { userId, timerRunningSince: { not: null } },
      select: { activeSeconds: true, timerRunningSince: true, timerLastSeenAt: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId, kind: "REVIEW" },
      select: { createdAt: true, durationSec: true },
    }),
    prisma.quizAttempt.findMany({ where: { userId }, select: { createdAt: true } }),
    prisma.sectionRead.findMany({ where: { userId }, select: { readAt: true } }),
  ]);

  const byDay = studyTimeByDay(
    [...intervals, ...liveRuns(running, now)],
    reviewAttempts.map((a) => ({ at: a.createdAt, seconds: a.durationSec })),
  );
  const activeDays = new Set<string>();
  for (const day of byDay.values()) if (day.learnSeconds + day.reviewSeconds > 0) activeDays.add(day.date);
  for (const a of attemptDates) activeDays.add(calendarDateIn(a.createdAt));
  for (const r of reads) activeDays.add(calendarDateIn(r.readAt));
  return { byDay, activeDays };
}

export interface DashboardData {
  topics: TopicOverview[];
  progress: ProgressSummary;
  pace: Pace;
  streak: Streak;
  learnSeconds: number;
  reviewSeconds: number;
  todaySeconds: number;
  dueReviews: ReviewItem[];
  nextReview: ReviewItem | null;
  suggestions: TopicOverview[];
}

export async function getDashboard(userId: string, now: Date): Promise<DashboardData> {
  const [topics, queue, user, activity] = await Promise.all([
    getTopicOverviews(userId, now),
    getReviewQueue(userId, now),
    prisma.user.findUnique({ where: { id: userId }, select: { createdAt: true } }),
    loadActivity(userId, now),
  ]);
  const today = calendarDateIn(now);
  const progress = summarizeProgress(topics);
  // The pace starts on the day the account was created (or today, if that is somehow later).
  const createdDay = user ? calendarDateIn(user.createdAt) : today;
  const pace = computePace({
    learnt: progress.learnt,
    total: progress.total,
    startDay: createdDay < today ? createdDay : today,
    today,
  });
  const todayStudy = activity.byDay.get(today);

  return {
    topics,
    progress,
    pace,
    streak: studyStreak(activity.activeDays, today),
    learnSeconds: topics.reduce((sum, t) => sum + t.timeSpent, 0),
    reviewSeconds: queue.reviewSeconds,
    todaySeconds: todayStudy ? todayStudy.learnSeconds + todayStudy.reviewSeconds : 0,
    dueReviews: [...queue.groups.overdue, ...queue.groups.today],
    nextReview: queue.groups.upcoming[0] ?? null,
    suggestions: suggestNextTopics(topics, Math.max(2, Math.min(3, pace.todayGoal))),
  };
}

export interface StatsData {
  topicTimes: TopicTime[];
  daily: DailyStudy[];
  quizzes: QuizPoint[];
  learnSeconds: number;
  reviewSeconds: number;
  learntCount: number;
  totalTopics: number;
}

export async function getStats(userId: string, now: Date): Promise<StatsData> {
  const [topics, reviewByTopic, attempts, activity] = await Promise.all([
    getTopicOverviews(userId, now),
    prisma.quizAttempt.groupBy({
      by: ["topicId"],
      where: { userId, kind: "REVIEW" },
      _sum: { durationSec: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        createdAt: true,
        kind: true,
        score: true,
        total: true,
        passed: true,
        topic: { select: { number: true, title: true } },
      },
    }),
    loadActivity(userId, now),
  ]);
  const reviewSeconds = new Map(reviewByTopic.map((r) => [r.topicId, r._sum.durationSec ?? 0]));
  return {
    topicTimes: timePerTopic(topics, reviewSeconds),
    daily: dailySeries(activity.byDay, calendarDateIn(now)),
    quizzes: quizHistory(attempts),
    learnSeconds: topics.reduce((sum, t) => sum + t.timeSpent, 0),
    reviewSeconds: [...reviewSeconds.values()].reduce((sum, s) => sum + s, 0),
    learntCount: topics.filter((t) => isLearnt(t.status)).length,
    totalTopics: topics.length,
  };
}

export interface UserProgressSummary {
  learnt: number;
  /** Learning plus review time, in seconds. */
  totalSeconds: number;
}

/** Every user's progress for the admin list: topics learnt and total study time. Admin only. */
export async function getUserProgressSummaries(
  now: Date,
): Promise<{ totalTopics: number; byUser: Map<string, UserProgressSummary> }> {
  const [totalTopics, progress, reviews] = await Promise.all([
    prisma.topic.count(),
    prisma.topicProgress.findMany({
      select: { userId: true, status: true, activeSeconds: true, timerRunningSince: true, timerLastSeenAt: true },
    }),
    prisma.quizAttempt.groupBy({ by: ["userId"], where: { kind: "REVIEW" }, _sum: { durationSec: true } }),
  ]);
  const byUser = new Map<string, UserProgressSummary>();
  const entry = (userId: string) => {
    let summary = byUser.get(userId);
    if (!summary) {
      summary = { learnt: 0, totalSeconds: 0 };
      byUser.set(userId, summary);
    }
    return summary;
  };
  for (const row of progress) {
    const summary = entry(row.userId);
    if (isLearnt(row.status)) summary.learnt++;
    summary.totalSeconds += elapsedSeconds(row, now);
  }
  for (const row of reviews) entry(row.userId).totalSeconds += row._sum.durationSec ?? 0;
  return { totalTopics, byUser };
}
