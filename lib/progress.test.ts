import { describe, expect, it } from "vitest";

import {
  HEARTBEAT_SECONDS,
  IDLE_TIMEOUT_SECONDS,
  INITIAL_TIMER_STATE,
  TIMER_STALE_AFTER_SECONDS,
  allStepsDone,
  bankedInterval,
  completeTopic,
  completedStepCount,
  elapsedSeconds,
  fromTimerSnapshot,
  heartbeatTimer,
  isFinishedStatus,
  isStatusBehind,
  isTimerLive,
  notesComplete,
  pauseTimer,
  readProgress,
  resumeTimer,
  startLearning,
  toTimerSnapshot,
  topicSteps,
  type TimerState,
} from "./progress";

describe("readProgress", () => {
  it("counts only this topic's sections", () => {
    expect(readProgress(["a", "b", "c"], ["a", "c", "other"])).toEqual({ read: 2, total: 3, complete: false });
  });

  it("is complete when every section is read", () => {
    expect(readProgress(["a", "b"], new Set(["b", "a"]))).toEqual({ read: 2, total: 2, complete: true });
  });

  it("is never complete for a topic without sections", () => {
    expect(readProgress([], ["a"])).toEqual({ read: 0, total: 0, complete: false });
  });
});

describe("notesComplete", () => {
  it("needs all three fields to have non-whitespace text", () => {
    expect(notesComplete({ learned: "x", future: "y", mistakes: "z" })).toBe(true);
    expect(notesComplete({ learned: "x", future: "y", mistakes: "  \n" })).toBe(false);
    expect(notesComplete({ learned: "", future: "y", mistakes: "z" })).toBe(false);
    expect(notesComplete(null)).toBe(false);
    expect(notesComplete(undefined)).toBe(false);
  });
});

describe("topicSteps", () => {
  it("maps the three inputs to steps", () => {
    const steps = topicSteps({ read: { read: 3, total: 3, complete: true }, quizPassed: false, notesComplete: true });
    expect(steps).toEqual({ read: true, quiz: false, notes: true });
    expect(completedStepCount(steps)).toBe(2);
  });
});

describe("elapsedSeconds", () => {
  const now = new Date("2026-12-18T12:00:00Z");

  it("is 0 without progress", () => {
    expect(elapsedSeconds(null, now)).toBe(0);
  });

  it("returns stored seconds when the timer is paused", () => {
    expect(elapsedSeconds({ activeSeconds: 125, timerRunningSince: null }, now)).toBe(125);
  });

  it("adds the current run while the timer is running", () => {
    const since = new Date("2026-12-18T11:58:30Z");
    expect(elapsedSeconds({ activeSeconds: 100, timerRunningSince: since }, now)).toBe(190);
  });

  it("ignores a start time in the future", () => {
    const since = new Date("2026-12-18T12:05:00Z");
    expect(elapsedSeconds({ activeSeconds: 10, timerRunningSince: since }, now)).toBe(10);
  });

  it("stops counting a run at the heartbeat cutoff", () => {
    const since = new Date("2026-12-18T11:00:00Z");
    const lastSeen = new Date("2026-12-18T11:10:00Z");
    expect(elapsedSeconds({ activeSeconds: 0, timerRunningSince: since, timerLastSeenAt: lastSeen }, now)).toBe(
      600 + TIMER_STALE_AFTER_SECONDS,
    );
  });

  it("counts a fresh heartbeat's run up to now", () => {
    const since = new Date("2026-12-18T11:50:00Z");
    const lastSeen = new Date("2026-12-18T11:59:30Z");
    expect(elapsedSeconds({ activeSeconds: 5, timerRunningSince: since, timerLastSeenAt: lastSeen }, now)).toBe(605);
  });
});

