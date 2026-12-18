import { AlarmClock, ArrowRight, CalendarClock, CalendarDays, Clock, Trophy } from "lucide-react";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { formatDuration, formatShortDate } from "@/lib/format";
import type { ReviewItem, ReviewQueue as Queue } from "@/lib/review-store";
import { REVIEW_STAGES, dueLabel, type ReviewBucket } from "@/lib/scheduler";
import { cn } from "@/lib/utils";

const SECTIONS: { bucket: ReviewBucket; title: string; empty: string }[] = [
  { bucket: "overdue", title: "Overdue", empty: "Nothing overdue." },
  { bucket: "today", title: "Due today", empty: "Nothing due today." },
  { bucket: "upcoming", title: "Upcoming", empty: "No reviews scheduled yet." },
];

/** The /reviews page body: totals, then overdue, due-today and upcoming reviews. */
export function ReviewQueue({ queue, now }: { queue: Queue; now: Date }) {
  const { groups } = queue;
  const dueCount = groups.overdue.length + groups.today.length;

  return (
    <div className="space-y-10">
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat icon={AlarmClock} label="Due now" value={String(dueCount)} highlight={dueCount > 0} />
        <Stat icon={CalendarDays} label="Upcoming" value={String(groups.upcoming.length)} />
        <Stat icon={Trophy} label="Mastered" value={String(queue.masteredCount)} />
        <Stat icon={Clock} label="Review time" value={formatDuration(queue.reviewSeconds)} />
      </dl>

      {SECTIONS.map(({ bucket, title, empty }) => {
        const items = groups[bucket];
        // Hide an empty "Overdue" section; the other two always show.
        if (bucket === "overdue" && items.length === 0) return null;
        return (
          <section key={bucket} aria-labelledby={`reviews-${bucket}`} className="space-y-3">
            <h2 id={`reviews-${bucket}`} className="flex items-baseline gap-2 text-xl font-semibold">
              {title}
              <span className="text-sm font-normal text-muted-foreground tabular-nums">({items.length})</span>
            </h2>
            {items.length === 0 ? (
              <p className="rounded-2xl bg-card px-5 py-4 text-sm text-muted-foreground ring-1 ring-foreground/10">{empty}</p>
            ) : (
              <ul className="grid gap-3 md:grid-cols-2">
                {items.map((item) => (
                  <li key={item.id}>
                    <ReviewCard item={item} bucket={bucket} now={now} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  highlight = false,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-2xl px-4 py-3 shadow-soft ring-1",
        highlight ? "bg-due-soft ring-due/40" : "bg-card ring-foreground/10",
      )}
    >
      <Icon aria-hidden className={cn("size-5 shrink-0", highlight ? "text-due" : "text-primary")} />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-heading text-xl font-semibold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}

function ReviewCard({ item, bucket, now }: { item: ReviewItem; bucket: ReviewBucket; now: Date }) {
  const due = bucket !== "upcoming";
  return (
    <article
      data-bucket={bucket}
      className={cn(
        "flex h-full flex-col gap-3 rounded-2xl p-5 shadow-soft ring-1",
        bucket === "overdue" ? "bg-due-soft/70 ring-due/50" : due ? "bg-card ring-due/40" : "bg-card ring-foreground/10",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-heading text-lg leading-snug font-semibold">
          <span className="text-muted-foreground">{item.topic.number}.</span> {item.topic.title}
        </h3>
        <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-primary">
          Review {item.stage} of {REVIEW_STAGES}
        </span>
      </div>
      <p className={cn("flex items-center gap-1.5 text-sm", due ? "font-medium text-due-foreground" : "text-muted-foreground")}>
        <CalendarClock aria-hidden className="size-4" />
        {dueLabel(item.dueAt, now)}
        <span className="font-normal text-muted-foreground">· {formatShortDate(item.dueAt)}</span>
      </p>
      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        {due ? (
          <Button asChild size="lg" className="px-4">
            <Link href={`/reviews/${item.topic.slug}`}>
              {item.inProgress ? "Continue review" : "Start review"}
              <ArrowRight aria-hidden data-icon="inline-end" />
            </Link>
          </Button>
        ) : null}
        <Button asChild size="lg" variant="outline" className="px-4">
          <Link href={`/topics/${item.topic.slug}`}>Open lesson</Link>
        </Button>
      </div>
    </article>
  );
}
