import "katex/dist/katex.min.css";

import { BookOpen, ClipboardCheck } from "lucide-react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { EmptyState } from "@/components/app-shell/empty-state";
import { LearnProgressProvider } from "@/components/lesson/learn-progress";
import { LearnTabs } from "@/components/lesson/learn-tabs";
import { LearnTopBar } from "@/components/lesson/learn-top-bar";
import { LessonMarkdown } from "@/components/lesson/lesson-markdown";
import { LessonSection } from "@/components/lesson/lesson-section";
import { NotesPanel } from "@/components/notes/notes-panel";
import { QuizPanel } from "@/components/quiz/quiz-panel";
import { ReadProgressProvider } from "@/components/lesson/read-progress";
import { SectionToc } from "@/components/lesson/section-toc";
import { Skeleton } from "@/components/ui/skeleton";
import { isStudent } from "@/lib/access";
import { requireUser } from "@/lib/auth-guard";
import { checkTopicLearntSafely } from "@/lib/learnt-store";
import { getNow } from "@/lib/now";
import { allStepsDone, isFinishedStatus } from "@/lib/progress";
import { getLatestQuizMistakes, getQuizOverview } from "@/lib/quiz-store";
import { getLearnView, getTopicBySlug } from "@/lib/topic-queries";
import { parseLearnTab, sectionAnchor, type LearnTab } from "@/lib/topics";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await requireUser();
  const topic = await getTopicBySlug((await params).slug);
  return { title: topic ? `${topic.number}. ${topic.title}` : "Topic not found" };
}

export default async function LearnPage({ params, searchParams }: Props) {
  await requireUser();
  const { slug } = await params;
  // Check the slug before streaming starts so unknown topics get a real 404.
  if (!(await getTopicBySlug(slug))) notFound();
  const tab = parseLearnTab((await searchParams).tab);

  return (
    <Suspense fallback={<LearnSkeleton />}>
      <LearnView slug={slug} tab={tab} />
    </Suspense>
  );
}

async function LearnView({ slug, tab }: { slug: string; tab: LearnTab }) {
  const user = await requireUser();
  let data = await getLearnView(user.id, slug, await getNow());
  if (!data) notFound();
  // All steps done but not Learnt yet (e.g. an earlier check failed): finish it now.
  if (allStepsDone(data.steps) && !isFinishedStatus(data.status)) {
    const now = await getNow();
    if (await checkTopicLearntSafely(user.id, data.topic.id, now)) data = (await getLearnView(user.id, slug, now)) ?? data;
  }
  const { topic, sections } = data;
  const toc = sections.map((s) => ({ id: s.id, anchor: sectionAnchor(s.slug), title: s.title }));

  return (
    <LearnProgressProvider topicId={topic.id} quizPassed={data.quizPassed} notes={data.notes}>
      <ReadProgressProvider sectionIds={sections.map((s) => s.id)} initialReadIds={data.readSectionIds}>
        <LearnTopBar
          topicId={topic.id}
          number={topic.number}
          title={topic.title}
          timer={data.timer}
          showGuide={isStudent(user)}
        />
        <LearnTabs slug={topic.slug} active={tab} />

        {tab === "lesson" ? (
          sections.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No lesson yet"
              description="This topic's lesson hasn't been loaded. Run the content seed and reload."
            />
          ) : (
            <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
              <SectionToc sections={toc} />
              <div className="min-w-0 space-y-6">
                <p className="rounded-2xl bg-accent/50 px-5 py-4 text-sm leading-relaxed text-foreground/85">
                  <span className="font-semibold text-foreground">What the exam asks: </span>
                  {topic.summary}
                </p>
                {sections.map((section) => (
                  <LessonSection key={section.id} id={section.id} anchor={sectionAnchor(section.slug)} title={section.title}>
                    <LessonMarkdown source={section.markdown} />
                  </LessonSection>
                ))}
              </div>
            </div>
          )
        ) : null}

        {tab === "quiz" ? (
          <Suspense fallback={<QuizSkeleton />}>
            <QuizTab userId={user.id} topicId={topic.id} slug={topic.slug} />
          </Suspense>
        ) : null}

        {tab === "notes" ? (
          <Suspense fallback={<NotesSkeleton />}>
            <NotesTab userId={user.id} topicId={topic.id} />
          </Suspense>
        ) : null}
      </ReadProgressProvider>
    </LearnProgressProvider>
  );
}

async function NotesTab({ userId, topicId }: { userId: string; topicId: string }) {
  const mistakes = await getLatestQuizMistakes(userId, topicId);
  return <NotesPanel mistakes={mistakes} />;
}

function NotesSkeleton() {
  return (
    <div aria-busy aria-label="Loading notes" className="mx-auto max-w-3xl space-y-5">
      <Skeleton className="h-10 w-64" />
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-60 rounded-2xl" />
      ))}
    </div>
  );
}

async function QuizTab({ userId, topicId, slug }: { userId: string; topicId: string; slug: string }) {
  const overview = await getQuizOverview(userId, topicId);
  if (overview.bankSize === 0 && !overview.session) {
    return (
      <EmptyState
        icon={ClipboardCheck}
        title="No quiz questions yet"
        description="This topic's question bank hasn't been loaded. Run the content seed and reload."
      />
    );
  }
  return <QuizPanel topicId={topicId} slug={slug} overview={overview} />;
}

function QuizSkeleton() {
  return (
    <div aria-busy aria-label="Loading quiz" className="mx-auto max-w-2xl space-y-4">
      <Skeleton className="h-6 w-48" />
      <Skeleton className="h-80 rounded-2xl" />
    </div>
  );
}

function LearnSkeleton() {
  return (
    <div aria-busy aria-label="Loading lesson" className="space-y-6">
      <Skeleton className="h-16 rounded-2xl" />
      <Skeleton className="h-11 w-64 rounded-xl" />
      <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
        <div className="hidden space-y-2 lg:block">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-8" />
          ))}
        </div>
        <div className="space-y-6">
          <Skeleton className="h-20 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
