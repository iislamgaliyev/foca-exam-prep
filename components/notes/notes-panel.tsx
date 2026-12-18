"use client";

import { Check, CircleAlert, Eye, ListPlus, LoaderCircle, Pencil, X } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { useLearnProgress } from "@/components/lesson/learn-progress";
import { QuizMarkdown } from "@/components/quiz/quiz-markdown";
import { Button } from "@/components/ui/button";
import { formatTime } from "@/lib/format";
import {
  NOTE_FIELDS,
  NOTE_KEYS,
  NOTE_MAX_LENGTH,
  appendMistakes,
  formatMistakes,
  missingMistakes,
  type NoteKey,
  type QuizMistake,
} from "@/lib/notes";
import { cn } from "@/lib/utils";

import type { NotesDraft } from "./use-notes-draft";

/**
 * The Learn view's Notes tab: three Markdown notes with autosave and a
 * preview. The questions missed in the latest practice quiz pre-fill an empty
 * "My mistakes" note, and can be added to a non-empty one.
 */
export function NotesPanel({ mistakes }: { mistakes: QuizMistake[] }) {
  const { notes, notesComplete } = useLearnProgress();
  const { prefill } = notes;
  const [prefilledCount, setPrefilledCount] = useState(0);

  useEffect(() => {
    if (mistakes.length > 0 && prefill("mistakes", formatMistakes(mistakes))) setPrefilledCount(mistakes.length);
  }, [mistakes, prefill]);

  const filled = NOTE_KEYS.filter((key) => notes.saved[key].trim()).length;

  return (
    <section aria-labelledby="notes-title" className="mx-auto max-w-3xl space-y-5">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-1">
          <h2 id="notes-title" className="text-xl font-semibold">
            Your notes
          </h2>
          <p className="text-sm text-muted-foreground">
            {notesComplete
              ? "All three notes are written. Keep adding to them as you review."
              : `Write all three notes to finish step 3 (${filled}/3 so far). Markdown and formulas ($…$) work.`}
          </p>
        </div>
        <SaveStatus notes={notes} />
      </div>

      {notes.error ? (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
        >
          <CircleAlert aria-hidden className="size-4 shrink-0" />
          <span className="flex-1">{notes.error}</span>
          <Button size="sm" variant="outline" onClick={notes.saveNow}>
            Try again
          </Button>
        </div>
      ) : null}

      {prefilledCount > 0 ? (
        <p role="status" className="flex items-start gap-2 rounded-lg bg-accent/60 px-3 py-2 text-sm">
          <ListPlus aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span className="flex-1">
            “My mistakes” starts with the {prefilledCount === 1 ? "question" : `${prefilledCount} questions`} you missed
            in your last quiz. Add why you got {prefilledCount === 1 ? "it" : "them"} wrong.
          </span>
          <button
            type="button"
            onClick={() => setPrefilledCount(0)}
            aria-label="Dismiss"
            className="rounded p-0.5 hover:bg-foreground/5"
          >
            <X aria-hidden className="size-4" />
          </button>
        </p>
      ) : null}

      {NOTE_KEYS.map((key) => (
        <NoteEditor key={key} field={key} notes={notes} mistakes={key === "mistakes" ? mistakes : []} />
      ))}
    </section>
  );
}

function SaveStatus({ notes }: { notes: NotesDraft }) {
  const { status, savedAt } = notes;
  return (
    <p aria-live="polite" className="flex items-center gap-1.5 text-sm text-muted-foreground" data-status={status}>
      {status === "saving" ? (
        <>
          <LoaderCircle aria-hidden className="size-4 animate-spin" /> Saving…
        </>
      ) : status === "unsaved" ? (
        <>
          <Pencil aria-hidden className="size-4" /> Unsaved changes
        </>
      ) : status === "error" ? (
        <>
          <CircleAlert aria-hidden className="size-4 text-destructive" /> Not saved
        </>
      ) : (
        <>
          <Check aria-hidden className="size-4 text-success" />
          {savedAt ? `Saved at ${formatTime(savedAt)}` : "All changes saved"}
        </>
      )}
    </p>
  );
}

function NoteEditor({ field, notes, mistakes }: { field: NoteKey; notes: NotesDraft; mistakes: QuizMistake[] }) {
  const id = useId();
  const [preview, setPreview] = useState(false);
  const { label, hint, placeholder } = NOTE_FIELDS[field];
  const value = notes.values[field];
  const done = notes.saved[field].trim().length > 0;
  const missing = value.trim() ? missingMistakes(value, mistakes) : [];

  return (
    <div className="rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10" data-note={field}>
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <label htmlFor={`${id}-text`} className="flex items-center gap-2 font-heading text-lg font-semibold">
            <span
              className={cn(
                "flex size-5 items-center justify-center rounded-full",
                done ? "bg-success text-success-foreground" : "bg-muted",
              )}
            >
              {done ? <Check aria-hidden className="size-3" strokeWidth={3} /> : null}
            </span>
            {label}
            <span className="sr-only">{done ? " (written)" : " (empty)"}</span>
          </label>
          <p id={`${id}-hint`} className="text-sm text-muted-foreground">
            {hint}
          </p>
        </div>
        <div
          role="group"
          aria-label={`${label}: write or preview`}
          className="inline-flex gap-1 rounded-lg bg-secondary p-1"
        >
          {[
            { on: false, text: "Write", Icon: Pencil },
            { on: true, text: "Preview", Icon: Eye },
          ].map(({ on, text, Icon }) => (
            <button
              key={text}
              type="button"
              aria-pressed={preview === on}
              onClick={() => setPreview(on)}
              className={cn(
                "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                preview === on ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon aria-hidden className="size-3.5" />
              {text}
            </button>
          ))}
        </div>
      </div>

      {preview ? (
        <div className="min-h-40 rounded-lg border border-input bg-background/40 px-3 py-2 text-sm leading-relaxed">
          {value.trim() ? (
            <QuizMarkdown source={value} className="notes-preview" />
          ) : (
            <p className="text-muted-foreground">Nothing to preview yet.</p>
          )}
        </div>
      ) : (
        <textarea
          id={`${id}-text`}
          value={value}
          onChange={(event) => notes.setField(field, event.target.value)}
          onBlur={notes.saveNow}
          onKeyDown={(event) => {
            if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
              event.preventDefault();
              notes.saveNow();
            }
          }}
          aria-describedby={`${id}-hint`}
          maxLength={NOTE_MAX_LENGTH}
          placeholder={placeholder}
          rows={7}
          spellCheck
          className="block min-h-40 w-full resize-y rounded-lg border border-input bg-background/40 px-3 py-2 font-mono text-sm leading-relaxed transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      )}

      {missing.length > 0 && !preview ? (
        <Button
          variant="outline"
          size="sm"
          className="mt-3"
          onClick={() => notes.setField(field, appendMistakes(value, mistakes))}
        >
          <ListPlus aria-hidden data-icon="inline-start" />
          Add {missing.length === 1 ? "the question" : `${missing.length} questions`} missed in your last quiz
        </Button>
      ) : null}
    </div>
  );
}
