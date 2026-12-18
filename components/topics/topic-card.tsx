import { BookOpen, CalendarClock, Clock } from "lucide-react";
import Link from "next/link";

import { formatDuration, formatShortDate } from "@/lib/format";
import type { TopicOverview } from "@/lib/topics";

import { StatusChip } from "./status-chip";
import { StepDots } from "./step-dots";

export function TopicCard({ topic }: { topic: TopicOverview }) {
  const readPercent = topic.read.total === 0 ? 0 : Math.round((topic.read.read / topic.read.total) * 100);
  return (
    <Link
      href={`/topics/${topic.slug}`}
      className="group flex h-full flex-col gap-4 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10 transition hover:-translate-y-0.5 hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent font-heading text-sm font-semibold text-primary">
          {topic.number}
        </span>
        <StatusChip status={topic.status} />
      </div>

      <div className="flex-1 space-y-1.5">
        <h3 className="text-lg leading-snug font-semibold group-hover:text-primary">{topic.title}</h3>
        <p className="line-clamp-2 text-sm text-muted-foreground">{topic.summary}</p>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <BookOpen aria-hidden className="size-3.5" />
              {topic.read.read}/{topic.read.total} sections read
            </span>
            <StepDots steps={topic.steps} />
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden>
            <div className="h-full rounded-full bg-success transition-all" style={{ width: `${readPercent}%` }} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5" title="Time spent learning">
            <Clock aria-hidden className="size-3.5" />
            <span className="sr-only">Time spent: </span>
            {formatDuration(topic.timeSpent)}
            <span className="text-muted-foreground/70">/ ~{topic.estimatedMinutes} min</span>
          </span>
          {topic.nextReviewAt ? (
            <span className="flex items-center gap-1.5 text-due-foreground">
              <CalendarClock aria-hidden className="size-3.5" />
              Review {formatShortDate(topic.nextReviewAt)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
