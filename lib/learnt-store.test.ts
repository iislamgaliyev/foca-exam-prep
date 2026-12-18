import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => {
  const mock = {
    topicProgress: { findUnique: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
    lessonSection: { count: vi.fn() },
    sectionRead: { count: vi.fn() },
    quizAttempt: { findFirst: vi.fn() },
    note: { findUnique: vi.fn() },
    review: { create: vi.fn() },
    studyInterval: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation(async (fn: (tx: typeof mock) => unknown) => fn(mock));
  return mock;
});
vi.mock("@/lib/db", () => ({ prisma: db }));

const { checkTopicLearnt, checkTopicLearntSafely, topicStepsDone } = await import("./learnt-store");
const { TimerConflictError } = await import("./timer-store");

const now = new Date("2026-12-18T12:00:00Z");
const t0 = new Date("2026-12-18T11:50:00Z");
const runningRow = {
  id: "p1",
  status: "IN_PROGRESS" as const,
  startedAt: t0,
  activeSeconds: 1000,
  timerRunningSince: t0,
  timerLastSeenAt: new Date("2026-12-18T11:59:30Z"),
  timerPausedManually: false,
};
const fullNote = { learned: "Keys", future: "Revise 3NF", mistakes: "Mixed up FK/PK" };
const uniqueViolation = () =>
  new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", clientVersion: "6" });

beforeEach(() => {
  for (const model of [db.topicProgress, db.lessonSection, db.sectionRead, db.quizAttempt, db.note, db.review, db.studyInterval]) {
    for (const fn of Object.values(model)) fn.mockReset();
  }
  db.$transaction.mockClear();
  db.topicProgress.findUnique.mockResolvedValue(runningRow);
  db.topicProgress.updateMany.mockResolvedValue({ count: 1 });
  db.topicProgress.create.mockResolvedValue({});
  db.lessonSection.count.mockResolvedValue(5);
  db.sectionRead.count.mockResolvedValue(5);
  db.quizAttempt.findFirst.mockResolvedValue({ id: "a1" });
  db.note.findUnique.mockResolvedValue(fullNote);
  db.review.create.mockResolvedValue({});
  db.studyInterval.create.mockResolvedValue({});
});

describe("topicStepsDone", () => {
  it("checks the user's reads, passed practice quiz and notes for the topic", async () => {
    expect(await topicStepsDone("u1", "t1")).toBe(true);
    expect(db.sectionRead.count).toHaveBeenCalledWith({ where: { userId: "u1", section: { topicId: "t1" } } });
    expect(db.quizAttempt.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1", topicId: "t1", kind: "LEARN", passed: true } }),
    );
    expect(db.note.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId_topicId: { userId: "u1", topicId: "t1" } } }),
    );
  });

  it("is false while any step is missing", async () => {
    db.sectionRead.count.mockResolvedValueOnce(4);
    expect(await topicStepsDone("u1", "t1")).toBe(false);
    db.quizAttempt.findFirst.mockResolvedValueOnce(null);
    expect(await topicStepsDone("u1", "t1")).toBe(false);
    db.note.findUnique.mockResolvedValueOnce({ ...fullNote, future: "  \n" });
    expect(await topicStepsDone("u1", "t1")).toBe(false);
    db.note.findUnique.mockResolvedValueOnce(null);
    expect(await topicStepsDone("u1", "t1")).toBe(false);
  });

  it("is false for a topic without lesson sections", async () => {
    db.lessonSection.count.mockResolvedValueOnce(0);
    db.sectionRead.count.mockResolvedValueOnce(0);
    expect(await topicStepsDone("u1", "t1")).toBe(false);
  });
});

