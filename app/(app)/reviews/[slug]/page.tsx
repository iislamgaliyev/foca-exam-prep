import "katex/dist/katex.min.css";

import { ArrowLeft, CalendarCheck, CalendarClock, ClipboardCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { QuizPanel } from "@/components/quiz/quiz-panel";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { requireUser } from "@/lib/auth-guard";
import { formatShortDate } from "@/lib/format";
import { getNow } from "@/lib/now";
import { getQuizOverview } from "@/lib/quiz-store";
import { findOpenReview } from "@/lib/review-store";
import { dueLabel, isReviewDue } from "@/lib/scheduler";
import { getTopicBySlug } from "@/lib/topic-queries";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireUser();
  const topic = await getTopicBySlug((await params).slug);
  return { title: topic ? `Review: ${topic.number}. ${topic.title}` : "Topic not found" };
}

/** A topic's spaced review: the review quiz while the review is due. */
export default async function ReviewQuizPage({ params }: Props) {
  await requireUser();
  const { slug } = await params;
  // Check the slug before streaming starts so unknown topics get a real 404.
  const topic = await getTopicBySlug(slug);
  if (!topic) notFound();

  return (
    <>
      <Link
        href="/reviews"
        className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft aria-hidden className="size-4" />
        All reviews
      </Link>
      <PageHeader title={`${topic.number}. ${topic.title}`} description="Spaced review" />
      <Suspense fallback={<ReviewSkeleton />}>
        <ReviewQuiz topicId={topic.id} slug={slug} />
      </Suspense>
    </>
  );
}

async function ReviewQuiz({ topicId, slug }: { topicId: string; slug: string }) {
  const user = await requireUser();
  await connection();
  const now = await getNow();
  const review = await findOpenReview(user.id, topicId);

  if (!review) {
    return (
      <EmptyState
        icon={CalendarCheck}
        title="No review scheduled"
        description="This topic has no open review. Reviews start three days after a topic is learnt, and end once it is mastered."
      >
        <ReviewLinks slug={slug} />
      </EmptyState>
    );
  }
  if (!isReviewDue(review.dueAt, now)) {
    return (
      <EmptyState
        icon={CalendarClock}
        title="Not due yet"
        description={`${dueLabel(review.dueAt, now)} (${formatShortDate(review.dueAt)}). Come back then; spacing the reviews is what makes them stick.`}
      >
        <ReviewLinks slug={slug} />
      </EmptyState>
    );
  }

  const overview = await getQuizOverview(user.id, topicId, "REVIEW");
  if (overview.bankSize === 0 && !overview.session) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No quiz questions yet"
        description="This topic's question bank hasn't been loaded. Run the content seed and reload."
      />
    );
  }
  return <QuizPanel topicId={topicId} slug={slug} overview={overview} kind="REVIEW" review={{ stage: review.stage }} />;
}

function ReviewLinks({ slug }: { slug: string }) {
  return (
    <>
      <Button asChild size="lg" className="px-4">
        <Link href="/reviews">Back to reviews</Link>
      </Button>
      <Button asChild size="lg" variant="outline" className="px-4">
        <Link href={`/topics/${slug}`}>Open lesson</Link>
      </Button>
    </>
  );
}

function ReviewSkeleton() {
  return (
    <div aria-busy aria-label="Loading review" className="mx-auto max-w-2xl space-y-4">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}
