"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  pauseTimer as pauseAction,
  resumeTimer as resumeAction,
  startLearning as startAction,
  timerHeartbeat,
  type TimerActionResult,
} from "@/app/actions/timer";
import {
  HEARTBEAT_SECONDS,
  IDLE_TIMEOUT_SECONDS,
  elapsedSeconds,
  fromTimerSnapshot,
  heartbeatTimer,
  isStatusBehind,
  pauseTimer,
  resumeTimer,
  startLearning,
  toTimerSnapshot,
  type TimerSnapshot,
  type TimerState,
} from "@/lib/progress";

const ACTIVITY_EVENTS = ["pointerdown", "pointermove", "keydown", "wheel", "scroll", "touchstart"] as const;
const SAVE_FAILED = "Couldn't reach the server to update the study timer. Check your connection.";

export type AutoPauseReason = "hidden" | "idle" | null;

export interface StudyTimer {
  snapshot: TimerSnapshot;
  /** Learning time so far, in seconds (ticks every second while running). */
  seconds: number;
  running: boolean;
  /** Why the timer paused itself, while it is paused that way. */
  autoPaused: AutoPauseReason;
  error: string | null;
  dismissError: () => void;
  start: () => void;
  pause: () => void;
  resume: () => void;
  /** Takes a snapshot from another action (e.g. the topic just became Learnt). */
  adopt: (snapshot: TimerSnapshot) => void;
}

type Transition = (state: TimerState, now: Date) => TimerState;
type Send = () => Promise<TimerActionResult>;

const onSnapshot = (transition: Transition) => (snap: TimerSnapshot, now: Date) =>
  toTimerSnapshot(transition(fromTimerSnapshot(snap), now), now);

const keep: Transition = (state) => state;

/**
 * Client side of the study timer. The server is the source of truth: this
 * hook applies the same pure transitions as the server optimistically, sends
 * the server action (one at a time, in order) and adopts the server's answer.
 *
 * While the topic is IN_PROGRESS and not paused by hand it also resumes the
 * timer when the page opens, becomes visible again or sees activity after an
 * automatic pause; pauses it when the tab is hidden, after
 * IDLE_TIMEOUT_SECONDS without activity, or when the page is left; and sends
 * a heartbeat every HEARTBEAT_SECONDS while it runs.
 */
