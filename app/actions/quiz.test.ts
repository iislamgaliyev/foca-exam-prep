import { beforeEach, describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ current: { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" } as unknown }));
const db = vi.hoisted(() => ({ topic: { findUnique: vi.fn() } }));
const store = vi.hoisted(() => ({ startQuizSession: vi.fn(), answerQuizQuestion: vi.fn() }));

vi.mock("@/lib/auth-guard", () => ({
  requireUser: vi.fn(async () => {
    if (!user.current) throw new Error("REDIRECT:/login");
    return user.current;
  }),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/quiz-store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/quiz-store")>()),
  startQuizSession: store.startQuizSession,
  answerQuizQuestion: store.answerQuizQuestion,
}));

const learnt = vi.hoisted(() => ({ checkTopicLearntSafely: vi.fn() }));
vi.mock("@/lib/learnt-store", () => learnt);

const reviews = vi.hoisted(() => ({ getDueReview: vi.fn() }));
vi.mock("@/lib/review-store", () => reviews);

const clock = vi.hoisted(() => ({ now: new Date("2026-12-21T12:00:00Z") }));
vi.mock("@/lib/now", () => ({ getNow: vi.fn(async () => clock.now) }));

const { startQuiz, submitQuizAnswer } = await import("./quiz");
const { QuizError } = await import("@/lib/quiz-store");

const view = { id: "s1", kind: "LEARN", questions: [], feedback: [] };
const feedback = { answer: 1, correct: true, correctAnswer: 1, tolerance: null, explanation: "Why." };

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  db.topic.findUnique.mockReset().mockResolvedValue({ id: "t1" });
  store.startQuizSession.mockReset().mockResolvedValue(view);
  store.answerQuizQuestion
    .mockReset()
    .mockResolvedValue({ feedback, result: null, topicId: "t1", kind: "LEARN", review: null });
  reviews.getDueReview.mockReset().mockResolvedValue({ id: "r1", stage: 1, dueAt: clock.now });
  learnt.checkTopicLearntSafely.mockReset().mockResolvedValue(null);
});

describe("quiz actions", () => {
  it("require a signed-in user", async () => {
    user.current = null;
    await expect(startQuiz({ topicId: "t1" })).rejects.toThrow("REDIRECT:/login");
    await expect(submitQuizAnswer({ sessionId: "s1", position: 0, answer: 1 })).rejects.toThrow("REDIRECT:/login");
    expect(store.startQuizSession).not.toHaveBeenCalled();
    expect(store.answerQuizQuestion).not.toHaveBeenCalled();
  });

  it("use the session user, never a client-sent user id", async () => {
    await startQuiz({ topicId: "t1", userId: "other" } as { topicId: string });
    expect(store.startQuizSession).toHaveBeenCalledWith("u1", "t1", "LEARN", clock.now);
    await submitQuizAnswer({ sessionId: "s1", position: 3, answer: [0, 2], userId: "other" } as {
      sessionId: string;
      position: number;
      answer: number[];
    });
    expect(store.answerQuizQuestion).toHaveBeenCalledWith("u1", "s1", 3, [0, 2], expect.any(Date));
  });

  it("reject invalid input without touching the database", async () => {
    for (const input of [{ topicId: "" }, { topicId: "x".repeat(65) }, {}, { topicId: "t1", kind: "EXAM" }]) {
      await expect(startQuiz(input as { topicId: string })).resolves.toEqual({ ok: false, error: "Invalid quiz request." });
    }
    const badAnswers = [
      { sessionId: "s1", position: -1, answer: 0 },
      { sessionId: "s1", position: 1.5, answer: 0 },
      { sessionId: "", position: 0, answer: 0 },
      { sessionId: "s1", position: 0, answer: "0" },
      { sessionId: "s1", position: 0, answer: Number.NaN },
      { sessionId: "s1", position: 0, answer: [0.5] },
      { sessionId: "s1", position: 0 },
    ];
    for (const input of badAnswers) {
      await expect(submitQuizAnswer(input as { sessionId: string; position: number; answer: number })).resolves.toEqual({
        ok: false,
        error: "That isn't a valid answer.",
      });
    }
    expect(db.topic.findUnique).not.toHaveBeenCalled();
    expect(store.answerQuizQuestion).not.toHaveBeenCalled();
  });
});

describe("startQuiz", () => {
  it("returns the new quiz", async () => {
    await expect(startQuiz({ topicId: "t1" })).resolves.toEqual({ ok: true, session: view });
  });

  it("reports an unknown topic and an empty bank", async () => {
    db.topic.findUnique.mockResolvedValueOnce(null);
    await expect(startQuiz({ topicId: "gone" })).resolves.toMatchObject({ ok: false, error: expect.stringMatching(/no longer exists/) });
    store.startQuizSession.mockResolvedValueOnce(null);
    await expect(startQuiz({ topicId: "t1" })).resolves.toMatchObject({ ok: false, error: expect.stringMatching(/no quiz questions/) });
  });
});

