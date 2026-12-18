import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { ReviewQueue } from "@/components/reviews/review-queue";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guard";
import { getNow } from "@/lib/now";
import { getReviewQueue } from "@/lib/review-store";

export const metadata: Metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <>
      <PageHeader
        title="Reviews"
        description="Spaced-repetition quizzes for the topics you have learnt: 3, then 5, then 7 days apart."
      />
      <Suspense fallback={<ReviewsSkeleton />}>
        <Reviews />
      </Suspense>
    </>
  );
}

async function Reviews() {
  const user = await requireUser();
  await connection();
  const now = await getNow();
  const queue = await getReviewQueue(user.id, now);
  const openCount = queue.groups.overdue.length + queue.groups.today.length + queue.groups.upcoming.length;

  if (openCount === 0 && queue.masteredCount === 0) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="No reviews yet"
        description="When you finish a topic (all sections read, quiz passed, notes written), its first review is scheduled three days later and shows up here."
      >
        <Button asChild size="lg" className="px-4">
          <Link href="/topics">Go to topics</Link>
        </Button>
      </EmptyState>
    );
  }
  return <ReviewQueue queue={queue} now={now} />;
}

function ReviewsSkeleton() {
  return (
    <div aria-busy aria-label="Loading reviews" className="space-y-10">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-16 rounded-2xl" />
        ))}
      </div>
      <div className="space-y-3">
        <Skeleton className="h-7 w-40" />
        <div className="grid gap-3 md:grid-cols-2">
          <Skeleton className="h-36 rounded-2xl" />
          <Skeleton className="h-36 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
