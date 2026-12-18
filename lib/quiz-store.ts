/**
 * Database side of the quiz engine (server-only). Callers pass the id from
 * `requireUser()`; every session and attempt is filtered by it.
 *
 * A quiz is a `QuizSession`: the drawn question ids plus the answers given so
 * far. The client only ever sees `PublicQuestion`s; a question's answer and
 * explanation are returned once the user has answered it, and that answer is
 * then locked in (a second answer to the same question gets the stored
 * feedback back). Questions are answered in order. Answering the last one
 * completes the session and saves the `QuizAttempt` in one transaction.
 */
import { z } from "zod";

import { prisma } from "./db";
import type { QuizMistake } from "./notes";
import { completeDueReview, type ReviewOutcome } from "./review-store";
import {
  QUIZ_SIZE,
  formatAnswer,
  gradeAnswer,
  parseAnswer,
  questionIdsSchema,
  quizAnswerSchema,
  quizDurationSeconds,
  quizResponsesSchema,
  sampleQuestions,
  scoreResponses,
  type GradableQuestion,
  type PublicQuestion,
  type QuizFeedback,
  type QuizKind,
  type QuizResponse,
  type QuizScore,
} from "./quiz";

/** A quiz in progress, as the client sees it. */
export interface QuizSessionView {
  id: string;
  kind: QuizKind;
  questions: PublicQuestion[];
  /** Feedback for the questions answered so far, by position. */
  feedback: QuizFeedback[];
}

export interface QuizAttemptSummary {
  score: number;
  total: number;
  passed: boolean;
  /** ISO timestamp. */
  createdAt: string;
}

export interface QuizOverview {
  /** Questions in the topic's bank. */
  bankSize: number;
  /** The unfinished quiz to resume, if any. */
  session: QuizSessionView | null;
  lastAttempt: QuizAttemptSummary | null;
  /** The user has passed this kind of quiz for the topic at least once. */
  everPassed: boolean;
}

export interface AnswerResult {
  feedback: QuizFeedback;
  /** Set when this answer completed the quiz. */
  result: QuizScore | null;
  /** The quiz's topic and kind (so a passed practice quiz can trigger the Learnt check). */
  topicId: string;
  kind: QuizKind;
  /** Set when this answer completed a review quiz and that completed the topic's due review. */
  review: ReviewOutcome | null;
}

/** A problem to show the user (stale session, invalid answer...). */
export class QuizError extends Error {}

const QUESTION_SELECT = {
  id: true,
  type: true,
  prompt: true,
  options: true,
  answer: true,
  tolerance: true,
  explanation: true,
  difficulty: true,
} as const;

const SESSION_SELECT = {
  id: true,
  userId: true,
  topicId: true,
  kind: true,
  questionIds: true,
  responses: true,
  answeredCount: true,
  startedAt: true,
  completedAt: true,
} as const;

type QuestionRow = {
  id: string;
  type: GradableQuestion["type"];
  prompt: string;
  options: unknown;
  answer: unknown;
  tolerance: number | null;
  explanation: string;
  difficulty: number;
};

type SessionRow = {
  id: string;
  userId: string;
  topicId: string;
  kind: QuizKind;
  questionIds: unknown;
  responses: unknown;
  answeredCount: number;
  startedAt: Date;
  completedAt: Date | null;
};

type FullQuestion = GradableQuestion & PublicQuestion & { id: string; explanation: string };

const optionsSchema = z.array(z.string()).nullable();

/** A Question row with its JSON columns checked (the seed validated them; a mismatch is a bug). */
function toFullQuestion(row: QuestionRow): FullQuestion {
  return {
    id: row.id,
    type: row.type,
    prompt: row.prompt,
    options: optionsSchema.parse(row.options ?? null),
    answer: quizAnswerSchema.parse(row.answer),
    tolerance: row.tolerance,
    explanation: row.explanation,
    difficulty: row.difficulty,
  };
}

function toPublic(q: FullQuestion): PublicQuestion {
  return { type: q.type, prompt: q.prompt, options: q.options, difficulty: q.difficulty };
}

function toFeedback(q: FullQuestion, response: Pick<QuizResponse, "answer" | "correct">): QuizFeedback {
  return {
    answer: response.answer,
    correct: response.correct,
    correctAnswer: q.answer,
    tolerance: q.type === "NUMERIC" ? (q.tolerance ?? 0) : null,
    explanation: q.explanation,
  };
}

