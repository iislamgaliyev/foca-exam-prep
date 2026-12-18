import { beforeEach, describe, expect, it, vi } from "vitest";

import type { TimerState } from "@/lib/progress";

const user = vi.hoisted(() => ({ current: { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" } as unknown }));
const db = vi.hoisted(() => ({ topic: { findUnique: vi.fn() } }));
const store = vi.hoisted(() => ({ updateTimer: vi.fn() }));

vi.mock("@/lib/auth-guard", () => ({
  requireUser: vi.fn(async () => {
    if (!user.current) throw new Error("REDIRECT:/login");
    return user.current;
  }),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/timer-store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/timer-store")>()),
  updateTimer: store.updateTimer,
}));

const { pauseTimer, resumeTimer, startLearning, timerHeartbeat } = await import("./timer");
const { INITIAL_TIMER_STATE, TIMER_STALE_AFTER_SECONDS } = await import("@/lib/progress");
const { TimerConflictError } = await import("@/lib/timer-store");

type Transition = (state: TimerState, now: Date) => TimerState;
/** The transition the action passed to updateTimer, applied to `state`. */
const appliedTo = (state: TimerState, now: Date) => (store.updateTimer.mock.calls.at(-1)![2] as Transition)(state, now);

const t0 = new Date("2026-12-18T10:00:00Z");
const running: TimerState = {
  status: "IN_PROGRESS",
  startedAt: t0,
  activeSeconds: 0,
  timerRunningSince: t0,
  timerLastSeenAt: new Date(t0.getTime() + 600_000),
  timerPausedManually: false,
};
const at = (seconds: number) => new Date(t0.getTime() + seconds * 1000);

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  db.topic.findUnique.mockReset().mockResolvedValue({ id: "t1" });
  store.updateTimer.mockReset().mockImplementation(async (_u, _t, transition: Transition, now: Date) =>
    transition(running, now),
  );
});

describe("timer actions", () => {
  it("all require a signed-in user", async () => {
    user.current = null;
    for (const call of [
      () => startLearning({ topicId: "t1" }),
      () => pauseTimer({ topicId: "t1", manual: true }),
      () => resumeTimer({ topicId: "t1", manual: true }),
      () => timerHeartbeat({ topicId: "t1" }),
    ]) {
      await expect(call()).rejects.toThrow("REDIRECT:/login");
    }
    expect(store.updateTimer).not.toHaveBeenCalled();
  });

  it("act on the session user's progress, never a client-sent user id", async () => {
    await pauseTimer({ topicId: "t1", manual: true, userId: "someone-else" } as { topicId: string; manual: boolean });
    expect(store.updateTimer).toHaveBeenCalledWith("u1", "t1", expect.any(Function), expect.any(Date));
  });

  it("reject invalid input without touching the database", async () => {
    const invalid = [
      () => startLearning({ topicId: "" }),
      () => pauseTimer({ topicId: "t1" } as { topicId: string; manual: boolean }),
      () => pauseTimer({ topicId: "t1", manual: false, idleSeconds: -1 }),
      () => pauseTimer({ topicId: "t1", manual: false, idleSeconds: 1.5 }),
      () => resumeTimer({ topicId: "x".repeat(65), manual: true }),
      () => timerHeartbeat({} as { topicId: string }),
    ];
    for (const call of invalid) await expect(call()).resolves.toEqual({ ok: false, error: "Invalid timer request." });
    expect(db.topic.findUnique).not.toHaveBeenCalled();
    expect(store.updateTimer).not.toHaveBeenCalled();
  });

  it("return a snapshot of the new state with the server time", async () => {
    const result = await pauseTimer({ topicId: "t1", manual: true });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.timer).toMatchObject({ status: "IN_PROGRESS", runningSince: null, pausedManually: true });
    expect(Math.abs(result.timer.serverNow - Date.now())).toBeLessThan(5000);
  });

  it("report a conflict instead of throwing", async () => {
    store.updateTimer.mockRejectedValue(new TimerConflictError());
    await expect(timerHeartbeat({ topicId: "t1" })).resolves.toMatchObject({ ok: false });
  });

  it("rethrow other errors", async () => {
    store.updateTimer.mockRejectedValue(new Error("connection lost"));
    await expect(timerHeartbeat({ topicId: "t1" })).rejects.toThrow("connection lost");
  });
});

describe("startLearning", () => {
  it("checks the topic exists, then starts it", async () => {
    await expect(startLearning({ topicId: "t1" })).resolves.toMatchObject({ ok: true });
    expect(appliedTo(INITIAL_TIMER_STATE, t0)).toMatchObject({ status: "IN_PROGRESS", timerRunningSince: t0 });
  });

  it("reports an unknown topic", async () => {
    db.topic.findUnique.mockResolvedValue(null);
    await expect(startLearning({ topicId: "gone" })).resolves.toMatchObject({ ok: false });
    expect(store.updateTimer).not.toHaveBeenCalled();
  });
});

describe("pauseTimer", () => {
  it("discounts the idle stretch of an idle pause", async () => {
    await pauseTimer({ topicId: "t1", manual: false, idleSeconds: 300 });
    expect(appliedTo(running, at(900)).activeSeconds).toBe(600);
  });

  it("ignores idle seconds below the idle timeout", async () => {
    await pauseTimer({ topicId: "t1", manual: false, idleSeconds: 120 });
    expect(appliedTo(running, at(650)).activeSeconds).toBe(650);
  });

  it("passes the manual flag through", async () => {
    await pauseTimer({ topicId: "t1", manual: false });
    expect(appliedTo(running, at(650)).timerPausedManually).toBe(false);
    await pauseTimer({ topicId: "t1", manual: true });
    expect(appliedTo(running, at(650)).timerPausedManually).toBe(true);
  });
});

describe("resumeTimer and timerHeartbeat", () => {
  const manuallyPaused: TimerState = { ...running, timerRunningSince: null, timerLastSeenAt: null, timerPausedManually: true };

  it("an automatic resume respects a manual pause", async () => {
    await resumeTimer({ topicId: "t1", manual: false });
    expect(appliedTo(manuallyPaused, at(700))).toEqual(manuallyPaused);
    await resumeTimer({ topicId: "t1", manual: true });
    expect(appliedTo(manuallyPaused, at(700)).timerRunningSince).toEqual(at(700));
  });

  it("a heartbeat restarts a stale run without counting the gap", async () => {
    await timerHeartbeat({ topicId: "t1" });
    const next = appliedTo(running, at(5000));
    expect(next.activeSeconds).toBe(600 + TIMER_STALE_AFTER_SECONDS);
    expect(next.timerRunningSince).toEqual(at(5000));
  });
});
