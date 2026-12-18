"use client";

import { BookOpen, CalendarCheck, Check, ClipboardCheck, NotebookPen, RotateCcw, Trophy, X } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";

import { startQuiz, submitQuizAnswer } from "@/app/actions/quiz";
import { Button } from "@/components/ui/button";
import { formatShortDate } from "@/lib/format";
import {
  PASS_PERCENT,
  QUIZ_SIZE,
  formatAnswer,
  passMark,
  type QuizAnswer,
  type QuizFeedback,
  type QuizKind,
  type QuizScore,
} from "@/lib/quiz";
import type { QuizAttemptSummary, QuizOverview, QuizSessionView } from "@/lib/quiz-store";
import type { ReviewOutcome } from "@/lib/review-store";
import { REVIEW_STAGES } from "@/lib/scheduler";
import { cn } from "@/lib/utils";

import { useOptionalLearnProgress } from "@/components/lesson/learn-progress";

import { QuizMarkdown } from "./quiz-markdown";
import { QuizQuestion } from "./quiz-question";

type Phase =
  | { kind: "intro" }
  /** `result` is set once the last answer completed the quiz; it is shown after "See results". */
  | { kind: "active"; session: QuizSessionView; index: number; result: QuizScore | null }
  | { kind: "results"; session: QuizSessionView; result: QuizScore };

const UNREACHABLE = "Couldn't reach the server. Check your connection and try again.";

function initialPhase(overview: QuizOverview): Phase {
  const { session } = overview;
  if (!session) return { kind: "intro" };
  // Resume at the first unanswered question.
  return {
    kind: "active",
    session,
    index: Math.min(session.feedback.length, session.questions.length - 1),
    result: null,
  };
}

/** The review being taken, for a review quiz. */
export interface ReviewInfo {
  stage: number;
}

/**
 * A quiz: start, answer one question at a time with instant feedback, results.
 * `kind` LEARN is the Learn view's practice quiz (with retry); REVIEW is a
 * spaced review (one go, then the next review is scheduled).
 */
