import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => {
  const mock = {
    question: { findMany: vi.fn(), findFirst: vi.fn(), count: vi.fn() },
    quizSession: { findFirst: vi.fn(), create: vi.fn(), deleteMany: vi.fn(), updateMany: vi.fn(), update: vi.fn() },
    quizAttempt: { findFirst: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
  };
  // Array form: run the queries; callback form: the mock itself is the transaction client.
  mock.$transaction.mockImplementation(async (arg: unknown) =>
    Array.isArray(arg) ? Promise.all(arg) : (arg as (tx: typeof mock) => unknown)(mock),
  );
  return mock;
});
vi.mock("@/lib/db", () => ({ prisma: db }));
const reviews = vi.hoisted(() => ({ completeDueReview: vi.fn() }));
vi.mock("./review-store", () => reviews);

const { QuizError, answerQuizQuestion, getLatestQuizMistakes, getQuizOverview, startQuizSession } = await import(
  "./quiz-store"
);

const now = new Date("2026-12-18T12:00:00Z");
const startedAt = new Date("2026-12-18T11:58:00Z");

type Row = {
  id: string;
  type: "SINGLE" | "MULTI" | "TRUE_FALSE" | "NUMERIC";
  prompt: string;
  options: string[] | null;
  answer: unknown;
  tolerance: number | null;
  explanation: string;
  difficulty: number;
};

function question(i: number, fields: Partial<Row> = {}): Row {
  return {
    id: `q${i}`,
    type: "SINGLE",
    prompt: `Question ${i}?`,
    options: ["right", "wrong", "also wrong"],
    answer: 0,
    tolerance: null,
    explanation: `Because ${i}.`,
    difficulty: 2,
    ...fields,
  };
}

const bank = Array.from({ length: 35 }, (_, i) => question(i + 1));
const byId = new Map(bank.map((q) => [q.id, q]));

function session(answered: boolean[], fields: Record<string, unknown> = {}) {
  const ids = (fields.questionIds as string[] | undefined) ?? ["q1", "q2", "q3"];
  return {
    id: "s1",
    userId: "u1",
    topicId: "t1",
    kind: "LEARN",
    questionIds: ids,
    responses: answered.map((correct, i) => ({
      questionId: ids[i],
      answer: correct ? 0 : 1,
      correct,
      answeredAt: new Date(startedAt.getTime() + (i + 1) * 20_000).toISOString(),
    })),
    answeredCount: answered.length,
    startedAt,
    completedAt: null,
    ...fields,
  };
}

beforeEach(() => {
  for (const model of [db.question, db.quizSession, db.quizAttempt]) {
    for (const fn of Object.values(model)) fn.mockReset();
  }
  reviews.completeDueReview.mockReset().mockResolvedValue(null);
  db.question.findMany.mockImplementation(async ({ where }: { where: { id?: { in: string[] } } }) =>
    where.id ? where.id.in.map((id) => byId.get(id)).filter(Boolean) : bank,
  );
  db.question.findFirst.mockImplementation(async ({ where }: { where: { id: string } }) => byId.get(where.id) ?? null);
  db.question.count.mockResolvedValue(bank.length);
  db.quizSession.create.mockResolvedValue({ id: "s-new" });
  db.quizSession.deleteMany.mockResolvedValue({ count: 0 });
  db.quizSession.updateMany.mockResolvedValue({ count: 1 });
  db.quizSession.update.mockResolvedValue({});
  db.quizAttempt.create.mockResolvedValue({ id: "a1" });
  db.quizAttempt.findFirst.mockResolvedValue(null);
});

