import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TopicOverview } from "./topics";

const db = vi.hoisted(() => ({
  studyInterval: { findMany: vi.fn() },
  topicProgress: { findMany: vi.fn() },
  quizAttempt: { findMany: vi.fn(), groupBy: vi.fn() },
  sectionRead: { findMany: vi.fn() },
  user: { findUnique: vi.fn() },
  topic: { count: vi.fn() },
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
const topics = vi.hoisted(() => ({ getTopicOverviews: vi.fn() }));
vi.mock("@/lib/topic-queries", () => topics);
const reviews = vi.hoisted(() => ({ getReviewQueue: vi.fn() }));
vi.mock("@/lib/review-store", () => reviews);

const { getDashboard, getStats, getUserProgressSummaries } = await import("./stats-queries");

// 22 Dec 2026, 12:00 in Debrecen.
const now = new Date("2026-12-22T11:00:00Z");

function overview(number: number, status: TopicOverview["status"], timeSpent = 0): TopicOverview {
  return {
    id: `t${number}`,
    number,
    slug: `topic-${number}`,
    title: `Topic ${number}`,
    category: number <= 12 ? "INFORMATICS" : "ECONOMICS",
    summary: "",
    estimatedMinutes: 60,
    status,
    read: { read: 0, total: 3, complete: false },
    steps: { read: false, quiz: false, notes: false },
    timeSpent,
    nextReviewAt: null,
  };
}

const review = (id: string, number: number, dueAt: string) => ({
  id,
  stage: 1,
  dueAt: new Date(dueAt),
  inProgress: false,
  topic: { id: `t${number}`, number, slug: `topic-${number}`, title: `Topic ${number}` },
});

beforeEach(() => {
  for (const model of Object.values(db)) for (const fn of Object.values(model)) fn.mockReset();
  topics.getTopicOverviews.mockReset().mockResolvedValue([
    overview(1, "LEARNT", 3000),
    overview(2, "IN_PROGRESS", 900),
    overview(3, "NOT_STARTED"),
    overview(13, "NOT_STARTED"),
  ]);
  reviews.getReviewQueue.mockReset().mockResolvedValue({
    groups: {
      overdue: [review("r0", 4, "2026-12-21T09:00:00Z")],
      today: [review("r1", 1, "2026-12-22T15:00:00Z")],
      upcoming: [review("r2", 5, "2026-12-26T09:00:00Z")],
    },
    masteredCount: 0,
    completedCount: 0,
    reviewSeconds: 400,
  });
  db.user.findUnique.mockResolvedValue({ createdAt: new Date("2026-12-18T08:00:00Z") });
  db.studyInterval.findMany.mockResolvedValue([
    { startedAt: new Date("2026-12-20T09:00:00Z"), seconds: 1800 },
    { startedAt: new Date("2026-12-21T09:00:00Z"), seconds: 1200 },
    { startedAt: new Date("2026-12-22T09:00:00Z"), seconds: 600 },
  ]);
  // A live run that started 5 minutes ago and checked in a minute ago.
  db.topicProgress.findMany.mockResolvedValue([
    {
      activeSeconds: 600,
      timerRunningSince: new Date("2026-12-22T10:55:00Z"),
      timerLastSeenAt: new Date("2026-12-22T10:59:00Z"),
    },
  ]);
  db.quizAttempt.findMany.mockImplementation(async (args: { where: { kind?: string } }) =>
    args.where.kind === "REVIEW" ? [{ createdAt: new Date("2026-12-22T10:00:00Z"), durationSec: 400 }] : [],
  );
  db.sectionRead.findMany.mockResolvedValue([{ readAt: new Date("2026-12-19T10:00:00Z") }]);
  db.quizAttempt.groupBy.mockResolvedValue([]);
});

describe("getDashboard", () => {
  it("filters every per-user query by the given user", async () => {
    await getDashboard("u1", now);
    expect(topics.getTopicOverviews).toHaveBeenCalledWith("u1", now);
    expect(reviews.getReviewQueue).toHaveBeenCalledWith("u1", now);
    expect(db.user.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "u1" } }));
    for (const fn of [db.studyInterval.findMany, db.topicProgress.findMany, db.quizAttempt.findMany, db.sectionRead.findMany]) {
      for (const [args] of fn.mock.calls) expect(args.where.userId).toBe("u1");
    }
  });

  it("combines progress, pace, time, streak, due reviews and suggestions", async () => {
    const data = await getDashboard("u1", now);
    expect(data.progress).toMatchObject({ total: 4, learnt: 1, inProgress: 1 });
    // Started 18 Dec; at the start of 22 Dec floor(4 × 4 / 14) = 1 topic is expected: on track.
    expect(data.pace).toMatchObject({ status: "on-track", expectedByNow: 1 });
    expect(data.learnSeconds).toBe(3900);
    expect(data.reviewSeconds).toBe(400);
    // Today: a 600 s interval, the live run's 300 s and a 400 s review quiz.
    expect(data.todaySeconds).toBe(1300);
    // Studied 19 (a read), 20, 21 and 22 Dec.
    expect(data.streak).toEqual({ current: 4, longest: 4, studiedToday: true });
    expect(data.dueReviews.map((r) => r.id)).toEqual(["r0", "r1"]);
    expect(data.nextReview?.id).toBe("r2");
    expect(data.suggestions.map((t) => t.number)).toEqual([2, 3]);
  });
});

