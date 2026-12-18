import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => ({
  review: { findFirst: vi.fn(), findMany: vi.fn(), updateMany: vi.fn(), create: vi.fn(), count: vi.fn() },
  topicProgress: { updateMany: vi.fn(), count: vi.fn() },
  quizSession: { findMany: vi.fn() },
  quizAttempt: { aggregate: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ prisma: db }));

const { completeDueReview, findOpenReview, getDueReview, getReviewQueue } = await import("./review-store");

type Tx = Parameters<typeof completeDueReview>[0];
const tx = db as unknown as Tx;

const now = new Date("2026-12-21T12:00:00Z");
const dueToday = { id: "r1", stage: 1, dueAt: new Date("2026-12-21T15:30:00Z") };

beforeEach(() => {
  for (const model of Object.values(db)) {
    for (const fn of Object.values(model)) fn.mockReset();
  }
  db.review.findFirst.mockResolvedValue(dueToday);
  db.review.updateMany.mockResolvedValue({ count: 1 });
  db.review.create.mockResolvedValue({});
  db.topicProgress.updateMany.mockResolvedValue({ count: 1 });
});

describe("findOpenReview / getDueReview", () => {
  it("looks up the user's open review of the topic", async () => {
    await findOpenReview("u1", "t1");
    expect(db.review.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1", topicId: "t1", completedAt: null } }),
    );
  });

  it("returns the review only while it is due (from the start of its due day)", async () => {
    expect(await getDueReview("u1", "t1", now)).toEqual(dueToday);
    db.review.findFirst.mockResolvedValueOnce({ ...dueToday, dueAt: new Date("2026-12-22T09:00:00Z") });
    expect(await getDueReview("u1", "t1", now)).toBeNull();
    db.review.findFirst.mockResolvedValueOnce(null);
    expect(await getDueReview("u1", "t1", now)).toBeNull();
  });
});

describe("completeDueReview", () => {
  it("passing stage 1 completes it and schedules stage 2 five days later", async () => {
    const out = await completeDueReview(tx, "u1", "t1", true, now);
    expect(db.review.updateMany).toHaveBeenCalledWith({
      where: { id: "r1", userId: "u1", completedAt: null },
      data: { completedAt: now, passed: true },
    });
    expect(db.review.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", stage: 2, dueAt: new Date("2026-12-26T12:00:00Z") },
    });
    expect(db.topicProgress.updateMany).not.toHaveBeenCalled();
    expect(out).toEqual({ stage: 1, passed: true, mastered: false, nextDueAt: "2026-12-26T12:00:00.000Z", nextStage: 2 });
  });

  it("passing stage 2 schedules stage 3 seven days later", async () => {
    db.review.findFirst.mockResolvedValueOnce({ ...dueToday, stage: 2 });
    const out = await completeDueReview(tx, "u1", "t1", true, now);
    expect(db.review.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", stage: 3, dueAt: new Date("2026-12-28T12:00:00Z") },
    });
    expect(out).toMatchObject({ nextStage: 3, mastered: false });
  });

  it("a failed review comes back tomorrow at the same stage", async () => {
    db.review.findFirst.mockResolvedValueOnce({ ...dueToday, stage: 2 });
    const out = await completeDueReview(tx, "u1", "t1", false, now);
    expect(db.review.updateMany).toHaveBeenCalledWith(expect.objectContaining({ data: { completedAt: now, passed: false } }));
    expect(db.review.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", stage: 2, dueAt: new Date("2026-12-22T12:00:00Z") },
    });
    expect(out).toEqual({ stage: 2, passed: false, mastered: false, nextDueAt: "2026-12-22T12:00:00.000Z", nextStage: 2 });
  });

  it("passing stage 3 masters the topic and schedules nothing", async () => {
    db.review.findFirst.mockResolvedValueOnce({ ...dueToday, stage: 3 });
    const out = await completeDueReview(tx, "u1", "t1", true, now);
    expect(db.topicProgress.updateMany).toHaveBeenCalledWith({
      where: { userId: "u1", topicId: "t1", status: "LEARNT" },
      data: { status: "MASTERED" },
    });
    expect(db.review.create).not.toHaveBeenCalled();
    expect(out).toEqual({ stage: 3, passed: true, mastered: true, nextDueAt: null, nextStage: null });
  });

  it("does nothing when no review is open or it isn't due yet", async () => {
    db.review.findFirst.mockResolvedValueOnce(null);
    expect(await completeDueReview(tx, "u1", "t1", true, now)).toBeNull();
    db.review.findFirst.mockResolvedValueOnce({ ...dueToday, dueAt: new Date("2026-12-23T09:00:00Z") });
    expect(await completeDueReview(tx, "u1", "t1", true, now)).toBeNull();
    expect(db.review.updateMany).not.toHaveBeenCalled();
    expect(db.review.create).not.toHaveBeenCalled();
  });

  it("completes a review once when a concurrent request got there first", async () => {
    db.review.updateMany.mockResolvedValueOnce({ count: 0 });
    expect(await completeDueReview(tx, "u1", "t1", true, now)).toBeNull();
    expect(db.review.create).not.toHaveBeenCalled();
    expect(db.topicProgress.updateMany).not.toHaveBeenCalled();
  });
});

