/**
 * Per-user topic progress rules (pure; time-based helpers take `now`).
 *
 * A topic has three steps: ① read every lesson section, ② pass the quiz,
 * ③ write all three notes. M6 turns "all three done" into the LEARNT status;
 * M4 adds the rest of the timer maths here.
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

/**
 * Learning time so far: the stored `activeSeconds` plus the current run if
 * the timer is running. A `timerRunningSince` in the future counts as 0.
 */
export function elapsedSeconds(
  progress: { activeSeconds: number; timerRunningSince: Date | null } | null | undefined,
  now: Date,
): number {
  if (!progress) return 0;
  const running = progress.timerRunningSince
    ? Math.max(0, Math.floor((now.getTime() - progress.timerRunningSince.getTime()) / 1000))
    : 0;
  return progress.activeSeconds + running;
}