describe("study timer", () => {
  const t0 = new Date("2026-12-18T10:00:00Z");
  const at = (seconds: number) => new Date(t0.getTime() + seconds * 1000);

  /** Started at t0, with heartbeats every minute up to `seconds` (so the run is live then). */
  const runningAt = (seconds: number, base: Partial<TimerState> = {}): TimerState => ({
    ...startLearning({ ...INITIAL_TIMER_STATE, ...base }, t0),
    timerLastSeenAt: at(Math.floor(seconds / HEARTBEAT_SECONDS) * HEARTBEAT_SECONDS),
  });

  it("uses a 5-minute idle timeout and a stale cutoff after two missed heartbeats", () => {
    expect(IDLE_TIMEOUT_SECONDS).toBe(300);
    expect(TIMER_STALE_AFTER_SECONDS).toBeGreaterThan(2 * HEARTBEAT_SECONDS);
  });

  describe("startLearning", () => {
    it("moves a new topic to IN_PROGRESS and starts the timer", () => {
      const state = startLearning(INITIAL_TIMER_STATE, t0);
      expect(state).toEqual({
        status: "IN_PROGRESS",
        startedAt: t0,
        activeSeconds: 0,
        timerRunningSince: t0,
        timerLastSeenAt: t0,
        timerPausedManually: false,
      });
      expect(elapsedSeconds(state, at(42))).toBe(42);
    });

    it("on a topic in progress acts as a manual resume and keeps startedAt", () => {
      const paused = pauseTimer(runningAt(100), at(100), { manual: true });
      const again = startLearning(paused, at(500));
      expect(again.startedAt).toEqual(t0);
      expect(again.timerRunningSince).toEqual(at(500));
      expect(again.timerPausedManually).toBe(false);
      expect(again.activeSeconds).toBe(100);
    });

    it("leaves learnt and mastered topics alone", () => {
      for (const status of ["LEARNT", "MASTERED"] as const) {
        const state: TimerState = { ...INITIAL_TIMER_STATE, status, activeSeconds: 3600 };
        expect(startLearning(state, t0)).toBe(state);
        expect(resumeTimer(state, t0, { manual: true })).toBe(state);
        expect(pauseTimer(state, t0, { manual: true })).toBe(state);
        expect(heartbeatTimer(state, t0)).toBe(state);
      }
    });
  });

  describe("pause and resume", () => {
    it("banks the run on pause and adds nothing while paused", () => {
      const paused = pauseTimer(runningAt(90), at(90), { manual: true });
      expect(paused).toMatchObject({ activeSeconds: 90, timerRunningSince: null, timerLastSeenAt: null });
      expect(elapsedSeconds(paused, at(10_000))).toBe(90);
    });

    it("accumulates over several pause/resume cycles", () => {
      let state = runningAt(60);
      state = pauseTimer(state, at(60), { manual: true }); // +60
      state = resumeTimer(state, at(600), { manual: true });
      state = { ...state, timerLastSeenAt: at(660) };
      state = pauseTimer(state, at(700), { manual: false }); // +100
      state = resumeTimer(state, at(1000), { manual: false });
      expect(elapsedSeconds(state, at(1030))).toBe(190);
    });

    it("remembers a manual pause: automatic resumes are ignored, a manual one clears it", () => {
      const paused = pauseTimer(runningAt(30), at(30), { manual: true });
      expect(paused.timerPausedManually).toBe(true);
      expect(resumeTimer(paused, at(60), { manual: false })).toBe(paused);
      const resumed = resumeTimer(paused, at(60), { manual: true });
      expect(resumed).toMatchObject({ timerRunningSince: at(60), timerLastSeenAt: at(60), timerPausedManually: false });
    });

    it("an automatic pause doesn't count as manual", () => {
      const paused = pauseTimer(runningAt(30), at(30), { manual: false });
      expect(paused.timerPausedManually).toBe(false);
      expect(resumeTimer(paused, at(40), { manual: false }).timerRunningSince).toEqual(at(40));
    });

    it("pausing twice doesn't count time twice", () => {
      const once = pauseTimer(runningAt(50), at(50), { manual: false });
      expect(pauseTimer(once, at(80), { manual: false })).toEqual(once);
    });

    it("resuming a live run only refreshes the heartbeat", () => {
      const state = runningAt(30);
      const again = resumeTimer(state, at(40), { manual: false });
      expect(again.timerRunningSince).toEqual(t0);
      expect(again.timerLastSeenAt).toEqual(at(40));
    });

    it("doesn't resume a topic that hasn't been started", () => {
      expect(resumeTimer(INITIAL_TIMER_STATE, t0, { manual: true })).toBe(INITIAL_TIMER_STATE);
      expect(pauseTimer(INITIAL_TIMER_STATE, t0, { manual: true })).toBe(INITIAL_TIMER_STATE);
    });
  });

  describe("idle", () => {
    it("doesn't count the idle stretch before an idle auto-pause", () => {
      // Active for 10 minutes, then idle for 5: the pause fires at 15 min with idleSeconds = 300.
      const paused = pauseTimer(runningAt(900), at(900), { manual: false, idleSeconds: IDLE_TIMEOUT_SECONDS });
      expect(paused.activeSeconds).toBe(600);
      expect(paused.timerPausedManually).toBe(false);
    });

    it("never goes below the time banked before the run", () => {
      const state = runningAt(60, {});
      const paused = pauseTimer({ ...state, activeSeconds: 120 }, at(60), { manual: false, idleSeconds: 9999 });
      expect(paused.activeSeconds).toBe(120);
    });

    it("negative idle seconds are ignored", () => {
      expect(pauseTimer(runningAt(60), at(60), { manual: false, idleSeconds: -50 }).activeSeconds).toBe(60);
    });
  });

  describe("heartbeats and stale runs", () => {
    it("a heartbeat keeps a live run going", () => {
      const state = heartbeatTimer(runningAt(120), at(150));
      expect(state.timerRunningSince).toEqual(t0);
      expect(state.timerLastSeenAt).toEqual(at(150));
      expect(isTimerLive(state, at(150 + TIMER_STALE_AFTER_SECONDS))).toBe(true);
      expect(isTimerLive(state, at(151 + TIMER_STALE_AFTER_SECONDS))).toBe(false);
    });

    it("a heartbeat leaves a paused timer paused", () => {
      const paused = pauseTimer(runningAt(60), at(60), { manual: false });
      expect(heartbeatTimer(paused, at(120))).toBe(paused);
    });

    it("a tab closed without pausing adds at most the grace period", () => {
      // Last heartbeat at 10 min, then nothing for a day.
      const state = { ...runningAt(600), timerLastSeenAt: at(600) };
      const nextDay = at(600 + 24 * 3600);
      expect(elapsedSeconds(state, nextDay)).toBe(600 + TIMER_STALE_AFTER_SECONDS);
      // Reopening the topic banks the stale run up to its cutoff and starts a fresh one.
      const resumed = resumeTimer(state, nextDay, { manual: false });
      expect(resumed).toMatchObject({
        activeSeconds: 600 + TIMER_STALE_AFTER_SECONDS,
        timerRunningSince: nextDay,
        timerLastSeenAt: nextDay,
      });
      expect(elapsedSeconds(resumed, at(600 + 24 * 3600 + 30))).toBe(600 + TIMER_STALE_AFTER_SECONDS + 30);
    });

    it("a heartbeat after a stale gap (laptop slept) restarts the run from now", () => {
      const state = { ...runningAt(300), timerLastSeenAt: at(300) };
      const woke = heartbeatTimer(state, at(4000));
      expect(woke.activeSeconds).toBe(300 + TIMER_STALE_AFTER_SECONDS);
      expect(woke.timerRunningSince).toEqual(at(4000));
    });

    it("pausing a stale run banks only up to the cutoff", () => {
      const state = { ...runningAt(300), timerLastSeenAt: at(300) };
      expect(pauseTimer(state, at(9000), { manual: false }).activeSeconds).toBe(300 + TIMER_STALE_AFTER_SECONDS);
    });

    it("survives a reload: the run keeps counting from the server's timestamps", () => {
      const state = runningAt(240);
      // The page reloads at 4:10 and sends a heartbeat on load.
      const reloaded = heartbeatTimer(state, at(250));
      expect(reloaded.timerRunningSince).toEqual(t0);
      expect(elapsedSeconds(reloaded, at(250))).toBe(250);
    });
  });

  describe("snapshots", () => {
    it("round-trips the timer fields through a client snapshot", () => {
      const state = runningAt(60);
      const snapshot = toTimerSnapshot(state, at(61));
      expect(snapshot).toEqual({
        status: "IN_PROGRESS",
        activeSeconds: 0,
        runningSince: t0.getTime(),
        lastSeenAt: at(60).getTime(),
        pausedManually: false,
        serverNow: at(61).getTime(),
      });
      expect(fromTimerSnapshot(snapshot)).toEqual({ ...state, startedAt: null });
      expect(toTimerSnapshot(INITIAL_TIMER_STATE, t0)).toMatchObject({ runningSince: null, lastSeenAt: null });
    });
  });
});