describe("getReviewQueue", () => {
  const topic = (n: number) => ({ id: `t${n}`, number: n, slug: `topic-${n}`, title: `Topic ${n}` });

  it("groups the user's open reviews, marks started ones and adds the totals", async () => {
    db.review.findMany.mockResolvedValue([
      { id: "a", stage: 2, dueAt: new Date("2026-12-24T10:00:00Z"), topic: topic(5) },
      { id: "b", stage: 1, dueAt: new Date("2026-12-21T10:00:00Z"), topic: topic(9) },
      { id: "c", stage: 1, dueAt: new Date("2026-12-21T10:00:00Z"), topic: topic(2) },
      { id: "d", stage: 1, dueAt: new Date("2026-12-19T10:00:00Z"), topic: topic(7) },
    ]);
    db.quizSession.findMany.mockResolvedValue([{ topicId: "t9" }]);
    db.topicProgress.count.mockResolvedValue(1);
    db.review.count.mockResolvedValue(4);
    db.quizAttempt.aggregate.mockResolvedValue({ _sum: { durationSec: 900 } });

    const queue = await getReviewQueue("u1", now);

    expect(db.review.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "u1", completedAt: null } }));
    expect(db.quizSession.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "u1", kind: "REVIEW", completedAt: null } }),
    );
    expect(db.topicProgress.count).toHaveBeenCalledWith({ where: { userId: "u1", status: "MASTERED" } });
    expect(db.quizAttempt.aggregate).toHaveBeenCalledWith({ where: { userId: "u1", kind: "REVIEW" }, _sum: { durationSec: true } });

    expect(queue.groups.overdue.map((r) => r.id)).toEqual(["d"]);
    // Same due time: lower topic number first.
    expect(queue.groups.today.map((r) => r.id)).toEqual(["c", "b"]);
    expect(queue.groups.upcoming.map((r) => r.id)).toEqual(["a"]);
    expect(queue.groups.today.find((r) => r.id === "b")?.inProgress).toBe(true);
    expect(queue.groups.today.find((r) => r.id === "c")?.inProgress).toBe(false);
    expect(queue).toMatchObject({ masteredCount: 1, completedCount: 4, reviewSeconds: 900 });
  });

  it("reports no review time when there are no review attempts", async () => {
    db.review.findMany.mockResolvedValue([]);
    db.quizSession.findMany.mockResolvedValue([]);
    db.topicProgress.count.mockResolvedValue(0);
    db.review.count.mockResolvedValue(0);
    db.quizAttempt.aggregate.mockResolvedValue({ _sum: { durationSec: null } });
    const queue = await getReviewQueue("u1", now);
    expect(queue).toEqual({ groups: { overdue: [], today: [], upcoming: [] }, masteredCount: 0, completedCount: 0, reviewSeconds: 0 });
  });
});
