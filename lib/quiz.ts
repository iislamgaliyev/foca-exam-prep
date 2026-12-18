/**
 * Quiz rules (pure; safe to import from client components).
 *
 * - A quiz draws QUIZ_SIZE random questions from the topic's bank (the whole
 *   bank, shuffled, if it is smaller).
 * - Answers are validated against the question (`parseAnswer`) and graded
 *   (`gradeAnswer`) on the server only. The client gets `PublicQuestion`s,
 *   which carry no answer, tolerance or explanation; those come back in a
 *   `QuizFeedback` once the user has answered.
 * - A quiz is passed with at least PASS_PERCENT % correct (16 of 20).
 *
 * The database side (sessions, attempts) is in `lib/quiz-store.ts`.
 */
import { z } from "zod";

export const QUIZ_SIZE = 20;
export const PASS_PERCENT = 80;
/** A gap between two answers longer than this counts as this much quiz time (the user was away). */
export const MAX_ANSWER_GAP_SECONDS = 5 * 60;

export type QuestionType = "SINGLE" | "MULTI" | "TRUE_FALSE" | "NUMERIC";
export type QuizKind = "LEARN" | "REVIEW";

/** SINGLE: option index · MULTI: sorted option indexes · TRUE_FALSE: boolean · NUMERIC: number. */
export type QuizAnswer = number | number[] | boolean;

/** What grading needs to know about a question (server-only data). */
export interface GradableQuestion {
  type: QuestionType;
  options: string[] | null;
  answer: QuizAnswer;
  /** NUMERIC only: accepted absolute deviation (null or 0 = exact). */
  tolerance: number | null;
}

/** A question as sent to the client before it is answered: no answer, tolerance or explanation. */
export interface PublicQuestion {
  type: QuestionType;
  prompt: string;
  options: string[] | null;
  difficulty: number;
}

/** Sent to the client once a question has been answered. */
export interface QuizFeedback {
  answer: QuizAnswer;
  correct: boolean;
  correctAnswer: QuizAnswer;
  tolerance: number | null;
  explanation: string;
}

/**
 * One answered question, as stored on a quiz session and in `QuizAttempt.answers`
 * (a type alias rather than an interface so Prisma accepts it as JSON).
 */
export type QuizResponse = {
  questionId: string;
  answer: QuizAnswer;
  correct: boolean;
  /** ISO timestamp. */
  answeredAt: string;
};

export interface QuizScore {
  score: number;
  total: number;
  passed: boolean;
}

// ---------------------------------------------------------------------------
// Drawing questions
// ---------------------------------------------------------------------------

/**
 * `count` items picked uniformly at random without repetition, in random
 * order (a partial Fisher–Yates shuffle). Returns every item, shuffled, when
 * there are fewer than `count`. `random` returns a number in [0, 1).
 */