describe("the Learnt rule", () => {
  const T = new Date("2026-12-18T12:00:00Z");
  const at = (seconds: number) => new Date(T.getTime() + seconds * 1000);

  it("needs all three steps", () => {
    expect(allStepsDone({ read: true, quiz: true, notes: true })).toBe(true);
    expect(allStepsDone({ read: false, quiz: true, notes: true })).toBe(false);
    expect(allStepsDone({ read: true, quiz: false, notes: true })).toBe(false);
    expect(allStepsDone({ read: true, quiz: true, notes: false })).toBe(false);
  });

  it("completeTopic banks the running timer and stops it for good", () => {
    const running: TimerState = {
      ...INITIAL_TIMER_STATE,
      status: "IN_PROGRESS",
      startedAt: T,
      activeSeconds: 600,
      timerRunningSince: T,
      timerLastSeenAt: at(60),
    };
    const learnt = completeTopic(running, at(90));
    expect(learnt).toEqual({
      ...running,
      status: "LEARNT",
      activeSeconds: 690,
      timerRunningSince: null,
      timerLastSeenAt: null,
    });
    // No transition restarts or changes it afterwards.
    expect(startLearning(learnt, at(200))).toBe(learnt);
    expect(resumeTimer(learnt, at(200), { manual: true })).toBe(learnt);
    expect(heartbeatTimer(learnt, at(200))).toBe(learnt);
    expect(pauseTimer(learnt, at(200), { manual: true })).toBe(learnt);
    expect(elapsedSeconds(learnt, at(10_000))).toBe(690);
  });

  it("completeTopic counts a stale run only up to its heartbeat cutoff", () => {
    const stale: TimerState = {
      ...INITIAL_TIMER_STATE,
      status: "IN_PROGRESS",
      startedAt: T,
      timerRunningSince: T,
      timerLastSeenAt: T,
    };
    expect(completeTopic(stale, at(3600)).activeSeconds).toBe(TIMER_STALE_AFTER_SECONDS);
  });

  it("completeTopic keeps a paused timer's time and clears a manual pause", () => {
    const paused: TimerState = {
      ...INITIAL_TIMER_STATE,
      status: "IN_PROGRESS",
      startedAt: T,
      activeSeconds: 1200,
      timerPausedManually: true,
    };
    expect(completeTopic(paused, at(50))).toEqual({ ...paused, status: "LEARNT", timerPausedManually: false });
  });

  it("completeTopic on a topic never started sets startedAt and no time", () => {
    expect(completeTopic(INITIAL_TIMER_STATE, T)).toEqual({ ...INITIAL_TIMER_STATE, status: "LEARNT", startedAt: T });
  });

  it("completeTopic leaves learnt and mastered topics unchanged", () => {
    const learnt: TimerState = { ...INITIAL_TIMER_STATE, status: "LEARNT", startedAt: T, activeSeconds: 5 };
    expect(completeTopic(learnt, at(10))).toBe(learnt);
    const mastered: TimerState = { ...learnt, status: "MASTERED" };
    expect(completeTopic(mastered, at(10))).toBe(mastered);
  });

  it("status only moves forward", () => {
    expect(isFinishedStatus("LEARNT")).toBe(true);
    expect(isFinishedStatus("MASTERED")).toBe(true);
    expect(isFinishedStatus("IN_PROGRESS")).toBe(false);
    expect(isStatusBehind("IN_PROGRESS", "LEARNT")).toBe(true);
    expect(isStatusBehind("LEARNT", "LEARNT")).toBe(false);
    expect(isStatusBehind("LEARNT", "IN_PROGRESS")).toBe(false);
    expect(isStatusBehind("LEARNT", "MASTERED")).toBe(true);
  });
});

