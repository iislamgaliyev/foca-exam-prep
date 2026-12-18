"use server";

import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { checkTopicLearntSafely, type LearntUpdate } from "@/lib/learnt-store";
import type { QuizFeedback, QuizScore } from "@/lib/quiz";
import { QuizError, answerQuizQuestion, startQuizSession, type QuizSessionView } from "@/lib/quiz-store";

export type StartQuizResult = { ok: true; session: QuizSessionView } | { ok: false; error: string };
export type SubmitAnswerResult =
  | {
      ok: true;
      feedback: QuizFeedback;
      result: QuizScore | null;
      /** Set when this answer passed the practice quiz and that made the topic Learnt. */
      learnt: LearntUpdate | null;
    }
  | { ok: false; error: string };

const id = z.string().min(1).max(64);
const startSchema = z.object({ topicId: id });
const answerSchema = z.object({
  sessionId: id,
  position: z.number().int().min(0).max(199),
  // The shape is checked against the question's type in lib/quiz.ts (parseAnswer).
  answer: z.union([z.number().finite(), z.array(z.number().int().min(0).max(99)).max(100), z.boolean()]),
});

/** Starts a new practice quiz (Learn view) for the topic, replacing an unfinished one. */
export async function startQuiz(input: { topicId: string }): Promise<StartQuizResult> {
  const user = await requireUser();
  const parsed = startSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid quiz request." };
  const topic = await prisma.topic.findUnique({ where: { id: parsed.data.topicId }, select: { id: true } });
  if (!topic) return { ok: false, error: "This topic no longer exists." };

  const session = await startQuizSession(user.id, topic.id, "LEARN", new Date());
  if (!session) return { ok: false, error: "This topic has no quiz questions yet." };
  return { ok: true, session };
}

/**
 * Checks the answer to one question of the user's quiz (graded on the server)
 * and returns the feedback. The answer that passes a practice quiz runs the
 * Learnt check.
 */
export async function submitQuizAnswer(input: {
  sessionId: string;
  position: number;
  answer: number | number[] | boolean;
}): Promise<SubmitAnswerResult> {
  const user = await requireUser();
  const parsed = answerSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That isn't a valid answer." };
  const { sessionId, position, answer } = parsed.data;
  try {
    const now = new Date();
    const { feedback, result, topicId, kind } = await answerQuizQuestion(user.id, sessionId, position, answer, now);
    const learnt = result?.passed && kind === "LEARN" ? await checkTopicLearntSafely(user.id, topicId, now) : null;
    return { ok: true, feedback, result, learnt };
  } catch (error) {
    if (error instanceof QuizError) return { ok: false, error: error.message };
    throw error;
  }
}
