import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { TopicBrowser } from "@/components/topics/topic-browser";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guard";
import { getNow } from "@/lib/now";
import { getTopicOverviews } from "@/lib/topic-queries";

export const metadata: Metadata = { title: "Topics" };

export default function TopicsPage() {
  return (
    <>
      <PageHeader title="Topics" description="All 22 exam topics, grouped by category." />
      <Suspense fallback={<TopicsSkeleton />}>
        <Topics />
      </Suspense>
    </>
  );
}

async function Topics() {
  const user = await requireUser();
  await connection();
  const topics = await getTopicOverviews(user.id, await getNow());

  if (topics.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No topics yet"
        description="Topics and lessons will appear here once the content has been loaded (npm run db:seed)."
      />
    );
  }
  return <TopicBrowser topics={topics} />;
}

function TopicsSkeleton() {
  return (
    <div className="space-y-8" aria-busy aria-label="Loading topics">
      <Skeleton className="h-28 rounded-2xl" />
      <div className="space-y-4">
        <Skeleton className="h-7 w-72" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
