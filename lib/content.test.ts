import { describe, expect, it } from "vitest";

import {
  contentBaseName,
  mergeTopics,
  parseQuestionBank,
  parseTopicsMarkdown,
  placeholderSections,
  slugify,
  splitLessonSections,
  type TopicManifestEntry,
  type TopicOutline,
} from "./content";

describe("slugify / contentBaseName", () => {
  it("makes kebab-case slugs", () => {
    expect(slugify("Overview and key terms")).toBe("overview-and-key-terms");
    expect(slugify("Relational algebra & SQL (part 1)")).toBe("relational-algebra-sql-part-1");
    expect(slugify("  Café — Ünïcode!  ")).toBe("cafe-unicode");
    expect(slugify("σ π ⋈")).toBe("");
  });

  it("pads the topic number to two digits", () => {
    expect(contentBaseName(4, "least-squares")).toBe("04-least-squares");
    expect(contentBaseName(22, "responsibility-centers")).toBe("22-responsibility-centers");
  });
});

describe("parseTopicsMarkdown", () => {
  const md = [
    "# Questions for the final examination",
    "",
    "**Business Informatics BSc**",
    "",
    "## Informatics and Natural Science",
    "",
    "1. Tasks of a DBMS.",
    "Relational algebra.",
    "",
    "2. ER model.",
    "",
    "## Human and Economic Knowledge",
    "",
    "13. Present value of money.",
  ].join("\n");

  it("reads numbers, categories and multi-line summaries", () => {
    expect(parseTopicsMarkdown(md)).toEqual([
      { number: 1, category: "INFORMATICS", summary: "Tasks of a DBMS. Relational algebra." },
      { number: 2, category: "INFORMATICS", summary: "ER model." },
      { number: 13, category: "ECONOMICS", summary: "Present value of money." },
    ]);
  });

  it("rejects an item outside a category heading", () => {
    expect(() => parseTopicsMarkdown("1. Orphan item")).toThrow(/not under a category/);
  });
});

describe("mergeTopics", () => {
  const outlines: TopicOutline[] = Array.from({ length: 22 }, (_, i) => ({
    number: i + 1,
    category: i < 12 ? "INFORMATICS" : "ECONOMICS",
    summary: `Summary ${i + 1}`,
  }));
  const manifest: TopicManifestEntry[] = Array.from({ length: 22 }, (_, i) => ({
    number: 22 - i,
    slug: `topic-${22 - i}`,
    title: `Topic ${22 - i}`,
    estimatedMinutes: 90,
  }));

  it("joins by number and sorts by number", () => {
    const merged = mergeTopics(manifest, outlines);
    expect(merged).toHaveLength(22);
    expect(merged[0]).toEqual({
      number: 1,
      slug: "topic-1",
      title: "Topic 1",
      estimatedMinutes: 90,
      category: "INFORMATICS",
      summary: "Summary 1",
    });
    expect(merged[21].category).toBe("ECONOMICS");
  });

  it("requires all 22 topics on both sides", () => {
    // The fixture manifest is listed 22 → 1, so slice(1) drops topic 22.
    expect(() => mergeTopics(manifest.slice(1), outlines)).toThrow(/content\/topics.json.*missing: 22$/);
    expect(() => mergeTopics(manifest.slice(0, 21), outlines)).toThrow(/content\/topics.json.*missing: 1$/);
    expect(() => mergeTopics(manifest, outlines.slice(0, 21))).toThrow(/topics.md.*missing: 22$/);
  });
});

describe("splitLessonSections", () => {
  it("splits on ## headings, drops the # title and keeps ### inside sections", () => {
    const md = [
      "# Topic 1: Databases",
      "",
      "## Overview and key terms",
      "A relation is a set of tuples.",
      "",
      "### Keys",
      "Super key ⊇ key.",
      "",
      "## Relational algebra ##",
      "σ selects rows.",
    ].join("\n");
    expect(splitLessonSections(md)).toEqual([
      {
        slug: "overview-and-key-terms",
        order: 1,
        title: "Overview and key terms",
        markdown: "A relation is a set of tuples.\n\n### Keys\nSuper key ⊇ key.",
      },
      { slug: "relational-algebra", order: 2, title: "Relational algebra", markdown: "σ selects rows." },
    ]);
  });

  it("ignores ## lines inside fenced code blocks", () => {
    const md = [
      "## SQL",
      "```sql",
      "## not a heading",
      "SELECT 1;",
      "```",
      "~~~~",
      "## still code",
      "~~~",
      "~~~~",
      "## Next",
      "text",
    ].join("\n");
    const sections = splitLessonSections(md);
    expect(sections.map((s) => s.title)).toEqual(["SQL", "Next"]);
    expect(sections[0].markdown).toContain("## not a heading");
    expect(sections[0].markdown).toContain("## still code");
  });

  it("turns text before the first ## into an Introduction section", () => {
    const sections = splitLessonSections("# Title\n\nSome intro.\n\n## First\nbody");
    expect(sections.map((s) => [s.slug, s.order])).toEqual([
      ["introduction", 1],
      ["first", 2],
    ]);
    expect(sections[0].markdown).toBe("Some intro.");
  });

  it("makes duplicate slugs unique and falls back when a title has no slug", () => {
    const sections = splitLessonSections("## Example\na\n## Example\nb\n## σ\nc");
    expect(sections.map((s) => s.slug)).toEqual(["example", "example-2", "section-3"]);
  });

  it("returns nothing for an empty lesson and handles CRLF", () => {
    expect(splitLessonSections("")).toEqual([]);
    expect(splitLessonSections("# Only a title\n")).toEqual([]);
    expect(splitLessonSections("## A\r\nx\r\n## B\r\ny").map((s) => s.markdown)).toEqual(["x", "y"]);
  });
});