describe("checkTopicLearnt", () => {
  it("sets LEARNT, stops the timer and creates the first review in 3 days, in one transaction", async () => {
    const out = await checkTopicLearnt("u1", "t1", now);

    expect(db.$transaction).toHaveBeenCalledTimes(1);
    expect(db.topicProgress.updateMany).toHaveBeenCalledWith({
      where: {
        id: "p1",
        status: "IN_PROGRESS",
        activeSeconds: 1000,
        timerRunningSince: t0,
        timerLastSeenAt: runningRow.timerLastSeenAt,
        timerPausedManually: false,
      },
      data: {
        status: "LEARNT",
        startedAt: t0,
        activeSeconds: 1600, // + the 10-minute run
        timerRunningSince: null,
        timerLastSeenAt: null,
        timerPausedManually: false,
        completedAt: now,
      },
    });
    expect(db.review.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", stage: 1, dueAt: new Date("2026-12-21T12:00:00Z") },
    });
    // The banked 10-minute run is recorded for the daily chart.
    expect(db.studyInterval.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", startedAt: t0, seconds: 600 },
    });
    expect(out).toEqual({
      timer: {
        status: "LEARNT",
        activeSeconds: 1600,
        runningSince: null,
        lastSeenAt: null,
        pausedManually: false,
        serverNow: now.getTime(),
      },
      reviewDueAt: "2026-12-21T12:00:00.000Z",
    });
  });

  it("does nothing while a step is missing", async () => {
    db.quizAttempt.findFirst.mockResolvedValue(null);
    expect(await checkTopicLearnt("u1", "t1", now)).toBeNull();
    expect(db.$transaction).not.toHaveBeenCalled();
    expect(db.review.create).not.toHaveBeenCalled();
  });

  it("does nothing for a topic already learnt or mastered", async () => {
    for (const status of ["LEARNT", "MASTERED"] as const) {
      db.topicProgress.findUnique.mockResolvedValueOnce({ ...runningRow, status, timerRunningSince: null });
      expect(await checkTopicLearnt("u1", "t1", now)).toBeNull();
    }
    expect(db.lessonSection.count).not.toHaveBeenCalled();
    expect(db.review.create).not.toHaveBeenCalled();
  });

  it("creates the progress row for a topic that was never started", async () => {
    db.topicProgress.findUnique.mockResolvedValue(null);
    const out = await checkTopicLearnt("u1", "t1", now);
    expect(db.topicProgress.create).toHaveBeenCalledWith({
      data: {
        userId: "u1",
        topicId: "t1",
        status: "LEARNT",
        startedAt: now,
        activeSeconds: 0,
        timerRunningSince: null,
        timerLastSeenAt: null,
        timerPausedManually: false,
        completedAt: now,
      },
    });
    expect(db.review.create).toHaveBeenCalledTimes(1);
    expect(db.studyInterval.create).not.toHaveBeenCalled();
    expect(out?.timer.activeSeconds).toBe(0);
  });

  it("pulls a review that would land after Jan 6 back to Jan 6", async () => {
    const late = new Date("2027-01-05T09:00:00Z");
    const out = await checkTopicLearnt("u1", "t1", late);
    expect(out?.reviewDueAt).toBe("2027-01-05T23:00:00.000Z");
  });

  it("re-reads after a concurrent change and creates only one review", async () => {
    // Another request made the topic Learnt between the read and the write.
    db.topicProgress.updateMany.mockResolvedValueOnce({ count: 0 });
    db.topicProgress.findUnique
      .mockResolvedValueOnce(runningRow)
      .mockResolvedValueOnce({ ...runningRow, status: "LEARNT", timerRunningSince: null });
    expect(await checkTopicLearnt("u1", "t1", now)).toBeNull();
    expect(db.review.create).not.toHaveBeenCalled();
  });

  it("retries when a concurrent request created the row first", async () => {
    db.topicProgress.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(runningRow);
    db.topicProgress.create.mockRejectedValueOnce(uniqueViolation());
    expect(await checkTopicLearnt("u1", "t1", now)).not.toBeNull();
    expect(db.topicProgress.updateMany).toHaveBeenCalledTimes(1);
  });

  it("gives up after repeated conflicts, and the safe variant logs instead of throwing", async () => {
    db.topicProgress.updateMany.mockResolvedValue({ count: 0 });
    await expect(checkTopicLearnt("u1", "t1", now)).rejects.toBeInstanceOf(TimerConflictError);
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await checkTopicLearntSafely("u1", "t1", now)).toBeNull();
    expect(log).toHaveBeenCalled();
    log.mockRestore();
  });

  it("rethrows other database errors", async () => {
    db.review.create.mockRejectedValueOnce(new Error("connection lost"));
    await expect(checkTopicLearnt("u1", "t1", now)).rejects.toThrow("connection lost");
  });
});
