"use client";

import { FlaskConical } from "lucide-react";
import { useState, useTransition } from "react";

import { setDevClock } from "@/app/actions/dev-clock";
import { Button } from "@/components/ui/button";
import { formatOffset } from "@/lib/dev-clock";
import { formatDateTime } from "@/lib/format";

const MS_PER_DAY = 86_400_000;
const STEPS = [1, 3, 5, 7];

/**
 * Dev-only header control for the "now" override: shows the shifted time and
 * moves it forward by whole days (or back to the real time), so the review
 * schedule can be walked through. Only rendered when the override is enabled.
 */
export function DevClockControl({ offsetMs, now }: { offsetMs: number; now: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const offsetDays = Math.round(offsetMs / MS_PER_DAY);
  const shifted = offsetMs !== 0;

  const set = (days: number) =>
    startTransition(async () => {
      setError(null);
      try {
        const res = await setDevClock({ days });
        if (!res.ok) setError(res.error);
        // A full reload, not router.refresh(): on pages that stream behind
        // <Suspense> (dashboard, reviews) a refresh after an action often
        // never commits in production builds (see the M8 notes in the plan).
        else window.location.reload();
      } catch {
        setError("Couldn't reach the server.");
      }
    });

  return (
    <details className="group relative">
      <summary
        className={
          "flex cursor-pointer list-none items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap ring-1 " +
          (shifted ? "bg-due-soft text-due-foreground ring-due/40" : "bg-card text-muted-foreground ring-foreground/10")
        }
      >
        <FlaskConical aria-hidden className="size-3.5" />
        <span>Dev clock: {formatOffset(offsetMs)}</span>
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-72 space-y-3 rounded-2xl bg-popover p-4 text-sm shadow-soft ring-1 ring-foreground/10">
        <p className="text-muted-foreground">
          App time: <span className="font-medium text-foreground">{formatDateTime(new Date(now))}</span>
        </p>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Move the clock forward">
          {STEPS.map((step) => (
            <Button key={step} size="sm" variant="outline" disabled={pending} onClick={() => set(offsetDays + step)}>
              +{step} {step === 1 ? "day" : "days"}
            </Button>
          ))}
          <Button size="sm" variant="ghost" disabled={pending || !shifted} onClick={() => set(0)}>
            Reset
          </Button>
        </div>
        {error ? (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">Development only. Shifts every date the app uses, in this browser.</p>
        )}
      </div>
    </details>
  );
}
