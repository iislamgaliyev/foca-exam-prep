/**
 * Per-user topic progress rules (pure; time-based helpers take `now`).
 *
 * A topic has three steps: ① read every lesson section, ② pass the quiz,
 * ③ write all three notes. When all three are done the topic becomes LEARNT
 * (`completeTopic`, M6) and its timer stops for good. The study timer's state
 * transitions (M4) are at the end of this file.
 */

export type StepKey = "read" | "quiz" | "notes";

export interface TopicSteps {
  read: boolean;
  quiz: boolean;
  notes: boolean;
}

export interface ReadProgress {
  read: number;
  total: number;
  /** True when every section has been read (and there is at least one). */
  complete: boolean;
}

export const STEP_LABELS: Record<StepKey, string> = {
  read: "Read the lesson",
  quiz: "Pass the quiz",
  notes: "Write notes",
};

export const STEP_ORDER: StepKey[] = ["read", "quiz", "notes"];

/** How many of `sectionIds` are in `readIds` (reads of other topics' sections are ignored). */
export function readProgress(sectionIds: readonly string[], readIds: Iterable<string>): ReadProgress {
  const readSet = readIds instanceof Set ? (readIds as Set<string>) : new Set(readIds);
  const read = sectionIds.reduce((n, id) => n + (readSet.has(id) ? 1 : 0), 0);
  return { read, total: sectionIds.length, complete: sectionIds.length > 0 && read === sectionIds.length };
}

export interface NoteFields {
  learned: string;
  future: string;
  mistakes: string;
}

/** All three note fields contain something other than whitespace. */
export function notesComplete(note: NoteFields | null | undefined): boolean {
  if (!note) return false;
  return [note.learned, note.future, note.mistakes].every((field) => field.trim().length > 0);
}

export function topicSteps(input: { read: ReadProgress; quizPassed: boolean; notesComplete: boolean }): TopicSteps {
  return { read: input.read.complete, quiz: input.quizPassed, notes: input.notesComplete };
}

export function completedStepCount(steps: TopicSteps): number {
  return STEP_ORDER.filter((key) => steps[key]).length;
}

/** The "Learnt" rule: every section read, the quiz passed and all three notes written. */
export function allStepsDone(steps: TopicSteps): boolean {
  return STEP_ORDER.every((key) => steps[key]);
}

const STATUS_RANK: Record<TopicStatus, number> = {
  NOT_STARTED: 0,
  IN_PROGRESS: 1,
  LEARNT: 2,
  MASTERED: 3,
};

/** Learnt and mastered topics are finished: their timer has stopped for good. */
export function isFinishedStatus(status: TopicStatus): boolean {
  return STATUS_RANK[status] >= STATUS_RANK.LEARNT;
}

/** Status only moves forward; a snapshot with an earlier status than `current` is out of date. */
export function isStatusBehind(candidate: TopicStatus, current: TopicStatus): boolean {
  return STATUS_RANK[candidate] < STATUS_RANK[current];
}

// ---------------------------------------------------------------------------
// Study timer (M4)
//
// The server stores `activeSeconds` (time already banked) and, while the
// timer runs, `timerRunningSince` (start of the current run) and
// `timerLastSeenAt` (last heartbeat from an open Learn view). A run counts
// only up to `timerLastSeenAt + TIMER_STALE_AFTER_SECONDS`, so a tab closed
// without pausing, a crash or a sleeping laptop adds at most that grace
// period. Every transition below is pure and takes `now`.
// ---------------------------------------------------------------------------

/** The timer pauses itself after this long without keyboard, mouse, touch or scroll activity. */
export const IDLE_TIMEOUT_SECONDS = 5 * 60;
/** How often an open Learn view tells the server it is still there while the timer runs. */
export const HEARTBEAT_SECONDS = 60;
/** A run without a heartbeat for this long stops counting (≥ 2 missed heartbeats). */
export const TIMER_STALE_AFTER_SECONDS = 150;