describe("startQuizSession", () => {
  it("draws 20 questions and sends no answers or explanations to the client", async () => {
    const view = await startQuizSession("u1", "t1", "LEARN", now);
    expect(view).not.toBeNull();
    expect(view!.id).toBe("s-new");
    expect(view!.questions).toHaveLength(20);
    expect(view!.feedback).toEqual([]);
    for (const q of view!.questions) expect(Object.keys(q).sort()).toEqual(["difficulty", "options", "prompt", "type"]);
    expect(JSON.stringify(view)).not.toMatch(/Because/);

    const { data } = db.quizSession.create.mock.calls[0][0];
    expect(data).toMatchObject({ userId: "u1", topicId: "t1", kind: "LEARN", responses: [], startedAt: now });
    expect(new Set(data.questionIds).size).toBe(20);
    // The stored order is the order the client shows.
    expect(view!.questions.map((q) => q.prompt)).toEqual(data.questionIds.map((id: string) => byId.get(id)!.prompt));
  });

  it("replaces the user's unfinished quiz of the same kind", async () => {
    await startQuizSession("u1", "t1", "LEARN", now);
    expect(db.quizSession.deleteMany).toHaveBeenCalledWith({
      where: { userId: "u1", topicId: "t1", kind: "LEARN", completedAt: null },
    });
  });

  it("uses the whole bank when it is small, and returns null when it is empty", async () => {
    db.question.findMany.mockResolvedValueOnce(bank.slice(0, 4));
    expect((await startQuizSession("u1", "t1", "LEARN", now))!.questions).toHaveLength(4);
    db.question.findMany.mockResolvedValueOnce([]);
    expect(await startQuizSession("u1", "t1", "LEARN", now)).toBeNull();
    expect(db.quizSession.create).toHaveBeenCalledTimes(1);
  });
});

