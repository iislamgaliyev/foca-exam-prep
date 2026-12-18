"use client";

import { ArrowRight, Check, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatAnswer, parseNumberInput, type PublicQuestion, type QuizAnswer, type QuizFeedback } from "@/lib/quiz";
import { cn } from "@/lib/utils";

import { QuizMarkdown } from "./quiz-markdown";

const TRUE_FALSE_OPTIONS = ["True", "False"];
const TYPE_HINT: Record<PublicQuestion["type"], string> = {
  SINGLE: "Choose one answer.",
  MULTI: "Select all that apply.",
  TRUE_FALSE: "True or false?",
  NUMERIC: "Type a number. Use a dot or a comma for decimals.",
};

/** The options shown for a choice question (True/False are options 0 and 1). */
export function choiceOptions(question: Pick<PublicQuestion, "type" | "options">): string[] {
  return question.type === "TRUE_FALSE" ? TRUE_FALSE_OPTIONS : (question.options ?? []);
}

/** Option indexes an answer selects (True = 0, False = 1). */
export function selectedIndexes(type: PublicQuestion["type"], answer: QuizAnswer): number[] {
  if (type === "TRUE_FALSE") return [answer === true ? 0 : 1];
  if (Array.isArray(answer)) return answer;
  return typeof answer === "number" ? [answer] : [];
}

function draftAnswer(question: PublicQuestion, selected: number[], text: string): QuizAnswer | null {
  switch (question.type) {
    case "SINGLE":
      return selected.length === 1 ? selected[0] : null;
    case "MULTI":
      return selected.length > 0 ? [...selected].sort((a, b) => a - b) : null;
    case "TRUE_FALSE":
      return selected.length === 1 ? selected[0] === 0 : null;
    case "NUMERIC":
      return parseNumberInput(text);
  }
}

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return true;
  return target.tagName === "INPUT" && !["radio", "checkbox"].includes((target as HTMLInputElement).type);
}

/**
 * One quiz question: the answer controls, "Check answer", then the feedback
 * (correct options, explanation) and "Next". Keyboard: Tab/arrows move
 * between options, Space selects, number keys 1–9 pick an option, Enter
 * checks the answer and then moves on.
 */