export function QuizPanel({
  topicId,
  slug,
  overview,
  kind = "LEARN",
  review,
}: {
  topicId: string;
  slug: string;
  overview: QuizOverview;
  kind?: QuizKind;
  review?: ReviewInfo;
}) {
  const [phase, setPhase] = useState<Phase>(() => initialPhase(overview));
  const [reviewOutcome, setReviewOutcome] = useState<ReviewOutcome | null>(null);
  const [lastAttempt, setLastAttempt] = useState<QuizAttemptSummary | null>(overview.lastAttempt);
  const [everPassed, setEverPassed] = useState(overview.everPassed);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const busy = useRef(false);
  const learnProgress = useOptionalLearnProgress();

  async function run<T>(action: () => Promise<T>, onDone: (value: T) => void) {
    if (busy.current) return;
    busy.current = true;
    setPending(true);
    setError(null);
    try {
      onDone(await action());
    } catch {
      setError(UNREACHABLE);
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  const start = () =>
    run(
      () => startQuiz({ topicId, kind }),
      (res) => {
        if (res.ok) setPhase({ kind: "active", session: res.session, index: 0, result: null });
        else setError(res.error);
      },
    );

  const answer = (session: QuizSessionView, index: number, value: QuizAnswer) =>
    run(
      () => submitQuizAnswer({ sessionId: session.id, position: index, answer: value }),
      (res) => {
        if (!res.ok) {
          setError(res.error);
          return;
        }
        const feedback = [...session.feedback];
        feedback[index] = res.feedback;
        setPhase({ kind: "active", session: { ...session, feedback }, index, result: res.result });
        if (res.result) {
          setReviewOutcome(res.review);
          setLastAttempt({ ...res.result, createdAt: new Date().toISOString() });
          if (res.result.passed) setEverPassed(true);
          learnProgress?.report({ quizPassed: res.result.passed && session.kind === "LEARN", learnt: res.learnt });
        }
      },
    );

  const errorBox = error ? (
    <div role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
      <span className="flex-1">{error}</span>
      <button type="button" onClick={() => setError(null)} aria-label="Dismiss" className="rounded p-0.5 hover:bg-destructive/10">
        <X aria-hidden className="size-4" />
      </button>
    </div>
  ) : null;

  if (phase.kind === "intro") {
    const total = Math.min(QUIZ_SIZE, overview.bankSize);
    return (
      <section aria-labelledby="quiz-intro-title" className="mx-auto max-w-2xl space-y-4">
        <div className="flex flex-col items-center gap-4 rounded-2xl bg-card px-6 py-10 text-center shadow-soft ring-1 ring-foreground/10">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
            <ClipboardCheck aria-hidden className="size-6" />
          </span>
          <h2 id="quiz-intro-title" className="text-xl font-semibold">
            {kind === "REVIEW" ? `Review ${review?.stage ?? 1} of ${REVIEW_STAGES}` : "Practice quiz"}
          </h2>
          <p className="max-w-md text-sm text-muted-foreground">
            {total} questions drawn at random from a bank of {overview.bankSize}, one at a time with the explanation after
            each answer. You need {passMark(total)} correct ({PASS_PERCENT}%) to pass.
            {kind === "REVIEW" ? " You get one go: a failed review comes back tomorrow." : null}
          </p>
          {lastAttempt ? <LastAttempt attempt={lastAttempt} everPassed={everPassed} kind={kind} /> : null}
          <Button size="lg" onClick={start} disabled={pending} className="px-5">
            {lastAttempt && kind === "LEARN" ? <RotateCcw aria-hidden data-icon="inline-start" /> : null}
            {pending
              ? "Drawing questions…"
              : kind === "REVIEW"
                ? "Start review"
                : lastAttempt
                  ? "Take the quiz again"
                  : "Start quiz"}
          </Button>
        </div>
        {errorBox}
      </section>
    );
  }

  if (phase.kind === "results") {
    return (
      <QuizResults
        session={phase.session}
        result={phase.result}
        reviewOutcome={reviewOutcome}
        slug={slug}
        pending={pending}
        onRetry={start}
        errorBox={errorBox}
      />
    );
  }

  const { session, index, result } = phase;
  const total = session.questions.length;
  const feedback: QuizFeedback | null = session.feedback[index] ?? null;
  const correctSoFar = session.feedback.filter((f) => f?.correct).length;
  const answeredSoFar = session.feedback.filter(Boolean).length;

  return (
    <section aria-label="Quiz" className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between gap-4 text-sm text-muted-foreground">
        <span>
          <span className="font-medium text-foreground tabular-nums">{correctSoFar}</span> correct of{" "}
          <span className="tabular-nums">{answeredSoFar}</span> answered
        </span>
        <span className="tabular-nums">
          {index + 1} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Quiz progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answeredSoFar}
        className="h-1.5 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full bg-primary transition-all" style={{ width: `${(answeredSoFar / total) * 100}%` }} />
      </div>

      <QuizQuestion
        key={`${session.id}-${index}`}
        question={session.questions[index]}
        position={index}
        total={total}
        feedback={feedback}
        pending={pending}
        isLast={index === total - 1}
        onSubmit={(value) => answer(session, index, value)}
        onNext={() => {
          if (result) setPhase({ kind: "results", session, result });
          else if (index < total - 1) setPhase({ kind: "active", session, index: index + 1, result: null });
        }}
      />
      {errorBox}
    </section>
  );
}

function LastAttempt({ attempt, everPassed, kind }: { attempt: QuizAttemptSummary; everPassed: boolean; kind: QuizKind }) {
  return (
    <p className="text-sm">
      {kind === "REVIEW" ? "Last review" : "Last attempt"}:{" "}
      <span className={cn("font-semibold tabular-nums", attempt.passed ? "text-[#4f6b45]" : "text-destructive")}>
        {attempt.score}/{attempt.total} · {attempt.passed ? "passed" : "not passed"}
      </span>
      <span className="text-muted-foreground"> on {formatShortDate(new Date(attempt.createdAt))}</span>
      {everPassed && !attempt.passed && kind === "LEARN" ? <span className="text-muted-foreground"> (you passed earlier)</span> : null}
    </p>
  );
}

function QuizResults({
  session,
  result,
  reviewOutcome,
  slug,
  pending,
  onRetry,
  errorBox,
}: {
  session: QuizSessionView;
  result: QuizScore;
  reviewOutcome: ReviewOutcome | null;
  slug: string;
  pending: boolean;
  onRetry: () => void;
  errorBox: React.ReactNode;
}) {
  const percent = Math.round((result.score / result.total) * 100);
  const missed = session.questions
    .map((question, i) => ({ question, feedback: session.feedback[i], number: i + 1 }))
    .filter((item) => item.feedback && !item.feedback.correct);

  return (
    <section aria-labelledby="quiz-results-title" className="mx-auto max-w-2xl space-y-5">
      <div
        className={cn(
          "flex flex-col items-center gap-3 rounded-2xl px-6 py-10 text-center shadow-soft ring-1",
          result.passed ? "bg-success-soft ring-success/40" : "bg-card ring-foreground/10",
        )}
      >
        {reviewOutcome?.mastered ? <Trophy aria-hidden className="size-8 text-success" /> : null}
        <h2 id="quiz-results-title" className="text-xl font-semibold">
          {session.kind === "REVIEW"
            ? reviewOutcome?.mastered
              ? "Topic mastered!"
              : result.passed
                ? "Review passed"
                : "Review not passed"
            : result.passed
              ? "Quiz passed"
              : "Not passed yet"}
        </h2>
        <p className="font-heading text-5xl font-semibold tabular-nums">
          {result.score}
          <span className="text-2xl text-muted-foreground">/{result.total}</span>
        </p>
        <p className="text-sm text-muted-foreground">
          {percent}% correct ·{" "}
          {session.kind === "REVIEW"
            ? reviewMessage(result, reviewOutcome)
            : result.passed
              ? "Well done! Write your notes to finish this topic."
              : `You need ${passMark(result.total)} correct to pass. Review the lesson and try again with new questions.`}
        </p>
        {session.kind === "REVIEW" ? (
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button asChild size="lg" className="px-4">
              <Link href="/reviews">
                <CalendarCheck aria-hidden data-icon="inline-start" />
                Back to reviews
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="px-4">
              <Link href={`/topics/${slug}`}>
                <BookOpen aria-hidden data-icon="inline-start" />
                Re-read the lesson
              </Link>
            </Button>
          </div>
        ) : (
          <div className="mt-2 flex flex-wrap justify-center gap-2">
            <Button size="lg" variant={result.passed ? "outline" : "default"} onClick={onRetry} disabled={pending} className="px-4">
              <RotateCcw aria-hidden data-icon="inline-start" />
              {pending ? "Drawing questions…" : "Retry with new questions"}
            </Button>
            {result.passed ? (
              <Button asChild size="lg" className="px-4">
                <Link href={`/topics/${slug}?tab=notes`} scroll={false}>
                  <NotebookPen aria-hidden data-icon="inline-start" />
                  Write notes
                </Link>
              </Button>
            ) : (
              <Button asChild size="lg" variant="outline" className="px-4">
                <Link href={`/topics/${slug}`} scroll={false}>
                  Back to the lesson
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
      {errorBox}

      {missed.length > 0 ? (
        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Questions to review ({missed.length})</h3>
          <ol className="space-y-3">
            {missed.map(({ question, feedback, number }) => (
              <li key={number} className="space-y-2 rounded-2xl bg-card p-5 text-sm shadow-soft ring-1 ring-foreground/10">
                <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">Question {number}</p>
                <QuizMarkdown source={question.prompt} className="font-medium" />
                <p className="flex items-start gap-1.5 text-destructive">
                  <X aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-medium">Your answer: </span>
                    <QuizMarkdown inline source={formatAnswer(question, feedback!.answer)} />
                  </span>
                </p>
                <p className="flex items-start gap-1.5 text-[#4f6b45]">
                  <Check aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span>
                    <span className="font-medium">Correct answer: </span>
                    <QuizMarkdown inline source={formatAnswer(question, feedback!.correctAnswer)} />
                    {feedback!.tolerance ? ` (± ${feedback!.tolerance})` : null}
                  </span>
                </p>
                <QuizMarkdown source={feedback!.explanation} className="text-muted-foreground" />
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <p className="text-center text-sm text-muted-foreground">Every answer was correct.</p>
      )}
    </section>
  );
}

/** The line under a review quiz's score: what happens next. */
function reviewMessage(result: QuizScore, outcome: ReviewOutcome | null): string {
  if (!outcome) {
    return result.passed ? "Review passed." : `You needed ${passMark(result.total)} correct to pass.`;
  }
  if (outcome.mastered) return `You passed all ${REVIEW_STAGES} reviews. This topic is mastered.`;
  const when = outcome.nextDueAt ? formatShortDate(new Date(outcome.nextDueAt)) : "";
  return outcome.passed
    ? `Well done! Review ${outcome.nextStage} of ${REVIEW_STAGES} is due on ${when}.`
    : `You needed ${passMark(result.total)} correct. This review comes back on ${when}; re-read the lesson before then.`;
}
