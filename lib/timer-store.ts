/**
 * Database side of the study timer (server-only). Loads a user's
 * TopicProgress row, applies one of the pure transitions from
 * `lib/progress.ts` and writes the result back with a compare-and-set, so
 * two concurrent calls (e.g. a heartbeat racing a pause) can't bank the
 * same run twice. Callers pass the id from `requireUser()`.
 *
 * A write that banks a run also records it as a StudyInterval, in the same
 * transaction, so the intervals of a topic always add up to its
 * activeSeconds (they feed the daily study-time chart and the streak).
 */
import { Prisma } from "@prisma/client";

import { prisma } from "./db";
import { INITIAL_TIMER_STATE, bankedInterval, pauseTimer, type TimerState } from "./progress";

export const TIMER_SELECT = {
  id: true,
  status: true,
  startedAt: true,
  activeSeconds: true,
  timerRunningSince: true,
  timerLastSeenAt: true,
  timerPausedManually: true,
} as const;

const MAX_ATTEMPTS = 3;

export type TimerRow = TimerState & { id: string };

function sameState(a: TimerState, b: TimerState): boolean {
  const time = (d: Date | null) => d?.getTime() ?? null;
  return (
    a.status === b.status &&
    time(a.startedAt) === time(b.startedAt) &&
    a.activeSeconds === b.activeSeconds &&
    time(a.timerRunningSince) === time(b.timerRunningSince) &&
    time(a.timerLastSeenAt) === time(b.timerLastSeenAt) &&
    a.timerPausedManually === b.timerPausedManually
  );
}

export function stateOf(row: TimerRow): TimerState {
  const { id: _id, ...state } = row;
  return state;
}

/** Matches the row only if no timer field changed since it was read (compare-and-set). */
export function unchangedSince(row: TimerRow) {
  return {
    id: row.id,
    status: row.status,
    activeSeconds: row.activeSeconds,
    timerRunningSince: row.timerRunningSince,
    timerLastSeenAt: row.timerLastSeenAt,
    timerPausedManually: row.timerPausedManually,
  };
}

export class TimerConflictError extends Error {
  constructor() {
    super("The study timer changed while it was being updated. Try again.");
  }
}

/**
 * Applies `transition` to the user's timer for a topic and returns the new
 * state. No row is created unless the transition changes the initial state
 * (only "Start learning" does). The caller must check the topic exists.
 */
export async function updateTimer(
  userId: string,
  topicId: string,
  transition: (state: TimerState, now: Date) => TimerState,
  now: Date,
): Promise<TimerState> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const row = await prisma.topicProgress.findUnique({
      where: { userId_topicId: { userId, topicId } },
      select: TIMER_SELECT,
    });
    const current = row ? stateOf(row) : INITIAL_TIMER_STATE;
    const next = transition(current, now);
    if (sameState(current, next)) return current;

    if (!row) {
      try {
        await prisma.topicProgress.create({ data: { userId, topicId, ...next } });
        return next;
      } catch (error) {
        // Another request created the row first: start over from it.
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") continue;
        throw error;
      }
    }

    const interval = bankedInterval(current, next);
    if (!interval) {
      const { count } = await prisma.topicProgress.updateMany({ where: unchangedSince(row), data: next });
      if (count === 1) return next;
      continue;
    }
    const written = await prisma.$transaction(async (tx) => {
      const { count } = await tx.topicProgress.updateMany({ where: unchangedSince(row), data: next });
      if (count !== 1) return false;
      await tx.studyInterval.create({ data: { userId, topicId, ...interval } });
      return true;
    });
    if (written) return next;
  }
  throw new TimerConflictError();
}

/** Pauses every running timer of the user (on logout). Doesn't count as a manual pause. */
export async function pauseAllTimers(userId: string, now: Date): Promise<number> {
  const running = await prisma.topicProgress.findMany({
    where: { userId, timerRunningSince: { not: null } },
    select: { topicId: true },
  });
  for (const { topicId } of running) {
    await updateTimer(userId, topicId, (state, at) => pauseTimer(state, at, { manual: false }), now);
  }
  return running.length;
}