function parseSession(row: SessionRow) {
  const ids = questionIdsSchema.safeParse(row.questionIds);
  const responses = quizResponsesSchema.safeParse(row.responses);
  if (!ids.success || !responses.success) return null;
  return { ...row, questionIds: ids.data, responses: responses.data };
}

/** The session's questions in order, or null if any was removed from the bank since it started. */
async function loadSessionQuestions(topicId: string, ids: string[]): Promise<FullQuestion[] | null> {
  const rows = await prisma.question.findMany({ where: { topicId, id: { in: ids } }, select: QUESTION_SELECT });
  const byId = new Map(rows.map((row) => [row.id, toFullQuestion(row)]));
  const questions = ids.map((id) => byId.get(id));
  return questions.every((q) => q !== undefined) ? (questions as FullQuestion[]) : null;
}

function sessionView(id: string, kind: QuizKind, questions: FullQuestion[], responses: QuizResponse[]): QuizSessionView {
  return {
    id,
    kind,
    questions: questions.map(toPublic),
    feedback: responses.map((r, i) => toFeedback(questions[i], r)),
  };
}

/** What the Quiz tab needs: bank size, an unfinished quiz to resume and the latest result. */
export async function getQuizOverview(userId: string, topicId: string, kind: QuizKind = "LEARN"): Promise<QuizOverview> {
  const [bankSize, open, last, passed] = await Promise.all([
    prisma.question.count({ where: { topicId } }),
    prisma.quizSession.findFirst({
      where: { userId, topicId, kind, completedAt: null },
      orderBy: { startedAt: "desc" },
      select: SESSION_SELECT,
    }),
    prisma.quizAttempt.findFirst({
      where: { userId, topicId, kind },
      orderBy: { createdAt: "desc" },
      select: { score: true, total: true, passed: true, createdAt: true },
    }),
    prisma.quizAttempt.findFirst({ where: { userId, topicId, kind, passed: true }, select: { id: true } }),
  ]);

  let session: QuizSessionView | null = null;
  const parsed = open ? parseSession(open) : null;
  if (parsed) {
    const questions = await loadSessionQuestions(topicId, parsed.questionIds);
    // A quiz whose questions were re-seeded away can't be resumed; "Start" replaces it.
    if (questions) session = sessionView(parsed.id, parsed.kind, questions, parsed.responses);
  }

  return {
    bankSize,
    session,
    lastAttempt: last ? { ...last, createdAt: last.createdAt.toISOString() } : null,
    everPassed: passed !== null,
  };
}

/**
 * Starts a new quiz: draws up to QUIZ_SIZE questions from the topic's bank
 * and replaces any unfinished quiz of the same kind. Returns null when the
 * bank is empty. The caller must check the topic exists.
 */
export async function startQuizSession(
  userId: string,
  topicId: string,
  kind: QuizKind,
  now: Date,
  random: () => number = Math.random,
): Promise<QuizSessionView | null> {
  const rows = await prisma.question.findMany({ where: { topicId }, select: QUESTION_SELECT, orderBy: { key: "asc" } });
  if (rows.length === 0) return null;
  const drawn = sampleQuestions(rows, QUIZ_SIZE, random).map(toFullQuestion);

  const [, created] = await prisma.$transaction([
    prisma.quizSession.deleteMany({ where: { userId, topicId, kind, completedAt: null } }),
    prisma.quizSession.create({
      data: { userId, topicId, kind, questionIds: drawn.map((q) => q.id), responses: [], startedAt: now },
      select: { id: true },
    }),
  ]);
  return sessionView(created.id, kind, drawn, []);
}

const MAX_ATTEMPTS = 3;

class Conflict extends Error {}

/**
 * Records the user's answer to the question at `position` of their quiz and
 * returns the feedback. Answering an already answered question returns the
 * stored feedback (the first answer counts). Answering the last question
 * saves the QuizAttempt and returns the score.
 */