export type TopicStatus = "NOT_STARTED" | "IN_PROGRESS" | "LEARNT" | "MASTERED";

export interface TimerState {
  status: TopicStatus;
  startedAt: Date | null;
  activeSeconds: number;
  timerRunningSince: Date | null;
  timerLastSeenAt: Date | null;
  timerPausedManually: boolean;
}

/** The state of a topic the user has never touched. */
export const INITIAL_TIMER_STATE: TimerState = {
  status: "NOT_STARTED",
  startedAt: null,
  activeSeconds: 0,
  timerRunningSince: null,
  timerLastSeenAt: null,
  timerPausedManually: false,
};

type RunFields = { activeSeconds: number; timerRunningSince: Date | null; timerLastSeenAt?: Date | null };

const wholeSeconds = (ms: number) => Math.max(0, Math.floor(ms / 1000));

/** Where the current run stops counting: now, or the heartbeat cutoff if that is earlier. */
function runCutoff(progress: RunFields, now: Date): number {
  const since = progress.timerRunningSince!.getTime();
  const lastSeen = Math.max(since, progress.timerLastSeenAt?.getTime() ?? since);
  return Math.min(now.getTime(), lastSeen + TIMER_STALE_AFTER_SECONDS * 1000);
}

/** True while the timer runs and the Learn view has checked in recently. */
export function isTimerLive(progress: RunFields, now: Date): boolean {
  return progress.timerRunningSince !== null && runCutoff(progress, now) >= now.getTime();
}

/**
 * Learning time so far: the stored `activeSeconds` plus the current run if
 * the timer is running (capped at the heartbeat cutoff). A
 * `timerRunningSince` in the future counts as 0. Without a
 * `timerLastSeenAt` the run start itself is the last sign of life.
 */
export function elapsedSeconds(progress: RunFields | null | undefined, now: Date): number {
  if (!progress) return 0;
  if (!progress.timerRunningSince) return progress.activeSeconds;
  return progress.activeSeconds + wholeSeconds(runCutoff(progress, now) - progress.timerRunningSince.getTime());
}

/** Banks the current run (if any) into `activeSeconds`, leaving the timer stopped. */
function bankRun(state: TimerState, now: Date, idleSeconds = 0): TimerState {
  if (!state.timerRunningSince) return { ...state, timerLastSeenAt: null };
  const since = state.timerRunningSince.getTime();
  // Idle time at the end of the run (no activity before an idle pause) isn't counted.
  const end = Math.min(runCutoff(state, now), now.getTime() - Math.max(0, idleSeconds) * 1000);
  return {
    ...state,
    activeSeconds: state.activeSeconds + wholeSeconds(end - since),
    timerRunningSince: null,
    timerLastSeenAt: null,
  };
}

/**
 * "Start learning": a NOT_STARTED topic becomes IN_PROGRESS and its timer
 * starts. On a topic already in progress this is the same as a manual resume.
 * Learnt and mastered topics are unchanged (their timer stopped for good).
 */
export function startLearning(state: TimerState, now: Date): TimerState {
  if (state.status === "NOT_STARTED") {
    return {
      ...state,
      status: "IN_PROGRESS",
      startedAt: state.startedAt ?? now,
      timerRunningSince: now,
      timerLastSeenAt: now,
      timerPausedManually: false,
    };
  }
  return resumeTimer(state, now, { manual: true });
}

/**
 * Starts (or keeps) the timer of an IN_PROGRESS topic. An automatic resume
 * does nothing after a manual pause; a manual one clears it. A run that went
 * stale (no heartbeat) is banked up to its cutoff and a fresh run starts now,
 * so the gap isn't counted.
 */
export function resumeTimer(state: TimerState, now: Date, { manual }: { manual: boolean }): TimerState {
  if (state.status !== "IN_PROGRESS") return state;
  if (!manual && state.timerPausedManually) return state;
  if (state.timerRunningSince && isTimerLive(state, now)) {
    return { ...state, timerLastSeenAt: now, timerPausedManually: false };
  }
  const banked = bankRun(state, now);
  return { ...banked, timerRunningSince: now, timerLastSeenAt: now, timerPausedManually: false };
}

