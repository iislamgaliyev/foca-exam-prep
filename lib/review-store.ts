/**
 * Spaced reviews in the database (server-only). Callers pass the id from
 * `requireUser()`; every query is filtered by it.
 *
 * A user has at most one open review (completedAt null) per topic: the
 * Learnt check creates stage 1, and completing a review creates the next one
 * (or makes the topic MASTERED) in the same transaction that saves the
 * review quiz's attempt (see `answerQuizQuestion` in lib/quiz-store.ts).
 * Review time is the `durationSec` of REVIEW quiz attempts, kept apart from
 * the learning timer.
 */
import type { Prisma } from "@prisma/client";

import { prisma } from "./db";
import { groupReviews, isReviewDue, nextReview, type ReviewBucket } from "./scheduler";

/** What completing a review led to (returned to the client with the quiz result). */
export interface ReviewOutcome {
  stage: number;
  passed: boolean;
  mastered: boolean;
  /** The next review (ISO), unless the topic is now mastered. */
  nextDueAt: string | null;
  nextStage: number | null;
}

export interface ReviewItem {
  id: string;
  stage: number;
  dueAt: Date;
  topic: { id: string; number: number; slug: string; title: string };
  /** A review quiz for the topic was started and not finished. */
  inProgress: boolean;
}

export interface ReviewQueue {
  groups: Record<ReviewBucket, ReviewItem[]>;
  masteredCount: number;
  completedCount: number;
  /** Total time spent in review quizzes (seconds). */
  reviewSeconds: number;
}

const OPEN_REVIEW_SELECT = { id: true, stage: true, dueAt: true } as const;

/** The user's open review of the topic, if any. */
export function findOpenReview(userId: string, topicId: string, db: Prisma.TransactionClient = prisma) {
  return db.review.findFirst({
    where: { userId, topicId, completedAt: null },
    orderBy: { dueAt: "asc" },
    select: OPEN_REVIEW_SELECT,
  });
}

/** The user's open review of the topic if it is due at `now`, else null. */
export async function getDueReview(userId: string, topicId: string, now: Date) {
  const review = await findOpenReview(userId, topicId);
  return review && isReviewDue(review.dueAt, now) ? review : null;
}

/**
 * Completes the user's due review of the topic with the result of a review
 * quiz, inside the caller's transaction, and schedules what follows: the next
 * stage, the same stage tomorrow after a failure, or MASTERED after passing
 * stage 3. Returns null (and changes nothing) when no review is due.
 */
export async function completeDueReview(
  tx: Prisma.TransactionClient,
  userId: string,
  topicId: string,
  passed: boolean,
  now: Date,
): Promise<ReviewOutcome | null> {
  const review = await findOpenReview(userId, topicId, tx);
  if (!review || !isReviewDue(review.dueAt, now)) return null;

  // Compare-and-set, so a review is completed once even if two requests race.
  const { count } = await tx.review.updateMany({
    where: { id: review.id, userId, completedAt: null },
    data: { completedAt: now, passed },
  });
  if (count !== 1) return null;

  const next = nextReview(review.stage, passed, now);
  if (next.mastered) {
    await tx.topicProgress.updateMany({ where: { userId, topicId, status: "LEARNT" }, data: { status: "MASTERED" } });
    return { stage: review.stage, passed, mastered: true, nextDueAt: null, nextStage: null };
  }
  await tx.review.create({ data: { userId, topicId, stage: next.stage, dueAt: next.dueAt } });
  return { stage: review.stage, passed, mastered: false, nextDueAt: next.dueAt.toISOString(), nextStage: next.stage };
}

/** The /reviews page: open reviews grouped by due day, plus totals. */
export async function getReviewQueue(userId: string, now: Date): Promise<ReviewQueue> {
  const [open, sessions, masteredCount, completedCount, time] = await Promise.all([
    prisma.review.findMany({
      where: { userId, completedAt: null },
      select: {
        ...OPEN_REVIEW_SELECT,
        topic: { select: { id: true, number: true, slug: true, title: true } },
      },
    }),
    prisma.quizSession.findMany({
      where: { userId, kind: "REVIEW", completedAt: null },
      select: { topicId: true },
    }),
    prisma.topicProgress.count({ where: { userId, status: "MASTERED" } }),
    prisma.review.count({ where: { userId, completedAt: { not: null } } }),
    prisma.quizAttempt.aggregate({ where: { userId, kind: "REVIEW" }, _sum: { durationSec: true } }),
  ]);

  const started = new Set(sessions.map((s) => s.topicId));
  const items: ReviewItem[] = open.map((r) => ({ ...r, inProgress: started.has(r.topic.id) }));
  const groups = groupReviews(items, now);
  for (const group of Object.values(groups)) {
    // Same due day: lower topic number first, so the order is stable.
    group.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime() || a.topic.number - b.topic.number);
  }
  return { groups, masteredCount, completedCount, reviewSeconds: time._sum.durationSec ?? 0 };
}
