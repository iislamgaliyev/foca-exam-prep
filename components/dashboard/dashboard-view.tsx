import {
  AlarmClock,
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  Clock,
  Flame,
  Hourglass,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Trophy,
} from "lucide-react";
import Link from "next/link";

import { StatusChip } from "@/components/topics/status-chip";
import { StepDots } from "@/components/topics/step-dots";
import { Button } from "@/components/ui/button";
import { countdownLabel, daysUntilExam, formatExamDate } from "@/lib/exam";
import { formatDuration, formatShortDate } from "@/lib/format";
import { REVIEW_STAGES, dueLabel } from "@/lib/scheduler";
import type { DashboardData } from "@/lib/stats-queries";
import { PACE_TARGET_DATE, paceMessage, type Pace } from "@/lib/stats";
import { cn } from "@/lib/utils";

import { ProgressRing } from "./progress-ring";

/** The dashboard body: countdown, progress, pace, time and streak, Today panel, categories. */
export function DashboardView({ data, now }: { data: DashboardData; now: Date }) {
  const { progress, pace, streak } = data;
  const days = daysUntilExam(now);

  return (
    <div className="space-y-8">
      <section aria-label="Overview" className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6 rounded-2xl bg-card p-6 shadow-soft ring-1 ring-foreground/10 sm:flex-row sm:items-center">
          <ProgressRing value={progress.learnt} total={progress.total} label="Topics learnt" />
          <div className="min-w-0 space-y-3">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Hourglass aria-hidden className="size-4 text-primary" />
              Exam {formatExamDate()}
            </p>
            <p className="font-heading text-3xl font-semibold sm:text-4xl" data-testid="countdown">
              {countdownLabel(days)}
            </p>
            <p className="text-sm text-muted-foreground">
              {progress.learnt} of {progress.total} topics learnt
              {progress.mastered > 0 ? ` (${progress.mastered} mastered)` : ""}
              {progress.inProgress > 0 ? ` · ${progress.inProgress} in progress` : ""}
            </p>
          </div>
        </div>
        <PaceCard pace={pace} />
      </section>

      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          icon={Clock}
          label="Total study time"
          value={formatDuration(data.learnSeconds + data.reviewSeconds)}
          hint={data.reviewSeconds > 0 ? `${formatDuration(data.reviewSeconds)} of it reviewing` : undefined}
        />
        <Stat icon={CalendarCheck} label="Studied today" value={formatDuration(data.todaySeconds)} />
        <Stat
          icon={Flame}
          label="Study streak"
          value={`${streak.current} day${streak.current === 1 ? "" : "s"}`}
          hint={
            streak.current > 0 && !streak.studiedToday
              ? "Study today to keep it going"
              : streak.longest > streak.current
                ? `Longest: ${streak.longest} days`
                : undefined
          }
          highlight={streak.current > 0}
        />
        <Stat icon={Trophy} label="Mastered" value={`${progress.mastered}/${progress.total}`} />
      </dl>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <TodayPanel data={data} now={now} />
        <CategoryProgress data={data} />
      </div>
    </div>
  );
}

function PaceCard({ pace }: { pace: Pace }) {
  const behind = pace.status === "behind";
  const Icon = behind ? TrendingDown : pace.status === "done" ? Sparkles : TrendingUp;
  const title = behind ? "Behind pace" : pace.status === "done" ? "All topics learnt" : "On track";
  return (
    <section
      aria-labelledby="pace-title"
      data-pace={pace.status}
      className={cn(
        "flex flex-col justify-between gap-4 rounded-2xl p-6 shadow-soft ring-1",
        behind ? "bg-due-soft ring-due/40" : "bg-success-soft/60 ring-success/30",
      )}
    >
      <div className="space-y-2">
        <h2 id="pace-title" className="flex items-center gap-2 text-xl font-semibold">
          <Icon aria-hidden className={cn("size-5", behind ? "text-due" : "text-success")} />
          {title}
        </h2>
        <p className="text-sm">{paceMessage(pace)}</p>
      </div>
      <p className="text-xs text-muted-foreground">
        Goal: every topic learnt by {formatShortDate(new Date(`${PACE_TARGET_DATE}T12:00:00Z`))}, leaving the last week for
        reviews.
        {pace.status !== "done" && pace.daysLeft > 0
          ? ` ${pace.total - pace.learnt} to go in ${pace.daysLeft} day${pace.daysLeft === 1 ? "" : "s"} (about ${formatRate(pace.perDayNeeded)} a day).`
          : ""}
      </p>
    </section>
  );
}