describe("bankedInterval", () => {
  const t0 = new Date("2026-12-18T10:00:00Z");
  const running = {
    ...INITIAL_TIMER_STATE,
    status: "IN_PROGRESS" as const,
    startedAt: t0,
    activeSeconds: 300,
    timerRunningSince: t0,
    timerLastSeenAt: t0,
  };

  it("is the run that a pause banked: its start and the seconds it added", () => {
    const later = new Date("2026-12-18T10:02:00Z");
    expect(bankedInterval(running, pauseTimer(running, later, { manual: true }))).toEqual({ startedAt: t0, seconds: 120 });
  });

  it("covers a stale run banked by a resume and the run stopped by Learnt", () => {
    const muchLater = new Date("2026-12-18T12:00:00Z");
    // Only counted up to the heartbeat cutoff.
    expect(bankedInterval(running, resumeTimer(running, muchLater, { manual: false }))).toEqual({
      startedAt: t0,
      seconds: TIMER_STALE_AFTER_SECONDS,
    });
    const soon = new Date("2026-12-18T10:01:00Z");
    expect(bankedInterval(running, completeTopic(running, soon))).toEqual({ startedAt: t0, seconds: 60 });
  });

  it("is null when nothing was banked", () => {
    const soon = new Date("2026-12-18T10:01:00Z");
    expect(bankedInterval(running, heartbeatTimer(running, soon))).toBeNull();
    expect(bankedInterval(INITIAL_TIMER_STATE, startLearning(INITIAL_TIMER_STATE, soon))).toBeNull();
    // An immediate pause adds 0 seconds.
    expect(bankedInterval(running, pauseTimer(running, t0, { manual: true }))).toBeNull();
  });
});