describe("getStats", () => {
  it("builds the per-topic, daily and quiz series for the user", async () => {
    db.quizAttempt.groupBy.mockResolvedValue([{ topicId: "t1", _sum: { durationSec: 400 } }]);
    db.quizAttempt.findMany.mockImplementation(async (args: { where: { kind?: string } }) =>
      args.where.kind === "REVIEW"
        ? [{ createdAt: new Date("2026-12-22T10:00:00Z"), durationSec: 400 }]
        : [
            {
              id: "a1",
              createdAt: new Date("2026-12-21T10:00:00Z"),
              kind: "LEARN",
              score: 18,
              total: 20,
              passed: true,
              topic: { number: 1, title: "Topic 1" },
            },
          ],
    );
    const data = await getStats("u1", now);

    expect(db.quizAttempt.groupBy).toHaveBeenCalledWith(expect.objectContaining({ where: { userId: "u1", kind: "REVIEW" } }));
    expect(data.topicTimes.map((t) => [t.number, t.learnSeconds, t.reviewSeconds])).toEqual([
      [1, 3000, 400],
      [2, 900, 0],
    ]);
    expect(data.daily).toHaveLength(14);
    expect(data.daily.at(-1)).toEqual({ date: "2026-12-22", learnSeconds: 900, reviewSeconds: 400 });
    expect(data.quizzes).toEqual([expect.objectContaining({ id: "a1", percent: 90, passed: true })]);
    expect(data).toMatchObject({ learnSeconds: 3900, reviewSeconds: 400, learntCount: 1, totalTopics: 4 });
  });
});

describe("getUserProgressSummaries", () => {
  it("counts learnt topics and adds learning (incl. a running timer) and review time per user", async () => {
    db.topic.count.mockResolvedValue(22);
    db.topicProgress.findMany.mockResolvedValue([
      { userId: "u1", status: "LEARNT", activeSeconds: 1000, timerRunningSince: null, timerLastSeenAt: null },
      { userId: "u1", status: "MASTERED", activeSeconds: 500, timerRunningSince: null, timerLastSeenAt: null },
      {
        userId: "u1",
        status: "IN_PROGRESS",
        activeSeconds: 100,
        timerRunningSince: new Date("2026-12-22T10:59:00Z"),
        timerLastSeenAt: new Date("2026-12-22T10:59:30Z"),
      },
      { userId: "u2", status: "IN_PROGRESS", activeSeconds: 50, timerRunningSince: null, timerLastSeenAt: null },
    ]);
    db.quizAttempt.groupBy.mockResolvedValue([
      { userId: "u1", _sum: { durationSec: 300 } },
      { userId: "u3", _sum: { durationSec: 20 } },
    ]);

    const { totalTopics, byUser } = await getUserProgressSummaries(now);
    expect(totalTopics).toBe(22);
    expect(byUser.get("u1")).toEqual({ learnt: 2, totalSeconds: 1000 + 500 + 160 + 300 });
    expect(byUser.get("u2")).toEqual({ learnt: 0, totalSeconds: 50 });
    expect(byUser.get("u3")).toEqual({ learnt: 0, totalSeconds: 20 });
    expect(byUser.has("u4")).toBe(false);
  });
});