function formatRate(perDay: number): string {
  return Number.isInteger(perDay) ? String(perDay) : perDay.toFixed(1);
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  highlight = false,
}: {
  icon: typeof Clock;
  label: string;
  value: string;
  hint?: string;
  highlight?: boolean;
}) {
  return (
    <div className="flex items-start gap-3 rounded-2xl bg-card px-4 py-3 shadow-soft ring-1 ring-foreground/10">
      <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", highlight ? "text-primary" : "text-muted-foreground")} />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-heading text-xl font-semibold tabular-nums">{value}</dd>
        {hint ? <dd className="text-xs text-muted-foreground">{hint}</dd> : null}
      </div>
    </div>
  );
}

function TodayPanel({ data, now }: { data: DashboardData; now: Date }) {
  const { dueReviews, nextReview, suggestions } = data;
  return (
    <section aria-labelledby="today-title" className="space-y-5 rounded-2xl bg-card p-6 shadow-soft ring-1 ring-foreground/10">
      <h2 id="today-title" className="text-xl font-semibold">
        Today
      </h2>

      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold tracking-normal">
          <AlarmClock aria-hidden className="size-4 text-due" />
          Reviews due
          <span className="font-normal text-muted-foreground tabular-nums">({dueReviews.length})</span>
        </h3>
        {dueReviews.length === 0 ? (
          <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
            No reviews due today.
            {nextReview
              ? ` Next: ${nextReview.topic.title}, ${formatShortDate(nextReview.dueAt)}.`
              : " Reviews appear three days after you finish a topic."}
          </p>
        ) : (
          <ul className="space-y-2">
            {dueReviews.map((review) => (
              <li key={review.id}>
                <Link
                  href={`/reviews/${review.topic.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl bg-due-soft/60 px-4 py-3 ring-1 ring-due/40 transition hover:ring-due focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      <span className="text-muted-foreground">{review.topic.number}.</span> {review.topic.title}
                    </span>
                    <span className="text-xs text-due-foreground">
                      {dueLabel(review.dueAt, now)} · Review {review.stage} of {REVIEW_STAGES}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
                    {review.inProgress ? "Continue" : "Start"}
                    <ArrowRight aria-hidden className="size-4" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="space-y-3">
        <h3 className="flex items-center gap-2 text-sm font-semibold tracking-normal">
          <BookOpen aria-hidden className="size-4 text-primary" />
          Suggested next topics
        </h3>
        {suggestions.length === 0 ? (
          <p className="rounded-xl bg-muted/60 px-4 py-3 text-sm text-muted-foreground">
            Every topic is learnt. Keep up with your reviews until the exam.
          </p>
        ) : (
          <ul className="space-y-2">
            {suggestions.map((topic) => (
              <li key={topic.id}>
                <Link
                  href={`/topics/${topic.slug}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-4 py-3 ring-1 ring-foreground/10 transition hover:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      <span className="text-muted-foreground">{topic.number}.</span> {topic.title}
                    </span>
                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                      <StatusChip status={topic.status} />
                      {topic.status === "IN_PROGRESS"
                        ? `${formatDuration(topic.timeSpent)} so far`
                        : `About ${topic.estimatedMinutes} min`}
                    </span>
                  </span>
                  <StepDots steps={topic.steps} className="shrink-0" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline" size="lg" className="px-4">
          <Link href="/topics">All topics</Link>
        </Button>
        <Button asChild variant="outline" size="lg" className="px-4">
          <Link href="/reviews">
            <CalendarClock aria-hidden />
            Review queue
          </Link>
        </Button>
      </div>
    </section>
  );
}

function CategoryProgress({ data }: { data: DashboardData }) {
  return (
    <section
      aria-labelledby="categories-title"
      className="space-y-5 rounded-2xl bg-card p-6 shadow-soft ring-1 ring-foreground/10"
    >
      <h2 id="categories-title" className="text-xl font-semibold">
        Progress by category
      </h2>
      <ul className="space-y-5">
        {data.progress.byCategory.map((category) => {
          const learntPct = (category.learnt / category.total) * 100;
          const inProgressPct = (category.inProgress / category.total) * 100;
          return (
            <li key={category.category} className="space-y-2">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium">{category.label}</span>
                <span className="shrink-0 text-sm text-muted-foreground tabular-nums">
                  {category.learnt}/{category.total}
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${category.label}: topics learnt`}
                aria-valuemin={0}
                aria-valuemax={category.total}
                aria-valuenow={category.learnt}
                className="flex h-2.5 overflow-hidden rounded-full bg-muted"
              >
                <div className="h-full bg-success" style={{ width: `${learntPct}%` }} />
                <div className="h-full bg-primary/40" style={{ width: `${inProgressPct}%` }} />
              </div>
              <p className="text-xs text-muted-foreground">
                {category.learnt} learnt · {category.inProgress} in progress ·{" "}
                {category.total - category.learnt - category.inProgress} not started
              </p>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center gap-4 text-xs text-muted-foreground" aria-hidden>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-success" /> Learnt
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full bg-primary/40" /> In progress
        </span>
      </p>
    </section>
  );
}