describe("submitQuizAnswer", () => {
  it("returns the server's feedback and, on the last question, the score", async () => {
    await expect(submitQuizAnswer({ sessionId: "s1", position: 0, answer: true })).resolves.toEqual({
      ok: true,
      feedback,
      result: null,
      learnt: null,
      review: null,
    });
    store.answerQuizQuestion.mockResolvedValueOnce({
      feedback,
      result: { score: 17, total: 20, passed: true },
      topicId: "t1",
      kind: "LEARN",
    });
    await expect(submitQuizAnswer({ sessionId: "s1", position: 19, answer: 12.5 })).resolves.toMatchObject({
      result: { score: 17, passed: true },
    });
  });

  it("runs the Learnt check only when an answer passes a practice quiz", async () => {
    const update = { timer: { status: "LEARNT" }, reviewDueAt: "2026-12-21T12:00:00.000Z" };
    learnt.checkTopicLearntSafely.mockResolvedValue(update);

    await submitQuizAnswer({ sessionId: "s1", position: 0, answer: 1 });
    store.answerQuizQuestion.mockResolvedValueOnce({
      feedback,
      result: { score: 10, total: 20, passed: false },
      topicId: "t1",
      kind: "LEARN",
    });
    await submitQuizAnswer({ sessionId: "s1", position: 19, answer: 1 });
    store.answerQuizQuestion.mockResolvedValueOnce({
      feedback,
      result: { score: 20, total: 20, passed: true },
      topicId: "t1",
      kind: "REVIEW",
    });
    await submitQuizAnswer({ sessionId: "s1", position: 19, answer: 1 });
    expect(learnt.checkTopicLearntSafely).not.toHaveBeenCalled();

    store.answerQuizQuestion.mockResolvedValueOnce({
      feedback,
      result: { score: 16, total: 20, passed: true },
      topicId: "t1",
      kind: "LEARN",
    });
    await expect(submitQuizAnswer({ sessionId: "s1", position: 19, answer: 1 })).resolves.toMatchObject({
      ok: true,
      learnt: update,
    });
    expect(learnt.checkTopicLearntSafely).toHaveBeenCalledWith("u1", "t1", expect.any(Date));
  });

  it("turns quiz problems into an error message and rethrows anything else", async () => {
    store.answerQuizQuestion.mockRejectedValueOnce(new QuizError("Answer the questions in order."));
    await expect(submitQuizAnswer({ sessionId: "s1", position: 5, answer: 0 })).resolves.toEqual({
      ok: false,
      error: "Answer the questions in order.",
    });
    store.answerQuizQuestion.mockRejectedValueOnce(new Error("connection lost"));
    await expect(submitQuizAnswer({ sessionId: "s1", position: 5, answer: 0 })).rejects.toThrow("connection lost");
  });
});

describe("review quizzes", () => {
  it("start only while the topic's review is due (checked with the app's now)", async () => {
    await expect(startQuiz({ topicId: "t1", kind: "REVIEW" })).resolves.toEqual({ ok: true, session: view });
    expect(reviews.getDueReview).toHaveBeenCalledWith("u1", "t1", clock.now);
    expect(store.startQuizSession).toHaveBeenCalledWith("u1", "t1", "REVIEW", clock.now);

    store.startQuizSession.mockClear();
    reviews.getDueReview.mockResolvedValueOnce(null);
    await expect(startQuiz({ topicId: "t1", kind: "REVIEW" })).resolves.toEqual({
      ok: false,
      error: "This topic has no review due right now.",
    });
    expect(store.startQuizSession).not.toHaveBeenCalled();
  });

  it("practice quizzes don't need a review", async () => {
    await startQuiz({ topicId: "t1", kind: "LEARN" });
    expect(reviews.getDueReview).not.toHaveBeenCalled();
  });

  it("return the review outcome with the last answer and skip the Learnt check", async () => {
    const outcome = { stage: 3, passed: true, mastered: true, nextDueAt: null, nextStage: null };
    store.answerQuizQuestion.mockResolvedValueOnce({
      feedback,
      result: { score: 18, total: 20, passed: true },
      topicId: "t1",
      kind: "REVIEW",
      review: outcome,
    });
    await expect(submitQuizAnswer({ sessionId: "s1", position: 19, answer: 1 })).resolves.toEqual({
      ok: true,
      feedback,
      result: { score: 18, total: 20, passed: true },
      learnt: null,
      review: outcome,
    });
    expect(store.answerQuizQuestion).toHaveBeenCalledWith("u1", "s1", 19, 1, clock.now);
    expect(learnt.checkTopicLearntSafely).not.toHaveBeenCalled();
  });
});
