"use server";

import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import type { QuizFeedback, QuizScore } from "@/lib/quiz";
import { QuizError, answerQuizQuestion, startQuizSession, type QuizSessionView } from "@/lib/quiz-store";

export type StartQuizResult = { ok: true; session: QuizSessionView } | { ok: false; error: string };
export type SubmitAnswerResult =
  | { ok: true; feedback: QuizFeedback; result: QuizScore | null }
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

/** Checks the answer to one question of the user's quiz (graded on the server) and returns the feedback. */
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
    const { feedback, result } = await answerQuizQuestion(user.id, sessionId, position, answer, new Date());
    return { ok: true, feedback, result };
  } catch (error) {
    if (error instanceof QuizError) return { ok: false, error: error.message };
    throw error;
  }
}
