import { LayoutDashboard } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guard";
import { getNow } from "@/lib/now";
import { getDashboard } from "@/lib/stats-queries";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Your progress towards the final exam at a glance." />
      <Suspense fallback={<DashboardSkeleton />}>
        <Dashboard />
      </Suspense>
    </>
  );
}

async function Dashboard() {
  const user = await requireUser();
  await connection();
  const now = await getNow();
  const data = await getDashboard(user.id, now);

  if (data.progress.total === 0) {
    return (
      <EmptyState
        icon={LayoutDashboard}
        title="Nothing to show yet"
        description="Topics haven't been loaded yet (npm run db:seed). Once they are, your progress, today's reviews and suggested next topics appear here."
      />
    );
  }
  return <DashboardView data={data} now={now} />;
}

function DashboardSkeleton() {
  return (
    <div aria-busy aria-label="Loading dashboard" className="space-y-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Skeleton className="h-52 rounded-2xl" />
        <Skeleton className="h-52 rounded-2xl" />
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-20 rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Skeleton className="h-96 rounded-2xl" />
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    </div>
  );
}
