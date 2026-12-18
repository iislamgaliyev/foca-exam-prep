"use client";

import { createContext, useCallback, useContext, useMemo, useState } from "react";

import { useNotesDraft, type NotesDraft } from "@/components/notes/use-notes-draft";
import { notesComplete, type LearntUpdate, type NoteFields } from "@/lib/progress";

/** What an action reports back to the Learn view. */
export interface ProgressReport {
  quizPassed?: boolean;
  learnt?: LearntUpdate | null;
}

interface LearnProgressValue {
  quizPassed: boolean;
  /** All three notes are saved non-empty (what the server knows, not unsaved typing). */
  notesComplete: boolean;
  notes: NotesDraft;
  /** Set when an action in this page visit made the topic Learnt. */
  learnt: LearntUpdate | null;
  report: (report: ProgressReport) => void;
  dismissLearnt: () => void;
}

const LearnProgressContext = createContext<LearnProgressValue | null>(null);

export function useLearnProgress(): LearnProgressValue {
  const value = useContext(LearnProgressContext);
  if (!value) throw new Error("useLearnProgress must be used inside <LearnProgressProvider>");
  return value;
}

/** For components that also work outside the Learn view (they then report to nobody). */
export function useOptionalLearnProgress(): LearnProgressValue | null {
  return useContext(LearnProgressContext);
}

/**
 * Live state of the Learn view's steps 2 and 3 (step 1 is in
 * `ReadProgressProvider`) and of the Learnt status. It sits above the tabs,
 * so the notes draft and its autosave survive switching tabs. Actions that
 * can complete a step report their result here; the top bar's checklist,
 * timer and status follow.
 */
export function LearnProgressProvider({
  topicId,
  quizPassed: serverQuizPassed,
  notes: initialNotes,
  children,
}: {
  topicId: string;
  quizPassed: boolean;
  notes: NoteFields;
  children: React.ReactNode;
}) {
  const [passedHere, setPassedHere] = useState(false);
  const [learnt, setLearnt] = useState<LearntUpdate | null>(null);

  const report = useCallback((r: ProgressReport) => {
    if (r.quizPassed) setPassedHere(true);
    if (r.learnt) setLearnt(r.learnt);
  }, []);

  const notes = useNotesDraft(topicId, initialNotes, report);

  const value = useMemo<LearnProgressValue>(
    () => ({
      // A pass is never undone, so the server's value and this visit's combine.
      quizPassed: serverQuizPassed || passedHere,
      notesComplete: notesComplete(notes.saved),
      notes,
      learnt,
      report,
      dismissLearnt: () => setLearnt(null),
    }),
    [serverQuizPassed, passedHere, notes, learnt, report],
  );

  return <LearnProgressContext.Provider value={value}>{children}</LearnProgressContext.Provider>;
}
