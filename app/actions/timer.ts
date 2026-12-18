"use server";

import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import {
  IDLE_TIMEOUT_SECONDS,
  heartbeatTimer,
  pauseTimer as pauseTransition,
  resumeTimer as resumeTransition,
  startLearning as startTransition,
  toTimerSnapshot,
  type TimerSnapshot,
  type TimerState,
} from "@/lib/progress";
import { getNow } from "@/lib/now";
import { TimerConflictError, updateTimer } from "@/lib/timer-store";

export type TimerActionResult = { ok: true; timer: TimerSnapshot } | { ok: false; error: string };

const topicId = z.string().min(1).max(64);
const topicSchema = z.object({ topicId });
const resumeSchema = z.object({ topicId, manual: z.boolean() });
const pauseSchema = z.object({
  topicId,
  manual: z.boolean(),
  // Seconds since the last activity, sent by an idle auto-pause (not counted).
  idleSeconds: z
    .number()
    .int()
    .min(0)
    .max(7 * 24 * 3600)
    .optional(),
});

const INVALID = "Invalid timer request.";

async function run(
  userId: string,
  id: string,
  transition: (state: TimerState, now: Date) => TimerState,
): Promise<TimerActionResult> {
  const now = await getNow();
  try {
    const state = await updateTimer(userId, id, transition, now);
    return { ok: true, timer: toTimerSnapshot(state, now) };
  } catch (error) {
    if (error instanceof TimerConflictError) return { ok: false, error: error.message };
    throw error;
  }
}

/** "Start learning": marks the topic IN_PROGRESS and starts its timer. */
export async function startLearning(input: { topicId: string }): Promise<TimerActionResult> {
  const user = await requireUser();
  const parsed = topicSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  const topic = await prisma.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
  if (!topic) return { ok: false, error: "This topic no longer exists." };
  return run(user.id, topic.id, startTransition);
}

/** Pause: manual (button) or automatic (tab hidden, idle, leaving the page). */
export async function pauseTimer(input: {
  topicId: string;
  manual: boolean;
  idleSeconds?: number;
}): Promise<TimerActionResult> {
  const user = await requireUser();
  const parsed = pauseSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  const { manual, idleSeconds } = parsed.data;
  // Only an idle pause (at least IDLE_TIMEOUT_SECONDS without activity) discounts time.
  const idle = idleSeconds !== undefined && idleSeconds >= IDLE_TIMEOUT_SECONDS ? idleSeconds : 0;
  return run(user.id, parsed.data.topicId, (state, now) => pauseTransition(state, now, { manual, idleSeconds: idle }));
}

/** Resume: manual (button) or automatic (tab visible again, activity after idling, page opened). */
export async function resumeTimer(input: { topicId: string; manual: boolean }): Promise<TimerActionResult> {
  const user = await requireUser();
  const parsed = resumeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  const { manual } = parsed.data;
  return run(user.id, parsed.data.topicId, (state, now) => resumeTransition(state, now, { manual }));
}

/** Sent about once a minute by an open Learn view while the timer runs. */
export async function timerHeartbeat(input: { topicId: string }): Promise<TimerActionResult> {
  const user = await requireUser();
  const parsed = topicSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: INVALID };
  return run(user.id, parsed.data.topicId, heartbeatTimer);
}