export function QuizQuestion({
  question,
  position,
  total,
  feedback,
  pending,
  isLast,
  onSubmit,
  onNext,
}: {
  question: PublicQuestion;
  position: number;
  total: number;
  feedback: QuizFeedback | null;
  pending: boolean;
  isLast: boolean;
  onSubmit: (answer: QuizAnswer) => void;
  onNext: () => void;
}) {
  const [selected, setSelected] = useState<number[]>([]);
  const [text, setText] = useState("");
  const [touched, setTouched] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);
  const baseId = useId();

  const options = choiceOptions(question);
  const answered = feedback !== null;
  const answer = draftAnswer(question, selected, text);
  const canSubmit = !answered && !pending && answer !== null;

  // Move focus to the new question, and to "Next" once the feedback is shown.
  useEffect(() => {
    (numberRef.current ?? headingRef.current)?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    if (answered) nextRef.current?.focus({ preventScroll: true });
  }, [answered]);

  const toggle = (index: number) => {
    if (answered || pending) return;
    if (question.type === "MULTI") {
      setSelected((prev) => (prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]));
    } else {
      setSelected([index]);
    }
  };

  const submit = () => {
    if (canSubmit) onSubmit(answer);
    else setTouched(true);
  };

  // Shortcuts: 1–9 pick an option, Enter checks the answer or goes on.
  const stateRef = useRef({ answered, options, submit, toggle, onNext, pending });
  stateRef.current = { answered, options, submit, toggle, onNext, pending };
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const s = stateRef.current;
      const target = event.target;
      if (/^[1-9]$/.test(event.key) && !isTyping(target)) {
        const index = Number(event.key) - 1;
        if (index < s.options.length) {
          event.preventDefault();
          s.toggle(index);
        }
        return;
      }
      if (event.key !== "Enter" || s.pending) return;
      // Buttons and form fields handle Enter themselves.
      if (target instanceof HTMLElement && (target.tagName === "BUTTON" || target.tagName === "A" || isTyping(target))) {
        return;
      }
      event.preventDefault();
      if (s.answered) s.onNext();
      else s.submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const correctSet = new Set(feedback ? selectedIndexes(question.type, feedback.correctAnswer) : []);
  const givenSet = new Set(feedback ? selectedIndexes(question.type, feedback.answer) : selected);
  const numericInvalid = question.type === "NUMERIC" && text.trim() !== "" && answer === null;

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (answered) onNext();
        else submit();
      }}
      aria-busy={pending || undefined}
      className="space-y-5 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10 sm:p-7"
    >
      <div className="space-y-2">
        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Question {position + 1} of {total}
        </p>
        <h2 ref={headingRef} tabIndex={-1} id={`${baseId}-prompt`} className="text-lg leading-snug font-semibold outline-none sm:text-xl">
          <QuizMarkdown source={question.prompt} />
        </h2>
        <p className="text-sm text-muted-foreground">{TYPE_HINT[question.type]}</p>
      </div>

      {question.type === "NUMERIC" ? (
        <div className="space-y-2">
          <label htmlFor={`${baseId}-number`} className="text-sm font-medium">
            Your answer
          </label>
          <Input
            id={`${baseId}-number`}
            inputMode="decimal"
            ref={numberRef}
            autoComplete="off"
            value={answered ? formatAnswer(question, feedback.answer) : text}
            onChange={(event) => setText(event.target.value)}
            readOnly={answered}
            aria-invalid={numericInvalid || (touched && answer === null) || undefined}
            aria-describedby={numericInvalid ? `${baseId}-number-error` : undefined}
            className={cn(
              "h-11 max-w-xs text-base tabular-nums",
              answered && (feedback.correct ? "border-success ring-2 ring-success/30" : "border-destructive ring-2 ring-destructive/20"),
            )}
          />
          {numericInvalid ? (
            <p id={`${baseId}-number-error`} className="text-sm text-destructive">
              That isn&apos;t a number.
            </p>
          ) : null}
        </div>
      ) : (
        <fieldset className="space-y-2" aria-labelledby={`${baseId}-prompt`}>
          {options.map((option, index) => {
            const inputType = question.type === "MULTI" ? "checkbox" : "radio";
            const isCorrect = correctSet.has(index);
            const isGiven = givenSet.has(index);
            const state = !answered ? null : isCorrect ? "correct" : isGiven ? "wrong" : null;
            return (
              <label
                key={index}
                data-state={state ?? undefined}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-xl px-4 py-3 ring-1 transition-colors",
                  "has-focus-visible:ring-2 has-focus-visible:ring-ring",
                  !answered && (isGiven ? "bg-accent/60 ring-primary/50" : "bg-background ring-border hover:bg-muted/60"),
                  state === "correct" && "bg-success-soft ring-success/60",
                  state === "wrong" && "bg-destructive/10 ring-destructive/40",
                  answered && !state && "bg-background opacity-70 ring-border",
                  answered && "cursor-default",
                )}
              >
                <input
                  type={inputType}
                  name={`${baseId}-option`}
                  value={index}
                  checked={isGiven}
                  disabled={answered || pending}
                  onChange={() => toggle(index)}
                  className="mt-1 size-4 shrink-0 accent-primary"
                />
                <span className="flex min-w-6 shrink-0 justify-center rounded-md bg-muted px-1.5 text-xs leading-6 font-semibold text-muted-foreground">
                  {index + 1}
                </span>
                <span className="min-w-0 flex-1 leading-6">
                  <QuizMarkdown source={option} inline />
                </span>
                {state === "correct" ? <Check aria-label="Correct option" className="mt-1 size-4 shrink-0 text-[#4f6b45]" /> : null}
                {state === "wrong" ? <X aria-label="Your wrong choice" className="mt-1 size-4 shrink-0 text-destructive" /> : null}
              </label>
            );
          })}
        </fieldset>
      )}

      {touched && !answered && answer === null && !numericInvalid ? (
        <p className="text-sm text-muted-foreground">
          {question.type === "NUMERIC" ? "Type your answer first." : "Pick an answer first."}
        </p>
      ) : null}

      {feedback ? (
        <div
          role="status"
          className={cn(
            "space-y-2 rounded-xl px-4 py-3 text-sm",
            feedback.correct ? "bg-success-soft text-[#3f5737]" : "bg-destructive/10 text-foreground",
          )}
        >
          <p className={cn("flex items-center gap-2 font-semibold", !feedback.correct && "text-destructive")}>
            {feedback.correct ? <Check aria-hidden className="size-4" /> : <X aria-hidden className="size-4" />}
            {feedback.correct ? "Correct" : "Not quite"}
          </p>
          {!feedback.correct ? (
            <p>
              <span className="font-medium">Correct answer: </span>
              <QuizMarkdown inline source={formatAnswer(question, feedback.correctAnswer)} />
              {feedback.tolerance ? <span className="text-muted-foreground"> (± {feedback.tolerance})</span> : null}
            </p>
          ) : null}
          <QuizMarkdown source={feedback.explanation} className="text-foreground/85" />
        </div>
      ) : null}

      <div className="flex items-center justify-end gap-4">
        <p className="mr-auto hidden text-xs text-muted-foreground sm:block" data-testid="quiz-shortcuts">
          {question.type === "NUMERIC" ? null : (
            <>
              <kbd className="rounded border border-border bg-muted px-1.5 font-sans">1</kbd>–
              <kbd className="rounded border border-border bg-muted px-1.5 font-sans">{Math.min(9, options.length)}</kbd> choose ·{" "}
            </>
          )}
          <kbd className="rounded border border-border bg-muted px-1.5 font-sans">Enter</kbd> {answered ? "next" : "check"}
        </p>
        {answered ? (
          <Button ref={nextRef} type="submit" size="lg" className="px-4">
            {isLast ? "See results" : "Next question"}
            <ArrowRight aria-hidden data-icon="inline-end" />
          </Button>
        ) : (
          <Button type="submit" size="lg" disabled={pending} className="px-4">
            {pending ? "Checking…" : "Check answer"}
          </Button>
        )}
      </div>
    </form>
  );
}
