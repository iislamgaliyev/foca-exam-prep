/**
 * Topic notes (pure; safe to import from client components).
 *
 * Every topic has three Markdown notes per user: "What I learnt", "Notes for
 * future" and "My mistakes". All three must be non-empty for the topic to
 * become Learnt (`notesComplete` in `lib/progress.ts`). The wrong answers of
 * the latest practice quiz are offered as a draft for "My mistakes".
 */
import { z } from "zod";

import type { NoteFields } from "./progress";

export type NoteKey = keyof NoteFields;

export const NOTE_KEYS: NoteKey[] = ["learned", "future", "mistakes"];

export const NOTE_FIELDS: Record<NoteKey, { label: string; hint: string; placeholder: string }> = {
  learned: {
    label: "What I learnt",
    hint: "The key ideas of this topic, in your own words.",
    placeholder: "- A relation is in 3NF when…",
  },
  future: {
    label: "Notes for future",
    hint: "What to look at again before the exam, tricks and things to remember.",
    placeholder: "- Re-check the formula for…",
  },
  mistakes: {
    label: "My mistakes",
    hint: "What you got wrong and why. Questions you missed in the quiz are added here.",
    placeholder: "- I mixed up…",
  },
};

/** Longest accepted note field, in characters. */
export const NOTE_MAX_LENGTH = 20_000;

/** How long typing must pause before the notes are saved. */
export const AUTOSAVE_DELAY_MS = 1000;

export const EMPTY_NOTES: NoteFields = { learned: "", future: "", mistakes: "" };

const field = z
  .string()
  .max(NOTE_MAX_LENGTH, `A note can be at most ${NOTE_MAX_LENGTH.toLocaleString("en-GB")} characters.`);
export const noteFieldsSchema = z.object({ learned: field, future: field, mistakes: field });

export function sameNotes(a: NoteFields, b: NoteFields): boolean {
  return NOTE_KEYS.every((key) => a[key] === b[key]);
}

// ---------------------------------------------------------------------------
// "My mistakes" draft from the latest quiz
// ---------------------------------------------------------------------------

/** A question answered wrongly, ready for display (answers already formatted as text). */
export interface QuizMistake {
  questionId: string;
  prompt: string;
  yourAnswer: string;
  correctAnswer: string;
}

/** Collapses line breaks and runs of spaces so a prompt fits on one list line. */
function oneLine(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function mistakeHeading(mistake: QuizMistake): string {
  return `- ${oneLine(mistake.prompt)}`;
}

/** One mistake as a Markdown list item with the given and the correct answer. */
export function formatMistake(mistake: QuizMistake): string {
  return [
    mistakeHeading(mistake),
    `  - My answer: ${oneLine(mistake.yourAnswer) || "(none)"}`,
    `  - Correct answer: ${oneLine(mistake.correctAnswer)}`,
  ].join("\n");
}

export function formatMistakes(mistakes: readonly QuizMistake[]): string {
  return mistakes.map(formatMistake).join("\n");
}

/** The mistakes whose question isn't in `text` yet (matched by its list line). */
export function missingMistakes(text: string, mistakes: readonly QuizMistake[]): QuizMistake[] {
  const lines = new Set(text.split("\n").map((line) => line.trimEnd()));
  return mistakes.filter((m) => !lines.has(mistakeHeading(m)));
}

/** `text` with the mistakes not already in it added at the end (unchanged if there are none). */
export function appendMistakes(text: string, mistakes: readonly QuizMistake[]): string {
  const missing = missingMistakes(text, mistakes);
  if (missing.length === 0) return text;
  const existing = text.trimEnd();
  return `${existing}${existing ? "\n\n" : ""}${formatMistakes(missing)}`;
}
