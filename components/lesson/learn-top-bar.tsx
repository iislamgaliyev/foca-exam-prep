"use client";

import { ArrowLeft, Check, X } from "lucide-react";
import Link from "next/link";

import { StatusChip } from "@/components/topics/status-chip";
import { STEP_LABELS, STEP_ORDER, type StepKey, type TimerSnapshot } from "@/lib/progress";
import { cn } from "@/lib/utils";

import { useReadProgress } from "./read-progress";
import { StudyTimerControls } from "./study-timer";
import { useStudyTimer } from "./use-study-timer";

/** Sticky bar of the Learn view: topic title, status, study timer and the live 3-step checklist. */
export function LearnTopBar({
  topicId,
  number,
  title,
  timer: initialTimer,
  quizPassed,
  notesComplete,
}: {
  topicId: string;
  number: number;
  title: string;
  timer: TimerSnapshot;
  quizPassed: boolean;
  notesComplete: boolean;
}) {
  const { progress, error: readError, dismissError: dismissReadError } = useReadProgress();
  const timer = useStudyTimer(topicId, initialTimer);
  const status = timer.snapshot.status;
  const done: Record<StepKey, boolean> = { read: progress.complete, quiz: quizPassed, notes: notesComplete };
  const detail: Record<StepKey, string | null> = {
    read: `${progress.read}/${progress.total}`,
    quiz: null,
    notes: null,
  };
  const percent = progress.total === 0 ? 0 : Math.round((progress.read / progress.total) * 100);

  return (
    <div className="sticky top-16 z-20 -mx-4 mb-6 border-b border-border/70 bg-background/90 px-4 pt-3 backdrop-blur supports-backdrop-filter:bg-background/75 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <div className="flex flex-col gap-3 pb-3 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/topics"
            aria-label="All topics"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
          >
            <ArrowLeft aria-hidden className="size-4" />
          </Link>
          <div className="min-w-0">
            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Topic {number}</p>
            <h1 className="truncate text-lg font-semibold sm:text-xl">{title}</h1>
          </div>
          <StatusChip status={status} className="hidden sm:inline-flex" />
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StudyTimerControls timer={timer} />
          <ol aria-label="Steps to learn this topic" className="flex flex-wrap items-center gap-2">
            {STEP_ORDER.map((key, index) => (
              <li
                key={key}
                data-step={key}
                data-done={done[key] ? "" : undefined}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1",
                  done[key] ? "bg-success-soft text-[#4f6b45] ring-success/40" : "bg-card text-muted-foreground ring-border",
                )}
              >
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full text-[0.65rem]",
                    done[key] ? "bg-success text-success-foreground" : "bg-muted",
                  )}
                >
                  {done[key] ? <Check aria-hidden className="size-2.5" strokeWidth={3} /> : index + 1}
                </span>
                {STEP_LABELS[key]}
                {detail[key] ? <span className="tabular-nums">· {detail[key]}</span> : null}
                <span className="sr-only">{done[key] ? " (done)" : " (not done yet)"}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {[
        { key: "timer", message: timer.error, dismiss: timer.dismissError },
        { key: "read", message: readError, dismiss: dismissReadError },
      ].map(({ key, message, dismiss }) =>
        message ? (
          <div
            key={key}
            role="alert"
            className="mb-3 flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
          >
            <span className="flex-1">{message}</span>
            <button type="button" onClick={dismiss} aria-label="Dismiss" className="rounded p-0.5 hover:bg-destructive/10">
              <X aria-hidden className="size-4" />
            </button>
          </div>
        ) : null,
      )}

      <div
        role="progressbar"
        aria-label="Lesson read"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        className="-mx-4 h-1 bg-muted sm:-mx-6 lg:-mx-10"
      >
        <div className="h-full bg-success transition-all" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}