export function useStudyTimer(topicId: string, initial: TimerSnapshot): StudyTimer {
  const [snapshot, setSnapshot] = useState(initial);
  const [autoPaused, setAutoPaused] = useState<AutoPauseReason>(null);
  const [error, setError] = useState<string | null>(null);
  const [, setTick] = useState(0);

  // Client clock minus server clock, so elapsed time follows the server's clock.
  const skew = useRef(Date.now() - initial.serverNow);
  const snapshotRef = useRef(snapshot);
  const lastActivity = useRef(Date.now());
  const lastHeartbeat = useRef(Date.now());
  const queue = useRef<Promise<void>>(Promise.resolve());

  const serverNow = useCallback(() => new Date(Date.now() - skew.current), []);

  /**
   * Takes a snapshot from the server. Status only moves forward, so a reply
   * that left before the topic became Learnt (e.g. a heartbeat) is ignored.
   */
  const adopt = useCallback((next: TimerSnapshot) => {
    if (isStatusBehind(next.status, snapshotRef.current.status)) return;
    skew.current = Date.now() - next.serverNow;
    snapshotRef.current = next;
    setSnapshot(next);
  }, []);

  /** Applies `transition` locally at once, then runs `send` once earlier calls have finished. */
  const perform = useCallback(
    (transition: Transition, send: Send) => {
      const next = onSnapshot(transition)(snapshotRef.current, serverNow());
      snapshotRef.current = next;
      setSnapshot(next);
      queue.current = queue.current
        .then(send)
        .then((result) => {
          if (result.ok) {
            adopt(result.timer);
            setError(null);
          } else {
            setError(result.error);
          }
        })
        .catch(() => setError(SAVE_FAILED));
    },
    [adopt, serverNow],
  );

  const canAutoResume = () => {
    const snap = snapshotRef.current;
    return (
      snap.status === "IN_PROGRESS" &&
      !snap.pausedManually &&
      snap.runningSince === null &&
      document.visibilityState === "visible"
    );
  };

  const autoResume = useCallback(() => {
    if (!canAutoResume()) return;
    setAutoPaused(null);
    lastHeartbeat.current = Date.now();
    perform(
      (state, now) => resumeTimer(state, now, { manual: false }),
      () => resumeAction({ topicId, manual: false }),
    );
  }, [perform, topicId]);

  const autoPause = useCallback(
    (reason: Exclude<AutoPauseReason, null>, idleSeconds?: number) => {
      if (snapshotRef.current.runningSince === null) return;
      setAutoPaused(reason);
      perform(
        (state, now) => pauseTimer(state, now, { manual: false, idleSeconds }),
        () => pauseAction({ topicId, manual: false, idleSeconds }),
      );
    },
    [perform, topicId],
  );

  // Page opened → resume, or refresh a run left running by a reload (a stale
  // one restarts from now). Opened in a background tab → pause. Page left → pause.
  useEffect(() => {
    if (snapshotRef.current.runningSince === null) {
      autoResume();
    } else if (document.visibilityState === "visible") {
      lastHeartbeat.current = Date.now();
      perform(heartbeatTimer, () => timerHeartbeat({ topicId }));
    } else {
      autoPause("hidden");
    }
    return () => {
      if (snapshotRef.current.runningSince === null) return;
      perform(
        (state, now) => pauseTimer(state, now, { manual: false }),
        () => pauseAction({ topicId, manual: false }),
      );
    };
  }, [autoPause, autoResume, perform, topicId]);

  // Tab hidden → pause; visible again → resume.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        autoPause("hidden");
      } else {
        lastActivity.current = Date.now();
        autoResume();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [autoPause, autoResume]);

  // Activity resets the idle clock and resumes after an automatic pause.
  useEffect(() => {
    const onActivity = () => {
      lastActivity.current = Date.now();
      autoResume();
    };
    for (const event of ACTIVITY_EVENTS) window.addEventListener(event, onActivity, { passive: true });
    return () => {
      for (const event of ACTIVITY_EVENTS) window.removeEventListener(event, onActivity);
    };
  }, [autoResume]);

  const running = snapshot.runningSince !== null;

  // While running: tick the display, pause after idling, send heartbeats.
  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      const idleMs = Date.now() - lastActivity.current;
      if (idleMs >= IDLE_TIMEOUT_SECONDS * 1000) {
        autoPause("idle", Math.floor(idleMs / 1000));
        return;
      }
      if (Date.now() - lastHeartbeat.current >= HEARTBEAT_SECONDS * 1000) {
        lastHeartbeat.current = Date.now();
        perform(keep, () => timerHeartbeat({ topicId }));
      }
      setTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [running, autoPause, perform, topicId]);

  const manual = useCallback(
    (transition: Transition, send: Send) => {
      setAutoPaused(null);
      lastActivity.current = Date.now();
      lastHeartbeat.current = Date.now();
      perform(transition, send);
    },
    [perform],
  );

  const start = useCallback(
    () => manual(startLearning, () => startAction({ topicId })),
    [manual, topicId],
  );
  const pause = useCallback(
    () =>
      manual(
        (state, now) => pauseTimer(state, now, { manual: true }),
        () => pauseAction({ topicId, manual: true }),
      ),
    [manual, topicId],
  );
  const resume = useCallback(
    () =>
      manual(
        (state, now) => resumeTimer(state, now, { manual: true }),
        () => resumeAction({ topicId, manual: true }),
      ),
    [manual, topicId],
  );

  return {
    snapshot,
    seconds: elapsedSeconds(fromTimerSnapshot(snapshot), serverNow()),
    running,
    autoPaused: running ? null : autoPaused,
    error,
    dismissError: () => setError(null),
    start,
    pause,
    resume,
    adopt,
  };
}
