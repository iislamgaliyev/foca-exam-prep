import { describe, expect, it } from "vitest";

import {
  MAX_ANSWER_GAP_SECONDS,
  QUIZ_SIZE,
  formatAnswer,
  gradeAnswer,
  isPassingScore,
  parseAnswer,
  parseNumberInput,
  passMark,
  quizDurationSeconds,
  quizResponsesSchema,
  sampleQuestions,
  scoreResponses,
  type GradableQuestion,
} from "./quiz";

/** A deterministic [0, 1) generator (mulberry32). */
function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const bank = Array.from({ length: 35 }, (_, i) => `q${i + 1}`);

describe("sampleQuestions", () => {
  it("draws 20 distinct questions from the bank by default", () => {
    const drawn = sampleQuestions(bank);
    expect(drawn).toHaveLength(QUIZ_SIZE);
    expect(new Set(drawn).size).toBe(QUIZ_SIZE);
    for (const q of drawn) expect(bank).toContain(q);
  });

  it("returns the whole bank, shuffled, when it has fewer questions", () => {
    const small = bank.slice(0, 7);
    const drawn = sampleQuestions(small, 20, seeded(1));
    expect(drawn).toHaveLength(7);
    expect([...drawn].sort()).toEqual([...small].sort());
  });

  it("handles an empty bank and odd counts", () => {
    expect(sampleQuestions([], 20)).toEqual([]);
    expect(sampleQuestions(bank, 0)).toEqual([]);
    expect(sampleQuestions(bank, -3)).toEqual([]);
  });

  it("doesn't change the input", () => {
    const copy = [...bank];
    sampleQuestions(bank, 20, seeded(2));
    expect(bank).toEqual(copy);
  });

  it("is reproducible with the same random source and varies with another", () => {
    expect(sampleQuestions(bank, 20, seeded(7))).toEqual(sampleQuestions(bank, 20, seeded(7)));
    expect(sampleQuestions(bank, 20, seeded(7))).not.toEqual(sampleQuestions(bank, 20, seeded(8)));
  });

  it("works with a random source at the edges of [0, 1)", () => {
    expect(new Set(sampleQuestions(bank, 20, () => 0)).size).toBe(20);
    expect(new Set(sampleQuestions(bank, 20, () => 0.999999)).size).toBe(20);
  });

  it("gives every question a fair chance of being drawn", () => {
    const counts = new Map<string, number>();
    const random = seeded(42);
    const runs = 4000;
    for (let i = 0; i < runs; i++) {
      for (const q of sampleQuestions(bank, 20, random)) counts.set(q, (counts.get(q) ?? 0) + 1);
    }
    const expected = (runs * 20) / bank.length; // ≈ 2286
    for (const q of bank) expect(Math.abs((counts.get(q) ?? 0) - expected) / expected).toBeLessThan(0.08);
  });
});

const single: GradableQuestion = { type: "SINGLE", options: ["a", "b", "c"], answer: 1, tolerance: null };
const multi: GradableQuestion = { type: "MULTI", options: ["a", "b", "c", "d"], answer: [0, 2], tolerance: null };
const trueFalse: GradableQuestion = { type: "TRUE_FALSE", options: null, answer: false, tolerance: null };
const numeric: GradableQuestion = { type: "NUMERIC", options: null, answer: 1157.63, tolerance: 0.5 };

describe("parseAnswer", () => {
  it("accepts an option index in range for SINGLE", () => {
    expect(parseAnswer(single, 0)).toBe(0);
    expect(parseAnswer(single, 2)).toBe(2);
    for (const bad of [3, -1, 1.5, "1", true, [1], null, undefined]) expect(parseAnswer(single, bad)).toBeNull();
  });

  it("accepts a non-empty set of distinct indexes for MULTI, sorted", () => {
    expect(parseAnswer(multi, [2, 0])).toEqual([0, 2]);
    expect(parseAnswer(multi, [3])).toEqual([3]);
    for (const bad of [[], [0, 0], [4], [-1], [0.5], 1, "0,2", true]) expect(parseAnswer(multi, bad)).toBeNull();
  });

  it("accepts a boolean for TRUE_FALSE", () => {
    expect(parseAnswer(trueFalse, true)).toBe(true);
    expect(parseAnswer(trueFalse, false)).toBe(false);
    for (const bad of [0, 1, "true", null]) expect(parseAnswer(trueFalse, bad)).toBeNull();
  });

  it("accepts a finite number for NUMERIC", () => {
    expect(parseAnswer(numeric, -2.5)).toBe(-2.5);
    expect(parseAnswer(numeric, 0)).toBe(0);
    for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, "12", true, [1]]) expect(parseAnswer(numeric, bad)).toBeNull();
  });
});

