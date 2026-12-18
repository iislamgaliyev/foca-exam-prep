import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const db = vi.hoisted(() => {
  const mock = {
    topicProgress: { findUnique: vi.fn(), findMany: vi.fn(), create: vi.fn(), updateMany: vi.fn() },
    studyInterval: { create: vi.fn() },
    $transaction: vi.fn(),
  };
  mock.$transaction.mockImplementation(async (fn: (tx: typeof mock) => unknown) => fn(mock));
  return mock;
});
vi.mock("@/lib/db", () => ({ prisma: db }));

const { pauseAllTimers, TimerConflictError, updateTimer } = await import("./timer-store");
const { INITIAL_TIMER_STATE, pauseTimer, startLearning } = await import("./progress");

const now = new Date("2026-12-18T12:00:00Z");
const t0 = new Date("2026-12-18T11:59:00Z");
const runningRow = {
  id: "p1",
  status: "IN_PROGRESS" as const,
  startedAt: t0,
  activeSeconds: 100,
  timerRunningSince: t0,
  timerLastSeenAt: t0,
  timerPausedManually: false,
};
const pauseManual = (state: typeof INITIAL_TIMER_STATE, at: Date) => pauseTimer(state, at, { manual: true });
const uniqueViolation = () =>
  new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", clientVersion: "6" });

beforeEach(() => {
  for (const fn of Object.values(db.topicProgress)) fn.mockReset();
  db.studyInterval.create.mockReset().mockResolvedValue({});
  db.$transaction.mockClear();
  db.topicProgress.findUnique.mockResolvedValue(runningRow);
  db.topicProgress.updateMany.mockResolvedValue({ count: 1 });
  db.topicProgress.create.mockResolvedValue({});
});

describe("updateTimer", () => {
  it("writes the transition with a compare-and-set on the row it read", async () => {
    const next = await updateTimer("u1", "t1", pauseManual, now);
    expect(next).toMatchObject({ activeSeconds: 160, timerRunningSince: null, timerPausedManually: true });
    expect(db.topicProgress.findUnique).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId_topicId: { userId: "u1", topicId: "t1" } } }),
    );
    expect(db.topicProgress.updateMany).toHaveBeenCalledWith({
      where: {
        id: "p1",
        status: "IN_PROGRESS",
        activeSeconds: 100,
        timerRunningSince: t0,
        timerLastSeenAt: t0,
        timerPausedManually: false,
      },
      data: next,
    });
  });

  it("records the banked run as a study interval in the same transaction", async () => {
    await updateTimer("u1", "t1", pauseManual, now);
    expect(db.$transaction).toHaveBeenCalledTimes(1);
    // The run started at t0 and added 60 s (100 → 160).
    expect(db.studyInterval.create).toHaveBeenCalledWith({
      data: { userId: "u1", topicId: "t1", startedAt: t0, seconds: 60 },
    });
  });

  it("doesn't record an interval when the compare-and-set loses", async () => {
    const pausedRow = { ...runningRow, activeSeconds: 150, timerRunningSince: null, timerLastSeenAt: null };
    db.topicProgress.findUnique.mockResolvedValueOnce(runningRow).mockResolvedValueOnce(pausedRow);
    db.topicProgress.updateMany.mockResolvedValueOnce({ count: 0 });
    await updateTimer("u1", "t1", pauseManual, now);
    // First attempt lost; the second read was already paused, so nothing more is banked.
    expect(db.studyInterval.create).not.toHaveBeenCalled();
  });

  it("writes heartbeats without a transaction or an interval", async () => {
    const { heartbeatTimer } = await import("./progress");
    await updateTimer("u1", "t1", heartbeatTimer, now);
    expect(db.topicProgress.updateMany).toHaveBeenCalledTimes(1);
    expect(db.$transaction).not.toHaveBeenCalled();
    expect(db.studyInterval.create).not.toHaveBeenCalled();
  });

  it("re-reads and retries when another request changed the row first", async () => {
    const pausedRow = { ...runningRow, activeSeconds: 150, timerRunningSince: null, timerLastSeenAt: null };
    db.topicProgress.findUnique.mockResolvedValueOnce(runningRow).mockResolvedValueOnce(pausedRow);
    db.topicProgress.updateMany.mockResolvedValueOnce({ count: 0 });
    const next = await updateTimer("u1", "t1", pauseManual, now);
    // The second read is already paused: time isn't banked twice.
    expect(next.activeSeconds).toBe(150);
    expect(next.timerPausedManually).toBe(true);
    expect(db.topicProgress.updateMany).toHaveBeenCalledTimes(2);
  });

  it("gives up after repeated conflicts", async () => {
    db.topicProgress.updateMany.mockResolvedValue({ count: 0 });
    await expect(updateTimer("u1", "t1", pauseManual, now)).rejects.toBeInstanceOf(TimerConflictError);
    expect(db.topicProgress.updateMany).toHaveBeenCalledTimes(3);
  });

  it("doesn't write when nothing changes", async () => {
    db.topicProgress.findUnique.mockResolvedValue(null);
    await expect(updateTimer("u1", "t1", pauseManual, now)).resolves.toEqual(INITIAL_TIMER_STATE);
    expect(db.topicProgress.create).not.toHaveBeenCalled();
    expect(db.topicProgress.updateMany).not.toHaveBeenCalled();
  });

  it("creates the progress row on Start learning", async () => {
    db.topicProgress.findUnique.mockResolvedValue(null);
    const next = await updateTimer("u1", "t1", startLearning, now);
    expect(next).toMatchObject({ status: "IN_PROGRESS", startedAt: now, timerRunningSince: now });
    expect(db.topicProgress.create).toHaveBeenCalledWith({ data: { userId: "u1", topicId: "t1", ...next } });
  });

  it("falls back to updating when a concurrent Start created the row", async () => {
    db.topicProgress.findUnique.mockResolvedValueOnce(null).mockResolvedValueOnce(runningRow);
    db.topicProgress.create.mockRejectedValueOnce(uniqueViolation());
    const next = await updateTimer("u1", "t1", startLearning, now);
    // The row from the other request is running and live: only the heartbeat moves.
    expect(next).toMatchObject({ timerRunningSince: t0, timerLastSeenAt: now, activeSeconds: 100 });
  });

  it("rethrows other database errors", async () => {
    db.topicProgress.findUnique.mockResolvedValue(null);
    db.topicProgress.create.mockRejectedValue(new Error("connection lost"));
    await expect(updateTimer("u1", "t1", startLearning, now)).rejects.toThrow("connection lost");
  });
});

describe("pauseAllTimers", () => {
  it("pauses every running timer of the user, as an automatic pause", async () => {
    db.topicProgress.findMany.mockResolvedValue([{ topicId: "t1" }, { topicId: "t2" }]);
    await expect(pauseAllTimers("u1", now)).resolves.toBe(2);
    expect(db.topicProgress.findMany).toHaveBeenCalledWith({
      where: { userId: "u1", timerRunningSince: { not: null } },
      select: { topicId: true },
    });
    expect(db.topicProgress.updateMany).toHaveBeenCalledTimes(2);
    for (const [call] of db.topicProgress.updateMany.mock.calls) {
      expect(call.data).toMatchObject({ timerRunningSince: null, activeSeconds: 160, timerPausedManually: false });
    }
  });
});