/**
 * Stops the timer and banks the current run. `idleSeconds` (from an idle
 * auto-pause) is the time since the last activity and isn't counted. A
 * manual pause is remembered so the Learn view won't resume by itself.
 */
export function pauseTimer(
  state: TimerState,
  now: Date,
  { manual, idleSeconds = 0 }: { manual: boolean; idleSeconds?: number },
): TimerState {
  if (state.status !== "IN_PROGRESS") return state;
  const banked = bankRun(state, now, idleSeconds);
  return { ...banked, timerPausedManually: manual ? true : state.timerPausedManually };
}

/**
 * A heartbeat from an open Learn view: keeps a live run alive. After the run
 * went stale (e.g. the laptop slept) the old run is banked up to its cutoff
 * and a new one starts now. A paused timer stays paused.
 */
export function heartbeatTimer(state: TimerState, now: Date): TimerState {
  if (state.status !== "IN_PROGRESS" || !state.timerRunningSince) return state;
  return resumeTimer(state, now, { manual: false });
}

/**
 * The topic became Learnt: the current run (if any) is banked and the timer
 * stops for good (no other transition touches a LEARNT topic). A topic that
 * was never started gets `startedAt = now` and no study time. Learnt and
 * mastered topics are unchanged. The caller checks `allStepsDone` first.
 */
export function completeTopic(state: TimerState, now: Date): TimerState {
  if (isFinishedStatus(state.status)) return state;
  return {
    ...bankRun(state, now),
    status: "LEARNT",
    startedAt: state.startedAt ?? now,
    timerPausedManually: false,
  };
}

/** What the Learn view gets about the timer (dates as epoch ms so it crosses to the client). */
export interface TimerSnapshot {
  status: TopicStatus;
  activeSeconds: number;
  runningSince: number | null;
  lastSeenAt: number | null;
  pausedManually: boolean;
  /** The server's clock when the snapshot was taken, to correct client clock skew. */
  serverNow: number;
}

export function toTimerSnapshot(state: TimerState, now: Date): TimerSnapshot {
  return {
    status: state.status,
    activeSeconds: state.activeSeconds,
    runningSince: state.timerRunningSince?.getTime() ?? null,
    lastSeenAt: state.timerLastSeenAt?.getTime() ?? null,
    pausedManually: state.timerPausedManually,
    serverNow: now.getTime(),
  };
}

/** Sent to the Learn view when an action made the topic Learnt. */
export interface LearntUpdate {
  /** The stopped timer, status LEARNT. */
  timer: TimerSnapshot;
  /** ISO timestamp of the first review. */
  reviewDueAt: string;
}

export function fromTimerSnapshot(snapshot: TimerSnapshot): TimerState {
  return {
    status: snapshot.status,
    startedAt: null,
    activeSeconds: snapshot.activeSeconds,
    timerRunningSince: snapshot.runningSince === null ? null : new Date(snapshot.runningSince),
    timerLastSeenAt: snapshot.lastSeenAt === null ? null : new Date(snapshot.lastSeenAt),
    timerPausedManually: snapshot.pausedManually,
  };
}

/** A run of the timer that a transition banked: when it started and the seconds it added. */
export interface BankedInterval {
  startedAt: Date;
  seconds: number;
}

/**
 * The run banked by a transition from `prev` to `next`, or null if none was.
 * Every transition that adds to `activeSeconds` does so by banking the run
 * that started at `prev.timerRunningSince`, so the difference is that run's
 * counted length. The timer store records it as a StudyInterval (M8).
 */
export function bankedInterval(prev: TimerState, next: TimerState): BankedInterval | null {
  const seconds = next.activeSeconds - prev.activeSeconds;
  if (seconds <= 0 || !prev.timerRunningSince) return null;
  return { startedAt: prev.timerRunningSince, seconds };
}
