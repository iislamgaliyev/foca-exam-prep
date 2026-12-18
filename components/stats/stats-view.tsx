import { BookOpen, CalendarDays, ChartColumn, Clock, ListChecks, Repeat } from "lucide-react";

import { formatDuration, formatShortDate } from "@/lib/format";
import type { StatsData } from "@/lib/stats-queries";
import { DAILY_CHART_DAYS } from "@/lib/stats";
import { cn } from "@/lib/utils";

import { DailyStudyChart, QuizScoreChart, TopicTimeChart } from "./stats-charts";

/** How many of the latest quiz attempts the table lists. */
export const RECENT_ATTEMPTS = 10;

/** The /stats page body: totals, daily study time, time per topic and quiz scores. */
export function StatsView({ data }: { data: StatsData }) {
  const dailyTotal = data.daily.reduce((sum, d) => sum + d.learnSeconds + d.reviewSeconds, 0);
  const passedCount = data.quizzes.filter((q) => q.passed).length;
  const recent = data.quizzes.slice(-RECENT_ATTEMPTS).reverse();

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Clock} label="Learning time" value={formatDuration(data.learnSeconds)} />
        <Stat icon={Repeat} label="Review time" value={formatDuration(data.reviewSeconds)} />
        <Stat icon={BookOpen} label="Topics learnt" value={`${data.learntCount}/${data.totalTopics}`} />
        <Stat
          icon={ListChecks}
          label="Quizzes passed"
          value={data.quizzes.length === 0 ? "—" : `${passedCount}/${data.quizzes.length}`}
        />
      </dl>

      <ChartCard
        id="daily"
        title="Daily study time"
        description={`The last ${DAILY_CHART_DAYS} days: learning time from the study timer plus review quizzes.`}
        icon={CalendarDays}
      >
        {dailyTotal === 0 ? (
          <ChartEmpty>No study time in the last {DAILY_CHART_DAYS} days. Start a topic and the timer fills this in.</ChartEmpty>
        ) : (
          <div role="img" aria-label={`Bar chart of study time per day; ${formatDuration(dailyTotal)} in total.`}>
            <DailyStudyChart data={data.daily} />
          </div>
        )}
      </ChartCard>

      <ChartCard id="per-topic" title="Time per topic" description="Learning and review time for each topic you have studied." icon={Clock}>
        {data.topicTimes.length === 0 ? (
          <ChartEmpty>No topic has any study time yet.</ChartEmpty>
        ) : (
          <>
            <div role="img" aria-label="Bar chart of study time per topic; the table below lists the same numbers.">
              <TopicTimeChart data={data.topicTimes} />
            </div>
            <details className="group mt-2 text-sm">
              <summary className="cursor-pointer rounded-md text-muted-foreground hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
                Show as a table
              </summary>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-muted-foreground">
                    <tr>
                      <th scope="col" className="py-2 pr-4 font-medium">Topic</th>
                      <th scope="col" className="py-2 pr-4 font-medium">Learning</th>
                      <th scope="col" className="py-2 font-medium">Reviews</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.topicTimes.map((t) => (
                      <tr key={t.slug} className="border-t">
                        <td className="py-2 pr-4">
                          <span className="text-muted-foreground">{t.number}.</span> {t.title}
                        </td>
                        <td className="py-2 pr-4 tabular-nums">{formatDuration(t.learnSeconds)}</td>
                        <td className="py-2 tabular-nums">{formatDuration(t.reviewSeconds)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </ChartCard>

      <ChartCard
        id="quizzes"
        title="Quiz score history"
        description="Every practice and review quiz you have finished, oldest first. The dashed line is the 80% pass mark."
        icon={ChartColumn}
      >
        {data.quizzes.length === 0 ? (
          <ChartEmpty>No quizzes finished yet. Take a topic&apos;s quiz from its Quiz tab.</ChartEmpty>
        ) : (
          <>
            <div role="img" aria-label="Chart of quiz scores over time; the table below lists the latest attempts.">
              <QuizScoreChart data={data.quizzes} />
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <caption className="pb-2 text-left text-xs text-muted-foreground">
                  Latest {recent.length} attempt{recent.length === 1 ? "" : "s"}
                </caption>
                <thead className="text-xs text-muted-foreground">
                  <tr>
                    <th scope="col" className="py-2 pr-4 font-medium">Date</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Topic</th>
                    <th scope="col" className="py-2 pr-4 font-medium">Kind</th>
                    <th scope="col" className="py-2 font-medium">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((q) => (
                    <tr key={q.id} className="border-t">
                      <td className="py-2 pr-4 whitespace-nowrap">{formatShortDate(new Date(q.at))}</td>
                      <td className="py-2 pr-4">
                        <span className="text-muted-foreground">{q.topicNumber}.</span> {q.topicTitle}
                      </td>
                      <td className="py-2 pr-4">{q.kind === "REVIEW" ? "Review" : "Practice"}</td>
                      <td className="py-2 whitespace-nowrap tabular-nums">
                        <span className={cn("font-medium", q.passed ? "text-[#4f6b45]" : "text-destructive")}>
                          {q.score}/{q.total} ({q.percent}%)
                        </span>{" "}
                        <span className="text-xs text-muted-foreground">{q.passed ? "passed" : "not passed"}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </ChartCard>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card px-4 py-3 shadow-soft ring-1 ring-foreground/10">
      <Icon aria-hidden className="size-5 shrink-0 text-primary" />
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd className="font-heading text-xl font-semibold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}

function ChartCard({
  id,
  title,
  description,
  icon: Icon,
  children,
}: {
  id: string;
  title: string;
  description: string;
  icon: typeof Clock;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`stats-${id}`} className="space-y-4 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10 sm:p-6">
      <div className="space-y-1">
        <h2 id={`stats-${id}`} className="flex items-center gap-2 text-xl font-semibold">
          <Icon aria-hidden className="size-5 text-primary" />
          {title}
        </h2>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {children}
    </section>
  );
}

function ChartEmpty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl bg-muted/60 px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;
}
