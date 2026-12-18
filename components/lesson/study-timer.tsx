"use client";

import { Pause, Play, Timer } from "lucide-react";

import { Button } from "@/components/ui/button";
import { formatClock, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

import type { StudyTimer } from "./use-study-timer";

const PAUSE_REASON = { hidden: "tab hidden", idle: "idle" } as const;

/** The Learn view's timer: "Start learning", then the running clock with Pause / Resume. */
export function StudyTimerControls({ timer }: { timer: StudyTimer }) {
  const { snapshot, seconds, running, autoPaused } = timer;

  if (snapshot.status === "NOT_STARTED") {
    return (
      <Button size="lg" onClick={timer.start} className="px-4">
        <Play aria-hidden data-icon="inline-start" />
        Start learning
      </Button>
    );
  }

  if (snapshot.status !== "IN_PROGRESS") {
    return (
      <p className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1 text-xs font-medium text-muted-foreground ring-1 ring-border">
        <Timer aria-hidden className="size-3.5" />
        Total learning time: <span className="tabular-nums text-foreground">{formatDuration(seconds)}</span>
      </p>
    );
  }

  const stateLabel = running ? "Running" : autoPaused ? `Paused · ${PAUSE_REASON[autoPaused]}` : "Paused";

  return (
    <div
      data-running={running ? "" : undefined}
      className="flex items-center gap-2 rounded-full bg-card py-1 pr-1 pl-3 ring-1 ring-border"
    >
      <span
        aria-hidden
        className={cn("size-2 rounded-full", running ? "animate-pulse bg-success" : "bg-amber-400")}
      />
      <span className="sr-only">Study timer, {stateLabel.toLowerCase()}:</span>
      <time role="timer" aria-label="Learning time" className="font-mono text-sm font-semibold tabular-nums">
        {formatClock(seconds)}
      </time>
      {!running ? <span className="text-xs text-muted-foreground">{stateLabel}</span> : null}
      {running ? (
        <Button size="sm" variant="ghost" onClick={timer.pause} className="rounded-full">
          <Pause aria-hidden data-icon="inline-start" />
          Pause
        </Button>
      ) : (
        <Button size="sm" variant="secondary" onClick={timer.resume} className="rounded-full">
          <Play aria-hidden data-icon="inline-start" />
          Resume
        </Button>
      )}
    </div>
  );
}