describe("placeholderSections", () => {
  it("gives one section quoting the exam question", () => {
    const [section, ...rest] = placeholderSections({ number: 3, title: "Data in the SDLC", summary: "Tasks of DBAs." });
    expect(rest).toEqual([]);
    expect(section.slug).toBe("coming-soon");
    expect(section.order).toBe(1);
    expect(section.markdown).toContain("Topic 3: Data in the SDLC");
    expect(section.markdown).toContain("> Tasks of DBAs.");
  });
});

describe("parseQuestionBank", () => {
  const valid = {
    topic: 4,
    questions: [
      { id: "s1", type: "SINGLE", prompt: "Pick", options: ["a", "b"], answer: 1, explanation: "b" },
      { id: "m1", type: "MULTI", prompt: "Pick", options: ["a", "b", "c"], answer: [2, 0], explanation: "a, c" },
      { id: "t1", type: "TRUE_FALSE", prompt: "True?", answer: false, explanation: "no", difficulty: 1 },
      { id: "n1", type: "NUMERIC", prompt: "PV?", answer: 909.09, tolerance: 0.01, explanation: "1000/1.1" },
      { id: "n2", type: "NUMERIC", prompt: "2+2", answer: 4, explanation: "exact" },
    ],
  };

  it("normalizes every question type", () => {
    expect(parseQuestionBank(valid, 4)).toEqual([
      { key: "s1", type: "SINGLE", prompt: "Pick", options: ["a", "b"], answer: 1, tolerance: null, explanation: "b", difficulty: 2 },
      { key: "m1", type: "MULTI", prompt: "Pick", options: ["a", "b", "c"], answer: [0, 2], tolerance: null, explanation: "a, c", difficulty: 2 },
      { key: "t1", type: "TRUE_FALSE", prompt: "True?", options: null, answer: false, tolerance: null, explanation: "no", difficulty: 1 },
      { key: "n1", type: "NUMERIC", prompt: "PV?", options: null, answer: 909.09, tolerance: 0.01, explanation: "1000/1.1", difficulty: 2 },
      { key: "n2", type: "NUMERIC", prompt: "2+2", options: null, answer: 4, tolerance: 0, explanation: "exact", difficulty: 2 },
    ]);
  });

  it("rejects a bank for another topic", () => {
    expect(() => parseQuestionBank(valid, 5, "05-x.json")).toThrow(/05-x.json says topic 4 but belongs to topic 5/);
  });

  it.each([
    ["missing explanation", { id: "a", type: "TRUE_FALSE", prompt: "?", answer: true }],
    ["empty explanation", { id: "a", type: "TRUE_FALSE", prompt: "?", answer: true, explanation: "" }],
    ["SINGLE index out of range", { id: "a", type: "SINGLE", prompt: "?", options: ["x", "y"], answer: 2, explanation: "e" }],
    ["SINGLE with one option", { id: "a", type: "SINGLE", prompt: "?", options: ["x"], answer: 0, explanation: "e" }],
    ["MULTI with no answers", { id: "a", type: "MULTI", prompt: "?", options: ["x", "y"], answer: [], explanation: "e" }],
    ["MULTI duplicate index", { id: "a", type: "MULTI", prompt: "?", options: ["x", "y"], answer: [1, 1], explanation: "e" }],
    ["MULTI index out of range", { id: "a", type: "MULTI", prompt: "?", options: ["x", "y"], answer: [0, 3], explanation: "e" }],
    ["TRUE_FALSE with a string answer", { id: "a", type: "TRUE_FALSE", prompt: "?", answer: "true", explanation: "e" }],
    ["NUMERIC negative tolerance", { id: "a", type: "NUMERIC", prompt: "?", answer: 1, tolerance: -1, explanation: "e" }],
    ["unknown type", { id: "a", type: "ESSAY", prompt: "?", answer: "x", explanation: "e" }],
    ["bad id", { id: "a b", type: "TRUE_FALSE", prompt: "?", answer: true, explanation: "e" }],
  ])("rejects %s", (_, question) => {
    expect(() => parseQuestionBank({ topic: 1, questions: [question] }, 1)).toThrow(/is invalid/);
  });

  it("rejects duplicate question ids", () => {
    const q = { id: "dup", type: "TRUE_FALSE", prompt: "?", answer: true, explanation: "e" };
    expect(() => parseQuestionBank({ topic: 1, questions: [q, q] }, 1)).toThrow(/duplicate question id "dup"/);
  });
});
