import { Check } from "lucide-react";

import { STEP_LABELS, STEP_ORDER, completedStepCount, type TopicSteps } from "@/lib/progress";
import { cn } from "@/lib/utils";

/** Three small dots for Read · Quiz · Notes; filled sage when the step is done. */
export function StepDots({ steps, className }: { steps: TopicSteps; className?: string }) {
  const done = completedStepCount(steps);
  const summary = STEP_ORDER.map((key) => `${STEP_LABELS[key]}: ${steps[key] ? "done" : "not yet"}`).join(", ");
  return (
    <span
      role="img"
      aria-label={`${done} of 3 steps done (${summary})`}
      title={summary}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      {STEP_ORDER.map((key) => (
        <span
          key={key}
          data-step={key}
          data-done={steps[key] ? "" : undefined}
          className={cn(
            "flex size-4 items-center justify-center rounded-full ring-1",
            steps[key] ? "bg-success text-success-foreground ring-success" : "bg-card ring-input",
          )}
        >
          {steps[key] ? <Check aria-hidden className="size-2.5" strokeWidth={3} /> : null}
        </span>
      ))}
    </span>
  );
}