describe("answerQuizQuestion", () => {
  it("grades on the server, stores the answer with a compare-and-set and returns the feedback", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([]));
    const out = await answerQuizQuestion("u1", "s1", 0, 1, now);
    expect(out).toEqual({
      feedback: { answer: 1, correct: false, correctAnswer: 0, tolerance: null, explanation: "Because 1." },
      result: null,
      topicId: "t1",
      kind: "LEARN",
      review: null,
    });
    expect(db.quizSession.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "s1", userId: "u1" } }));
    expect(db.quizSession.updateMany).toHaveBeenCalledWith({
      where: { id: "s1", userId: "u1", answeredCount: 0, completedAt: null },
      data: {
        responses: [{ questionId: "q1", answer: 1, correct: false, answeredAt: now.toISOString() }],
        answeredCount: 1,
      },
    });
    expect(db.quizAttempt.create).not.toHaveBeenCalled();
  });

  it("locks the first answer in: answering again returns the stored feedback", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([false]));
    const out = await answerQuizQuestion("u1", "s1", 0, 0, now);
    expect(out.feedback).toMatchObject({ answer: 1, correct: false });
    expect(db.quizSession.updateMany).not.toHaveBeenCalled();
  });

  it("only finds the session user's own quiz", async () => {
    db.quizSession.findFirst.mockResolvedValue(null);
    await expect(answerQuizQuestion("intruder", "s1", 0, 0, now)).rejects.toBeInstanceOf(QuizError);
    expect(db.quizSession.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: "s1", userId: "intruder" } }),
    );
  });

  it("rejects skipping ahead, positions outside the quiz and invalid answers", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([true]));
    await expect(answerQuizQuestion("u1", "s1", 2, 0, now)).rejects.toThrow("in order");
    await expect(answerQuizQuestion("u1", "s1", 3, 0, now)).rejects.toThrow("isn't part of this quiz");
    await expect(answerQuizQuestion("u1", "s1", -1, 0, now)).rejects.toThrow("isn't part of this quiz");
    await expect(answerQuizQuestion("u1", "s1", 1, 7, now)).rejects.toThrow("valid answer");
    await expect(answerQuizQuestion("u1", "s1", 1, true, now)).rejects.toThrow("valid answer");
    expect(db.quizSession.updateMany).not.toHaveBeenCalled();
  });

  it("reports a question removed from the bank since the quiz started", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([], { questionIds: ["gone", "q2"] }));
    await expect(answerQuizQuestion("u1", "s1", 0, 0, now)).rejects.toThrow("removed");
  });

  it("re-reads after a concurrent answer and returns the answer that was stored first", async () => {
    db.quizSession.findFirst.mockResolvedValueOnce(session([])).mockResolvedValueOnce(session([true]));
    db.quizSession.updateMany.mockResolvedValueOnce({ count: 0 });
    const out = await answerQuizQuestion("u1", "s1", 0, 2, now);
    expect(out.feedback).toMatchObject({ answer: 0, correct: true });
    expect(db.quizSession.updateMany).toHaveBeenCalledTimes(1);
  });

  it("gives up after repeated conflicts", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([]));
    db.quizSession.updateMany.mockResolvedValue({ count: 0 });
    await expect(answerQuizQuestion("u1", "s1", 0, 0, now)).rejects.toThrow("Try again");
    expect(db.quizSession.updateMany).toHaveBeenCalledTimes(3);
  });

  it("the last answer completes the quiz and saves the attempt in one transaction", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([true, false]));
    const out = await answerQuizQuestion("u1", "s1", 2, 0, now);
    expect(out.result).toEqual({ score: 2, total: 3, passed: false });
    expect(db.$transaction).toHaveBeenCalledWith(expect.any(Function));
    expect(db.quizSession.updateMany).toHaveBeenCalledWith({
      where: { id: "s1", userId: "u1", answeredCount: 2, completedAt: null },
      data: expect.objectContaining({ answeredCount: 3, completedAt: now }),
    });
    const { data } = db.quizAttempt.create.mock.calls[0][0];
    expect(data).toMatchObject({ userId: "u1", topicId: "t1", kind: "LEARN", score: 2, total: 3, passed: false });
    expect(data.answers).toHaveLength(3);
    expect(data.answers[2]).toEqual({ questionId: "q3", answer: 0, correct: true, answeredAt: now.toISOString() });
    // Answers at 20 s and 40 s after the start, the last one at 120 s.
    expect(data.durationSec).toBe(120);
    expect(db.quizSession.update).toHaveBeenCalledWith({ where: { id: "s1" }, data: { attemptId: "a1" } });
    // A practice quiz doesn't touch reviews.
    expect(reviews.completeDueReview).not.toHaveBeenCalled();
    expect(out.review).toBeNull();
  });

  it("a finished review quiz completes the due review in the same transaction", async () => {
    const outcome = { stage: 1, passed: false, mastered: false, nextDueAt: "2026-12-19T12:00:00.000Z", nextStage: 1 };
    reviews.completeDueReview.mockResolvedValueOnce(outcome);
    db.quizSession.findFirst.mockResolvedValue(session([true, false], { kind: "REVIEW" }));
    const out = await answerQuizQuestion("u1", "s1", 2, 0, now);
    expect(db.quizAttempt.create.mock.calls[0][0].data).toMatchObject({ kind: "REVIEW", score: 2, passed: false });
    // The transaction client is passed through, so the review and the attempt commit together.
    expect(reviews.completeDueReview).toHaveBeenCalledWith(db, "u1", "t1", false, now);
    expect(out).toMatchObject({ kind: "REVIEW", result: { score: 2, total: 3, passed: false }, review: outcome });
  });

  it("doesn't complete a review before the review quiz's last answer", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([true], { kind: "REVIEW" }));
    await expect(answerQuizQuestion("u1", "s1", 1, 0, now)).resolves.toMatchObject({ result: null, review: null });
    expect(reviews.completeDueReview).not.toHaveBeenCalled();
  });

  it("passes with 80% and returns the score again on a retried last answer", async () => {
    const ids = Array.from({ length: 20 }, (_, i) => `q${i + 1}`);
    const answered = Array.from({ length: 19 }, (_, i) => i >= 4); // 15 correct so far
    const row = session(answered, { questionIds: ids });
    db.quizSession.findFirst.mockResolvedValue(row);
    const out = await answerQuizQuestion("u1", "s1", 19, 0, now);
    expect(out.result).toEqual({ score: 16, total: 20, passed: true });
    expect(db.quizAttempt.create.mock.calls[0][0].data).toMatchObject({ score: 16, total: 20, passed: true });

    const done = session([...answered, true], { questionIds: ids, completedAt: now });
    db.quizSession.findFirst.mockResolvedValue(done);
    const again = await answerQuizQuestion("u1", "s1", 19, 1, now);
    expect(again).toMatchObject({ feedback: { answer: 0, correct: true }, result: { score: 16, total: 20, passed: true } });
    expect(db.quizAttempt.create).toHaveBeenCalledTimes(1);
  });

  it("doesn't save a second attempt when a concurrent request completed the quiz", async () => {
    db.quizSession.findFirst
      .mockResolvedValueOnce(session([true, true]))
      .mockResolvedValueOnce(session([true, true, true], { completedAt: now }));
    db.quizSession.updateMany.mockResolvedValueOnce({ count: 0 });
    const out = await answerQuizQuestion("u1", "s1", 2, 1, now);
    expect(out).toMatchObject({ feedback: { answer: 0, correct: true }, result: { score: 3, total: 3, passed: true } });
    expect(db.quizAttempt.create).not.toHaveBeenCalled();
  });

  it("grades NUMERIC answers with the tolerance and returns it as feedback", async () => {
    byId.set("n1", question(99, { id: "n1", type: "NUMERIC", options: null, answer: 1157.63, tolerance: 0.5 }));
    db.quizSession.findFirst.mockResolvedValue(session([], { questionIds: ["n1", "q2"] }));
    const out = await answerQuizQuestion("u1", "s1", 0, 1158, now);
    expect(out.feedback).toMatchObject({ correct: true, correctAnswer: 1157.63, tolerance: 0.5 });
    byId.delete("n1");
  });
});

