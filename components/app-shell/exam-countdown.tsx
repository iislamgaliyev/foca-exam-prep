import { Hourglass } from "lucide-react";
import { cn } from "@/lib/utils";
import { countdownLabel, daysUntilExam, formatExamDate } from "@/lib/exam";

type ExamCountdownProps = {
  now: Date;
};

/** Header pill: "20 days to go · Exam 7 January 2027". Turns amber in the final week. */
export function ExamCountdown({ now }: ExamCountdownProps) {
  const days = daysUntilExam(now);
  const finalWeek = days >= 0 && days <= 7;

  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-2 rounded-full px-3.5 py-1.5 text-sm whitespace-nowrap ring-1",
        finalWeek
          ? "bg-due-soft text-due-foreground ring-due/30"
          : "bg-card text-foreground ring-foreground/10",
      )}
    >
      <Hourglass aria-hidden className={cn("size-4", finalWeek ? "text-due" : "text-primary")} />
      <span className="font-semibold">{countdownLabel(days)}</span>
      <span aria-hidden className="hidden text-muted-foreground sm:inline">
        ·
      </span>
      <span className="hidden text-muted-foreground sm:inline">Exam {formatExamDate()}</span>
    </div>
  );
}