export async function answerQuizQuestion(
  userId: string,
  sessionId: string,
  position: number,
  rawAnswer: unknown,
  now: Date,
): Promise<AnswerResult> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    const row = await prisma.quizSession.findFirst({ where: { id: sessionId, userId }, select: SESSION_SELECT });
    if (!row) throw new QuizError("This quiz no longer exists. Start a new one.");
    const session = parseSession(row);
    if (!session) throw new QuizError("This quiz can't be continued. Start a new one.");
    const { questionIds: ids, responses } = session;
    if (!Number.isInteger(position) || position < 0 || position >= ids.length) {
      throw new QuizError("That question isn't part of this quiz.");
    }

    const questionRow = await prisma.question.findFirst({
      where: { id: ids[position], topicId: session.topicId },
      select: QUESTION_SELECT,
    });
    if (!questionRow) throw new QuizError("This question was removed from the bank. Start a new quiz.");
    const question = toFullQuestion(questionRow);

    // Already answered: the first answer stands.
    if (position < responses.length) {
      return {
        feedback: toFeedback(question, responses[position]),
        result: session.completedAt ? scoreResponses(responses, ids.length) : null,
        topicId: session.topicId,
        kind: session.kind,
        review: null,
      };
    }
    if (position > responses.length) throw new QuizError("Answer the questions in order.");

    const answer = parseAnswer(question, rawAnswer);
    if (answer === null) throw new QuizError("That isn't a valid answer to this question.");
    const response: QuizResponse = {
      questionId: question.id,
      answer,
      correct: gradeAnswer(question, answer),
      answeredAt: now.toISOString(),
    };
    const next = [...responses, response];
    const guard = { id: session.id, userId, answeredCount: responses.length, completedAt: null };
    const feedback = toFeedback(question, response);

    if (next.length < ids.length) {
      const { count } = await prisma.quizSession.updateMany({
        where: guard,
        data: { responses: next, answeredCount: next.length },
      });
      if (count === 1) return { feedback, result: null, topicId: session.topicId, kind: session.kind, review: null };
      continue; // another request answered first: re-read
    }

    const score = scoreResponses(next, ids.length);
    const durationSec = quizDurationSeconds(
      session.startedAt,
      next.map((r) => new Date(r.answeredAt)),
    );
    let review: ReviewOutcome | null = null;
    try {
      review = await prisma.$transaction(async (tx) => {
        const { count } = await tx.quizSession.updateMany({
          where: guard,
          data: { responses: next, answeredCount: next.length, completedAt: now },
        });
        if (count !== 1) throw new Conflict();
        const saved = await tx.quizAttempt.create({
          data: {
            userId,
            topicId: session.topicId,
            kind: session.kind,
            score: score.score,
            total: score.total,
            passed: score.passed,
            answers: next,
            durationSec,
            createdAt: now,
          },
          select: { id: true },
        });
        await tx.quizSession.update({ where: { id: session.id }, data: { attemptId: saved.id } });
        // A finished review quiz completes the topic's due review and schedules the next one.
        return session.kind === "REVIEW" ? completeDueReview(tx, userId, session.topicId, score.passed, now) : null;
      });
    } catch (error) {
      if (error instanceof Conflict) continue;
      throw error;
    }
    return { feedback, result: score, topicId: session.topicId, kind: session.kind, review };
  }
  throw new QuizError("The quiz changed while your answer was being saved. Try again.");
}

/**
 * The questions answered wrongly in the user's latest practice (LEARN) quiz
 * of the topic, in the order they were asked, for the "My mistakes" note.
 * Questions removed from the bank since are skipped.
 */
export async function getLatestQuizMistakes(userId: string, topicId: string): Promise<QuizMistake[]> {
  const attempt = await prisma.quizAttempt.findFirst({
    where: { userId, topicId, kind: "LEARN" },
    orderBy: { createdAt: "desc" },
    select: { answers: true },
  });
  const responses = quizResponsesSchema.safeParse(attempt?.answers ?? []);
  if (!responses.success) return [];
  const wrong = responses.data.filter((r) => !r.correct);
  if (wrong.length === 0) return [];

  const rows = await prisma.question.findMany({
    where: { topicId, id: { in: wrong.map((r) => r.questionId) } },
    select: QUESTION_SELECT,
  });
  const byId = new Map(rows.map((row) => [row.id, toFullQuestion(row)]));
  return wrong.flatMap((response) => {
    const question = byId.get(response.questionId);
    if (!question) return [];
    const tolerance = question.type === "NUMERIC" && question.tolerance ? ` (± ${question.tolerance})` : "";
    return [
      {
        questionId: question.id,
        prompt: question.prompt,
        yourAnswer: formatAnswer(question, response.answer),
        correctAnswer: formatAnswer(question, question.answer) + tolerance,
      },
    ];
  });
}