describe("gradeAnswer", () => {
  it("SINGLE: only the right option", () => {
    expect(gradeAnswer(single, 1)).toBe(true);
    expect(gradeAnswer(single, 0)).toBe(false);
  });

  it("MULTI: exactly the right set, in any order, no partial credit", () => {
    expect(gradeAnswer(multi, [0, 2])).toBe(true);
    expect(gradeAnswer(multi, [2, 0])).toBe(true);
    expect(gradeAnswer(multi, [0])).toBe(false);
    expect(gradeAnswer(multi, [0, 2, 3])).toBe(false);
    expect(gradeAnswer(multi, [1, 3])).toBe(false);
  });

  it("TRUE_FALSE", () => {
    expect(gradeAnswer(trueFalse, false)).toBe(true);
    expect(gradeAnswer(trueFalse, true)).toBe(false);
  });

  it("NUMERIC: within the tolerance, inclusive", () => {
    expect(gradeAnswer(numeric, 1157.63)).toBe(true);
    expect(gradeAnswer(numeric, 1158.13)).toBe(true); // exactly +0.5
    expect(gradeAnswer(numeric, 1157.13)).toBe(true); // exactly −0.5
    expect(gradeAnswer(numeric, 1158.14)).toBe(false);
    expect(gradeAnswer(numeric, 1157.1)).toBe(false);
  });

  it("NUMERIC: no tolerance means exact, allowing only floating-point rounding", () => {
    const exact: GradableQuestion = { type: "NUMERIC", options: null, answer: 0.3, tolerance: null };
    expect(gradeAnswer(exact, 0.1 + 0.2)).toBe(true);
    expect(gradeAnswer(exact, 0.3001)).toBe(false);
    expect(gradeAnswer({ ...exact, answer: -4, tolerance: 0 }, -4)).toBe(true);
    expect(gradeAnswer({ ...exact, answer: -4, tolerance: 0 }, 4)).toBe(false);
  });

  it("an answer of the wrong shape is wrong, not an error", () => {
    expect(gradeAnswer(single, [1])).toBe(false);
    expect(gradeAnswer(multi, 0)).toBe(false);
    expect(gradeAnswer(trueFalse, 0)).toBe(false);
    expect(gradeAnswer(numeric, true)).toBe(false);
    expect(gradeAnswer(numeric, Number.NaN)).toBe(false);
  });
});

describe("pass mark", () => {
  it("needs 16 of 20 (80%)", () => {
    expect(passMark(20)).toBe(16);
    expect(isPassingScore(16, 20)).toBe(true);
    expect(isPassingScore(15, 20)).toBe(false);
    expect(isPassingScore(20, 20)).toBe(true);
  });

  it("rounds the required count up for smaller quizzes", () => {
    expect(passMark(7)).toBe(6); // 5.6 → 6
    expect(isPassingScore(5, 7)).toBe(false);
    expect(isPassingScore(6, 7)).toBe(true);
    expect(passMark(5)).toBe(4);
    expect(isPassingScore(4, 5)).toBe(true);
  });

  it("never passes an empty quiz", () => {
    expect(isPassingScore(0, 0)).toBe(false);
  });

  it("scoreResponses counts the correct answers", () => {
    const responses = [true, true, false, true].map((correct) => ({ correct }));
    expect(scoreResponses(responses, 4)).toEqual({ score: 3, total: 4, passed: false });
    expect(scoreResponses([...responses, { correct: true }], 5)).toEqual({ score: 4, total: 5, passed: true });
  });
});

describe("quizDurationSeconds", () => {
  const t0 = new Date("2026-12-18T10:00:00Z");
  const at = (s: number) => new Date(t0.getTime() + s * 1000);

  it("adds the time to each answer", () => {
    expect(quizDurationSeconds(t0, [at(30), at(75), at(100)])).toBe(100);
  });

  it("caps each gap, so time away isn't counted", () => {
    expect(quizDurationSeconds(t0, [at(30), at(30 + 86_400), at(30 + 86_400 + 20)])).toBe(
      30 + MAX_ANSWER_GAP_SECONDS + 20,
    );
  });

  it("is 0 without answers and never negative", () => {
    expect(quizDurationSeconds(t0, [])).toBe(0);
    expect(quizDurationSeconds(t0, [at(-10), at(5)])).toBe(5);
  });
});

describe("parseNumberInput", () => {
  it("parses plain, signed and scientific numbers", () => {
    expect(parseNumberInput("42")).toBe(42);
    expect(parseNumberInput("-3.25")).toBe(-3.25);
    expect(parseNumberInput("+.5")).toBe(0.5);
    expect(parseNumberInput("7.")).toBe(7);
    expect(parseNumberInput("1.5e3")).toBe(1500);
    expect(parseNumberInput("\u22122")).toBe(-2); // Unicode minus sign
  });

  it("accepts a decimal comma and ignores spaces", () => {
    expect(parseNumberInput(" 12,5 ")).toBe(12.5);
    expect(parseNumberInput("1 157,63")).toBe(1157.63);
    expect(parseNumberInput("1\u00a0000")).toBe(1000);
  });

  it("treats commas as thousands separators when there is also a dot", () => {
    expect(parseNumberInput("1,234.5")).toBe(1234.5);
    expect(parseNumberInput("1,234,567.89")).toBe(1234567.89);
  });

  it("rejects anything else", () => {
    for (const bad of ["", " ", "abc", "1,2,3", "1.2.3", "12%", "--1", "1e", ".", "Infinity", "NaN", "0x10", "1e999"]) {
      expect(parseNumberInput(bad), bad).toBeNull();
    }
  });
});

describe("formatAnswer", () => {
  const q = { type: "MULTI" as const, options: ["Atomicity", "Consistency", "Isolation"] };
  it("shows option text, True/False and numbers", () => {
    expect(formatAnswer({ type: "SINGLE", options: ["x", "y"] }, 1)).toBe("y");
    expect(formatAnswer(q, [0, 2])).toBe("Atomicity; Isolation");
    expect(formatAnswer({ type: "TRUE_FALSE", options: null }, false)).toBe("False");
    expect(formatAnswer({ type: "NUMERIC", options: null }, 12.5)).toBe("12.5");
  });
});

describe("quizResponsesSchema", () => {
  it("accepts stored responses and rejects malformed JSON", () => {
    const ok = [{ questionId: "q1", answer: [0, 2], correct: true, answeredAt: "2026-12-18T10:00:00.000Z" }];
    expect(quizResponsesSchema.parse(ok)).toEqual(ok);
    expect(quizResponsesSchema.safeParse([{ questionId: "q1", answer: "x", correct: true, answeredAt: "" }]).success).toBe(
      false,
    );
    expect(quizResponsesSchema.safeParse({}).success).toBe(false);
  });
});
