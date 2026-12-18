import { describe, expect, it } from "vitest";

import {
  NOTE_MAX_LENGTH,
  appendMistakes,
  formatMistake,
  formatMistakes,
  missingMistakes,
  noteFieldsSchema,
  sameNotes,
  type QuizMistake,
} from "./notes";

const keys: QuizMistake = {
  questionId: "q1",
  prompt: "Which key identifies\na row uniquely?",
  yourAnswer: "Foreign key",
  correctAnswer: "Primary key",
};
const npv: QuizMistake = {
  questionId: "q2",
  prompt: "NPV at $r = 10\\%$?",
  yourAnswer: "120",
  correctAnswer: "115.7 (± 0.5)",
};

describe("formatMistake", () => {
  it("puts the question on one list line with the given and the correct answer below", () => {
    expect(formatMistake(keys)).toBe(
      "- Which key identifies a row uniquely?\n  - My answer: Foreign key\n  - Correct answer: Primary key",
    );
  });

  it("joins several mistakes into one list", () => {
    expect(formatMistakes([keys, npv]).split("\n")).toHaveLength(6);
    expect(formatMistakes([])).toBe("");
  });
});

describe("missingMistakes / appendMistakes", () => {
  it("finds the mistakes that aren't in the note yet", () => {
    const text = `My own words.\n\n${formatMistake(keys)}`;
    expect(missingMistakes(text, [keys, npv])).toEqual([npv]);
    expect(missingMistakes("", [keys, npv])).toEqual([keys, npv]);
  });

  it("appends only the missing ones, after a blank line", () => {
    const text = `I confuse keys.\n\n${formatMistake(keys)}\n`;
    expect(appendMistakes(text, [keys, npv])).toBe(
      `I confuse keys.\n\n${formatMistake(keys)}\n\n${formatMistake(npv)}`,
    );
    expect(appendMistakes("", [npv])).toBe(formatMistake(npv));
  });

  it("leaves the note unchanged when every mistake is already there", () => {
    const text = formatMistakes([keys, npv]);
    expect(appendMistakes(text, [keys, npv])).toBe(text);
  });
});

describe("noteFieldsSchema / sameNotes", () => {
  it("accepts empty and long notes up to the limit", () => {
    expect(
      noteFieldsSchema.safeParse({ learned: "", future: "x", mistakes: "y".repeat(NOTE_MAX_LENGTH) }).success,
    ).toBe(true);
    expect(
      noteFieldsSchema.safeParse({ learned: "a".repeat(NOTE_MAX_LENGTH + 1), future: "", mistakes: "" }).success,
    ).toBe(false);
    expect(noteFieldsSchema.safeParse({ learned: "a", future: "b" }).success).toBe(false);
  });

  it("compares all three fields", () => {
    const a = { learned: "a", future: "b", mistakes: "c" };
    expect(sameNotes(a, { ...a })).toBe(true);
    expect(sameNotes(a, { ...a, mistakes: "c " })).toBe(false);
  });
});
