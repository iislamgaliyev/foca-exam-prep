/**
 * The "Learnt" check in the database (server-only). Callers pass the id from
 * `requireUser()`.
 *
 * `checkTopicLearnt` runs after anything that can complete a step (a section
 * read, a passed practice quiz, saved notes). When all three steps are done
 * and the topic isn't learnt yet it sets LEARNT, stops the timer for good
 * (banking the current run as a StudyInterval) and creates the stage-1 review, in one
 * transaction. The status change is a compare-and-set, so concurrent checks
 * create exactly one review.
 */
import { Prisma } from "@prisma/client";

import { prisma } from "./db";
import {
  INITIAL_TIMER_STATE,
  allStepsDone,
  bankedInterval,
  completeTopic,
  isFinishedStatus,
  notesComplete,
  toTimerSnapshot,
  type LearntUpdate,
} from "./progress";
import { firstReviewDueAt } from "./scheduler";
import { TIMER_SELECT, TimerConflictError, stateOf, unchangedSince } from "./timer-store";

export type { LearntUpdate };

const MAX_ATTEMPTS = 3;

class Conflict extends Error {}

/** Whether the user has done all three steps of the topic (independent of its status). */
export async function topicStepsDone(userId: string, topicId: string): Promise<boolean> {
  const [sectionCount, readCount, passed, note] = await Promise.all([
    prisma.lessonSection.count({ where: { topicId } }),
    prisma.sectionRead.count({ where: { userId, section: { topicId } } }),
    prisma.quizAttempt.findFirst({ where: { userId, topicId, kind: "LEARN", passed: true }, select: { id: true } }),
    prisma.note.findUnique({
      where: { userId_topicId: { userId, topicId } },
      select: { learned: true, future: true, mistakes: true },
    }),
  ]);
  return allStepsDone({
    // A SectionRead row is unique per (user, section), so equal counts mean every section was read.
    read: sectionCount > 0 && readCount >= sectionCount,
    quiz: passed !== null,
    notes: notesComplete(note),
  });
}

/**
 * Makes the topic Learnt if all three steps are done. Returns what changed,
 * or null when nothing did (a step is missing, or the topic was already
 * learnt or mastered). The caller must check the topic exists.
 */
export async function checkTopicLearnt(userId: string, topicId: string, now: Date): Promise<LearntUpdate | null> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const row = await prisma.topicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
      select: TIMER_SELECT,
    });
    if (row && isFinishedStatus(row.status)) return null;
    if (!(await topicStepsDone(userId, topicId))) return null;

    const current = row ? stateOf(row) : INITIAL_TIMER_STATE;
    const next = completeTopic(current, now);
    const interval = bankedInterval(current, next);
    const dueAt = firstReviewDueAt(now);
    try {
      await prisma.$transaction(async (tx) => {
        if (row) {
          const { count } = await tx.topicProgress.updateMany({
            where: unchangedSince(row),
            data: { ...next, completedAt: now },
          });
          if (count !== 1) throw new Conflict();
        } else {
          await tx.topicProgress.create({ data: { userId, topicId, ...next, completedAt: now } });
        }
        // The run banked by stopping the timer counts towards today's study time.
        if (interval) await tx.studyInterval.create({ data: { userId, topicId, ...interval } });
        await tx.review.create({ data: { userId, topicId, stage: 1, dueAt } });
      });
    } catch (error) {
      // The row changed (or was created) by another request: re-read and decide again.
      if (error instanceof Conflict) continue;
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
      throw error;
    }
    return { timer: toTimerSnapshot(next, now), reviewDueAt: dueAt.toISOString() };
  }
  throw new TimerConflictError();
}

/**
 * Runs `checkTopicLearnt` after an action already succeeded: a failure here
 * is logged rather than failing the action. The check runs again after the
 * next step or when the Learn view loads.
 */
export async function checkTopicLearntSafely(userId: string, topicId: string, now: Date): Promise<LearntUpdate | null> {
  try {
    return await checkTopicLearnt(userId, topicId, now);
  } catch (error) {
    console.error("Learnt check failed", error);
    return null;
  }
}
