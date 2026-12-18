"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

import { markSectionRead } from "@/app/actions/progress";
import { readProgress, type ReadProgress } from "@/lib/progress";

import { useOptionalLearnProgress } from "./learn-progress";

type ReadProgressContextValue = {
  isRead: (sectionId: string) => boolean;
  /** `auto` marks come from scrolling; after a failed save only a manual retry is attempted. */
  markRead: (sectionId: string, source: "auto" | "manual") => void;
  progress: ReadProgress;
  error: string | null;
  dismissError: () => void;
};

const ReadProgressContext = createContext<ReadProgressContextValue | null>(null);

export function useReadProgress(): ReadProgressContextValue {
  const value = useContext(ReadProgressContext);
  if (!value) throw new Error("useReadProgress must be used inside <ReadProgressProvider>");
  return value;
}

const SAVE_FAILED = "Couldn't save your reading progress. Check your connection and use “Mark read” to try again.";

/**
 * Holds which lesson sections the user has read. Marks are shown at once
 * (optimistic) and saved with the `markSectionRead` server action; a failed
 * save is rolled back and reported. When a read makes the topic Learnt, that
 * is passed on to the `LearnProgressProvider` (if any).
 */
export function ReadProgressProvider({
  sectionIds,
  initialReadIds,
  children,
}: {
  sectionIds: string[];
  initialReadIds: string[];
  children: React.ReactNode;
}) {
  const [readIds, setReadIds] = useState(() => new Set(initialReadIds));
  const [error, setError] = useState<string | null>(null);
  const readRef = useRef(readIds);
  readRef.current = readIds;
  const pending = useRef(new Set<string>());
  const failed = useRef(new Set<string>());
  const learnProgress = useOptionalLearnProgress();
  const reportRef = useRef(learnProgress?.report);
  reportRef.current = learnProgress?.report;

  const markRead = useCallback((sectionId: string, source: "auto" | "manual") => {
    if (readRef.current.has(sectionId) || pending.current.has(sectionId)) return;
    if (source === "auto" && failed.current.has(sectionId)) return;
    pending.current.add(sectionId);
    setReadIds((prev) => new Set(prev).add(sectionId));

    const rollback = (message: string) => {
      failed.current.add(sectionId);
      setReadIds((prev) => {
        const next = new Set(prev);
        next.delete(sectionId);
        return next;
      });
      setError(message);
    };

    markSectionRead({ sectionId })
      .then((result) => {
        if (result.ok) {
          failed.current.delete(sectionId);
          setError(null);
          if (result.learnt) reportRef.current?.({ learnt: result.learnt });
        } else {
          rollback(result.error);
        }
      })
      .catch(() => rollback(SAVE_FAILED))
      .finally(() => pending.current.delete(sectionId));
  }, []);

  const value = useMemo<ReadProgressContextValue>(
    () => ({
      isRead: (id) => readIds.has(id),
      markRead,
      progress: readProgress(sectionIds, readIds),
      error,
      dismissError: () => setError(null),
    }),
    [readIds, markRead, sectionIds, error],
  );

  return <ReadProgressContext.Provider value={value}>{children}</ReadProgressContext.Provider>;
}
