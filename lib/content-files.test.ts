// @vitest-environment node
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { loadContent } from "./content-files";

const repoRoot = path.resolve(__dirname, "..");

describe("loadContent (repository content)", () => {
  it("loads all 22 topics with titles, categories and at least one section each", () => {
    const { topics } = loadContent(repoRoot);
    expect(topics).toHaveLength(22);
    expect(topics.map((t) => t.number)).toEqual(Array.from({ length: 22 }, (_, i) => i + 1));
    expect(topics.filter((t) => t.category === "INFORMATICS").map((t) => t.number)).toEqual(
      Array.from({ length: 12 }, (_, i) => i + 1),
    );
    expect(new Set(topics.map((t) => t.slug)).size).toBe(22);
    for (const topic of topics) {
      expect(topic.title).not.toBe("");
      expect(topic.summary.length).toBeGreaterThan(10);
      expect(topic.sections.length).toBeGreaterThan(0);
    }
    expect(topics[0].summary).toMatch(/^Tasks and components of database management systems\./);
  });
});

describe("loadContent (fixture directory)", () => {
  let root: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), "foca-content-"));
    cpSync(path.join(repoRoot, "topics.md"), path.join(root, "topics.md"));
    mkdirSync(path.join(root, "content", "lessons"), { recursive: true });
    mkdirSync(path.join(root, "content", "quizzes"), { recursive: true });
    cpSync(path.join(repoRoot, "content", "topics.json"), path.join(root, "content", "topics.json"));
  });

  afterEach(() => rmSync(root, { recursive: true, force: true }));

  const write = (relative: string, content: string) => writeFileSync(path.join(root, relative), content);
  const question = (id: string) => ({ id, type: "TRUE_FALSE", prompt: `${id}?`, answer: true, explanation: "e" });

  it("uses placeholders when no lessons or quizzes exist", () => {
    const { topics, warnings } = loadContent(root);
    expect(warnings).toEqual([]);
    for (const topic of topics) {
      expect(topic.hasLesson).toBe(false);
      expect(topic.sections.map((s) => s.slug)).toEqual(["coming-soon"]);
      expect(topic.questions).toEqual([]);
    }
  });

  it("loads a lesson and quiz bank by NN-slug, warning when the bank is small", () => {
    write("content/lessons/04-least-squares-interpolation.md", "# T\n\n## Overview\nx\n\n## Normal equations\ny");
    write(
      "content/quizzes/04-least-squares-interpolation.json",
      JSON.stringify({ topic: 4, questions: [question("a"), question("b")] }),
    );
    const { topics, warnings } = loadContent(root);
    const topic4 = topics.find((t) => t.number === 4)!;
    expect(topic4.hasLesson).toBe(true);
    expect(topic4.sections.map((s) => s.title)).toEqual(["Overview", "Normal equations"]);
    expect(topic4.questions.map((q) => q.key)).toEqual(["a", "b"]);
    expect(warnings).toEqual(["content/quizzes/04-least-squares-interpolation.json has 2 questions (minimum 30)"]);
  });

  it("does not warn for a bank of 30 questions", () => {
    const questions = Array.from({ length: 30 }, (_, i) => question(`q${i}`));
    write("content/quizzes/01-relational-model.json", JSON.stringify({ topic: 1, questions }));
    expect(loadContent(root).warnings).toEqual([]);
  });

  it("falls back to a placeholder for an empty lesson file", () => {
    write("content/lessons/02-er-model-normalization.md", "# Only a title\n");
    const { topics, warnings } = loadContent(root);
    expect(topics[1].sections.map((s) => s.slug)).toEqual(["coming-soon"]);
    expect(warnings).toEqual(["content/lessons/02-er-model-normalization.md is empty; using a placeholder"]);
  });

  it("rejects content files that match no topic", () => {
    write("content/lessons/04-least-square.md", "## Typo\nx");
    expect(() => loadContent(root)).toThrow(/content\/lessons\/04-least-square.md matches no topic/);
  });

  it("rejects malformed JSON and banks for the wrong topic", () => {
    write("content/quizzes/01-relational-model.json", "{ not json");
    expect(() => loadContent(root)).toThrow(/01-relational-model.json is not valid JSON/);
    write("content/quizzes/01-relational-model.json", JSON.stringify({ topic: 2, questions: [] }));
    expect(() => loadContent(root)).toThrow(/says topic 2 but belongs to topic 1/);
  });

  it("rejects an invalid manifest", () => {
    write("content/topics.json", JSON.stringify([{ number: 1, slug: "Bad Slug", title: "x", estimatedMinutes: 1 }]));
    expect(() => loadContent(root)).toThrow(/content\/topics.json is invalid/);
  });
});
