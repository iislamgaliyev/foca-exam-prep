import type { Metadata } from "next";
import { ChartColumn } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { StatsView } from "@/components/stats/stats-view";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guard";
import { getNow } from "@/lib/now";
import { getStats } from "@/lib/stats-queries";

export const metadata: Metadata = { title: "Stats" };

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Stats" description="Study time, quiz scores and daily activity." />
      <Suspense fallback={<StatsSkeleton />}>
        <Stats />
      </Suspense>
    </>
  );
}

async function Stats() {
  const user = await requireUser();
  await connection();
  const data = await getStats(user.id, await getNow());

  const hasData = data.learnSeconds + data.reviewSeconds > 0 || data.quizzes.length > 0;
  if (!hasData) {
    return (
      <EmptyState
        icon={ChartColumn}
        title="No study data yet"
        description="Charts of your study time and quiz scores appear after your first study session."
      >
        <Button asChild size="lg" className="px-4">
          <Link href="/topics">Start a topic</Link>
        </Button>
      </EmptyState>
    );
  }
  return <StatsView data={data} />;
}

function StatsSkeleton() {
  return (
    <div aria-busy aria-label="Loading stats" className="space-y-8">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-80 rounded-2xl" />
      ))}
    </div>
  );
}