export function sampleQuestions<T>(items: readonly T[], count: number = QUIZ_SIZE, random: () => number = Math.random): T[] {
  const pool = [...items];
  const n = Math.min(Math.max(0, Math.floor(count)), pool.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(random() * (pool.length - i));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

// ---------------------------------------------------------------------------
// Validating and grading answers
// ---------------------------------------------------------------------------

const index = z.number().int().min(0);

/**
 * Checks that `raw` (sent by the client) is a well-formed answer to the
 * question and normalizes it (MULTI indexes are sorted). Returns null if it
 * isn't: wrong shape for the type, an option index out of range, a repeated
 * or empty MULTI selection, or a non-finite number.
 */
export function parseAnswer(question: Pick<GradableQuestion, "type" | "options">, raw: unknown): QuizAnswer | null {
  const optionCount = question.options?.length ?? 0;
  switch (question.type) {
    case "SINGLE": {
      const parsed = index.safeParse(raw);
      return parsed.success && parsed.data < optionCount ? parsed.data : null;
    }
    case "MULTI": {
      const parsed = z.array(index).min(1).safeParse(raw);
      if (!parsed.success) return null;
      const picked = parsed.data;
      if (new Set(picked).size !== picked.length || picked.some((i) => i >= optionCount)) return null;
      return [...picked].sort((a, b) => a - b);
    }
    case "TRUE_FALSE":
      return typeof raw === "boolean" ? raw : null;
    case "NUMERIC":
      return typeof raw === "number" && Number.isFinite(raw) ? raw : null;
  }
}

function sameIndexes(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sortedA = [...a].sort((x, y) => x - y);
  const sortedB = [...b].sort((x, y) => x - y);
  return sortedA.every((value, i) => value === sortedB[i]);
}

/**
 * Whether `answer` is correct. MULTI needs exactly the right set of options
 * (no partial credit). NUMERIC accepts |answer − expected| ≤ tolerance, with
 * a tiny allowance for floating-point rounding. A mismatched answer shape is
 * simply wrong.
 */
export function gradeAnswer(question: GradableQuestion, answer: QuizAnswer): boolean {
  const expected = question.answer;
  switch (question.type) {
    case "SINGLE":
      return typeof answer === "number" && answer === expected;
    case "MULTI":
      return Array.isArray(answer) && Array.isArray(expected) && sameIndexes(answer, expected);
    case "TRUE_FALSE":
      return typeof answer === "boolean" && answer === expected;
    case "NUMERIC": {
      if (typeof answer !== "number" || typeof expected !== "number" || !Number.isFinite(answer)) return false;
      const tolerance = Math.max(0, question.tolerance ?? 0);
      const rounding = 1e-9 * Math.max(1, Math.abs(expected));
      return Math.abs(answer - expected) <= tolerance + rounding;
    }
  }
}

// ---------------------------------------------------------------------------
// Scores
// ---------------------------------------------------------------------------

/** Correct answers needed to pass a quiz of `total` questions (16 of 20). */
export function passMark(total: number): number {
  return Math.ceil((total * PASS_PERCENT) / 100);
}

/** At least PASS_PERCENT % correct; an empty quiz is never passed. */
export function isPassingScore(score: number, total: number): boolean {
  return total > 0 && score * 100 >= total * PASS_PERCENT;
}

export function scoreResponses(responses: readonly Pick<QuizResponse, "correct">[], total: number): QuizScore {
  const score = responses.filter((r) => r.correct).length;
  return { score, total, passed: isPassingScore(score, total) };
}

/**
 * Time spent on a quiz: the gaps from the start to the first answer and
 * between answers, each capped at `maxGapSeconds` so a quiz left open (or
 * resumed the next day) doesn't count the time away.
 */
export function quizDurationSeconds(
  startedAt: Date,
  answeredAt: readonly Date[],
  maxGapSeconds: number = MAX_ANSWER_GAP_SECONDS,
): number {
  let previous = startedAt.getTime();
  let total = 0;
  for (const at of answeredAt) {
    const gap = Math.max(0, (at.getTime() - previous) / 1000);
    total += Math.min(gap, maxGapSeconds);
    previous = Math.max(previous, at.getTime());
  }
  return Math.round(total);
}

// ---------------------------------------------------------------------------
// Stored JSON
// ---------------------------------------------------------------------------

export const quizAnswerSchema = z.union([z.number().finite(), z.array(z.number().int()), z.boolean()]);

export const quizResponseSchema = z.object({
  questionId: z.string().min(1),
  answer: quizAnswerSchema,
  correct: z.boolean(),
  answeredAt: z.string(),
});

export const quizResponsesSchema = z.array(quizResponseSchema);
export const questionIdsSchema = z.array(z.string().min(1));

// ---------------------------------------------------------------------------
// Client input
// ---------------------------------------------------------------------------

const NUMBER = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

/**
 * Parses what the user typed for a NUMERIC question. Spaces (also thin and
 * non-breaking spaces) and "_" are ignored. A comma is a decimal separator
 * ("12,5" → 12.5), unless the text also has a dot, in which case commas are
 * thousands separators ("1,234.5" → 1234.5). Returns null if it isn't a
 * finite number.
 */
export function parseNumberInput(text: string): number | null {
  let cleaned = text.replace(/[\s\u00a0\u2009\u202f_]/g, "").replace(/\u2212/g, "-");
  if (cleaned.includes(",")) {
    if (cleaned.includes(".")) cleaned = cleaned.replace(/,/g, "");
    else if ((cleaned.match(/,/g) ?? []).length === 1) cleaned = cleaned.replace(",", ".");
    else return null;
  }
  if (!NUMBER.test(cleaned)) return null;
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : null;
}

/** Display form of an answer, e.g. for "Your answer" / "Correct answer" and the mistakes note. */
export function formatAnswer(question: Pick<PublicQuestion, "type" | "options">, answer: QuizAnswer): string {
  const option = (i: number) => question.options?.[i] ?? `Option ${i + 1}`;
  switch (question.type) {
    case "SINGLE":
      return typeof answer === "number" ? option(answer) : "";
    case "MULTI":
      return Array.isArray(answer) ? answer.map(option).join("; ") : "";
    case "TRUE_FALSE":
      return answer === true ? "True" : answer === false ? "False" : "";
    case "NUMERIC":
      return typeof answer === "number" ? String(answer) : "";
  }
}