describe("getQuizOverview", () => {
  it("returns the bank size, the last attempt and whether the user ever passed", async () => {
    const createdAt = new Date("2026-12-17T09:00:00Z");
    db.quizSession.findFirst.mockResolvedValue(null);
    db.quizAttempt.findFirst
      .mockResolvedValueOnce({ score: 12, total: 20, passed: false, createdAt })
      .mockResolvedValueOnce({ id: "a0" });
    const overview = await getQuizOverview("u1", "t1");
    expect(overview).toEqual({
      bankSize: 35,
      session: null,
      lastAttempt: { score: 12, total: 20, passed: false, createdAt: createdAt.toISOString() },
      everPassed: true,
    });
    for (const [args] of db.quizAttempt.findFirst.mock.calls) expect(args.where).toMatchObject({ userId: "u1", topicId: "t1" });
  });

  it("resumes the user's unfinished quiz with feedback for the answered questions only", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([true]));
    const { session: view } = await getQuizOverview("u1", "t1");
    expect(db.quizSession.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1", topicId: "t1", kind: "LEARN", completedAt: null } }),
    );
    expect(view!.questions.map((q) => q.prompt)).toEqual(["Question 1?", "Question 2?", "Question 3?"]);
    expect(view!.feedback).toEqual([{ answer: 0, correct: true, correctAnswer: 0, tolerance: null, explanation: "Because 1." }]);
    expect(JSON.stringify(view)).not.toMatch(/Because 2|Because 3/);
  });

  it("doesn't resume a quiz whose questions were removed from the bank", async () => {
    db.quizSession.findFirst.mockResolvedValue(session([], { questionIds: ["q1", "gone"] }));
    expect((await getQuizOverview("u1", "t1")).session).toBeNull();
  });
});

describe("getLatestQuizMistakes", () => {
  const response = (questionId: string, answer: unknown, correct: boolean) => ({
    questionId,
    answer,
    correct,
    answeredAt: now.toISOString(),
  });

  it("lists the wrong answers of the user's latest practice quiz, in the order asked", async () => {
    byId.set("n1", question(98, { id: "n1", type: "NUMERIC", prompt: "Rate?", options: null, answer: 7.5, tolerance: 0.1 }));
    db.quizAttempt.findFirst.mockResolvedValue({
      answers: [response("q3", 2, false), response("q1", 0, true), response("n1", 7, false), response("gone", 0, false)],
    });
    const mistakes = await getLatestQuizMistakes("u1", "t1");
    expect(db.quizAttempt.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1", topicId: "t1", kind: "LEARN" }, orderBy: { createdAt: "desc" } }),
    );
    // Questions removed from the bank ("gone") are skipped.
    expect(mistakes).toEqual([
      { questionId: "q3", prompt: "Question 3?", yourAnswer: "also wrong", correctAnswer: "right" },
      { questionId: "n1", prompt: "Rate?", yourAnswer: "7", correctAnswer: "7.5 (± 0.1)" },
    ]);
    byId.delete("n1");
  });

  it("is empty without an attempt, with no wrong answers, or with unreadable answers", async () => {
    db.quizAttempt.findFirst.mockResolvedValueOnce(null);
    expect(await getLatestQuizMistakes("u1", "t1")).toEqual([]);
    db.quizAttempt.findFirst.mockResolvedValueOnce({ answers: [response("q1", 0, true)] });
    expect(await getLatestQuizMistakes("u1", "t1")).toEqual([]);
    db.quizAttempt.findFirst.mockResolvedValueOnce({ answers: { broken: true } });
    expect(await getLatestQuizMistakes("u1", "t1")).toEqual([]);
    expect(db.question.findMany).not.toHaveBeenCalled();
  });
});
