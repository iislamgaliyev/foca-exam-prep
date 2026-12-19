/**
 * Quality checks for the authored lessons and quiz banks (milestones M9–M12).
 *
 * Every topic listed in WRITTEN_TOPICS must:
 * - have a lesson that follows the template: "Overview and key terms" first,
 *   then concept sections (each with an Example and a Watch out callout), then
 *   a cheat sheet, "How it's asked in the exam" and "Summary";
 * - render without KaTeX errors, with Mermaid diagrams that parse;
 * - have a quiz bank of at least 30 questions, each with a real explanation,
 *   using several question types (NUMERIC for calculation-heavy topics);
 * - have quiz prompts, options and explanations that render without KaTeX errors.
 *
 * Add a topic's number to WRITTEN_TOPICS when its content batch lands.
 */
import path from "node:path";

import { cleanup, render } from "@testing-library/react";
import mermaid from "mermaid";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { QuizMarkdown } from "@/components/quiz/quiz-markdown";
import { MIN_QUESTIONS_PER_TOPIC, PLACEHOLDER_SECTION_SLUG } from "@/lib/content";
import { loadContent, type TopicContent } from "@/lib/content-files";

// The lesson renderer draws Mermaid on the client; stub it there and check the
// diagram sources with the real parser below.
vi.mock("@/components/lesson/mermaid-diagram", () => ({
  MermaidDiagram: ({ chart }: { chart: string }) => <pre data-testid="mermaid">{chart}</pre>,
}));

const { LessonMarkdown } = await import("@/components/lesson/lesson-markdown");

/** Topics whose lesson and quiz bank have been written. */
const WRITTEN_TOPICS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22];
/** Topics that need step-by-step numeric examples and NUMERIC questions (AGENTS.md). */
const CALCULATION_TOPICS = new Set([4, 5, 6, 7, 13, 14, 22]);
const MIN_NUMERIC_QUESTIONS = 6;

const { topics, warnings } = loadContent(path.resolve(__dirname, ".."));
const written = topics.filter((t) => WRITTEN_TOPICS.includes(t.number));

const OVERVIEW = /^Overview and key terms$/i;
const CHEAT_SHEET = /cheat sheet/i;
const EXAM = /^How it's asked in the exam$/i;
const SUMMARY = /^Summary$/i;

function conceptSections(topic: TopicContent) {
  const cheat = topic.sections.findIndex((s) => CHEAT_SHEET.test(s.title));
  return topic.sections.slice(1, cheat);
}

function mermaidBlocks(markdown: string): string[] {
  return [...markdown.matchAll(/^```mermaid\n([\s\S]*?)^```$/gm)].map((m) => m[1]);
}

afterEach(cleanup);

it("loads the written topics without warnings", () => {
  expect(written.map((t) => t.number)).toEqual(WRITTEN_TOPICS);
  expect(warnings.filter((w) => WRITTEN_TOPICS.some((n) => w.includes(`/${String(n).padStart(2, "0")}-`)))).toEqual([]);
});

describe.each(written.map((t) => [`topic ${t.number} (${t.slug})`, t] as const))("%s", (_name, topic) => {
  describe("lesson", () => {
    it("exists and is not the placeholder", () => {
      expect(topic.hasLesson).toBe(true);
      expect(topic.sections.map((s) => s.slug)).not.toContain(PLACEHOLDER_SECTION_SLUG);
      for (const section of topic.sections) expect(section.markdown.length, section.title).toBeGreaterThan(200);
    });

    it("follows the lesson template", () => {
      const titles = topic.sections.map((s) => s.title);
      expect(titles[0]).toMatch(OVERVIEW);
      expect(titles.at(-1)).toMatch(SUMMARY);
      expect(titles.at(-2)).toMatch(EXAM);
      expect(titles.at(-3)).toMatch(CHEAT_SHEET);
      expect(titles.filter((t) => CHEAT_SHEET.test(t))).toHaveLength(1);
    });

    it("has worked examples and pitfalls in every concept section", () => {
      const concepts = conceptSections(topic);
      expect(concepts.length).toBeGreaterThanOrEqual(3);
      for (const section of concepts) {
        expect(section.markdown, `${section.title}: Example callout`).toMatch(/^> \[!EXAMPLE\]/m);
        expect(section.markdown, `${section.title}: Watch out callout`).toMatch(/^> \[!WATCH-OUT\]/m);
      }
      const all = topic.sections.map((s) => s.markdown).join("\n");
      expect(all).toMatch(/^> \[!EXAM-TIP\]/m);
    });

    it("renders every section without KaTeX errors", async () => {
      for (const section of topic.sections) {
        const { container, unmount } = render(await LessonMarkdown({ source: section.markdown }));
        const errors = [...container.querySelectorAll(".katex-error")].map((e) => e.getAttribute("title"));
        expect(errors, section.title).toEqual([]);
        unmount();
      }
    });

    it("has Mermaid diagrams that parse", async () => {
      mermaid.initialize({ startOnLoad: false });
      for (const section of topic.sections) {
        for (const chart of mermaidBlocks(section.markdown)) {
          await expect(mermaid.parse(chart), `${section.title}:\n${chart}`).resolves.toBeTruthy();
        }
      }
    });
  });

  describe("quiz bank", () => {
    it(`has at least ${MIN_QUESTIONS_PER_TOPIC} questions with explanations`, () => {
      expect(topic.questions.length).toBeGreaterThanOrEqual(MIN_QUESTIONS_PER_TOPIC);
      for (const q of topic.questions) expect(q.explanation.length, q.key).toBeGreaterThanOrEqual(30);
      const prompts = topic.questions.map((q) => q.prompt.trim().toLowerCase());
      expect(new Set(prompts).size).toBe(prompts.length);
    });

    it("mixes question types and answer positions", () => {
      const types = new Set(topic.questions.map((q) => q.type));
      expect(types.size).toBeGreaterThanOrEqual(3);

      const tf = topic.questions.filter((q) => q.type === "TRUE_FALSE").map((q) => q.answer);
      if (tf.length >= 4) expect(new Set(tf).size).toBe(2);

      const single = topic.questions.filter((q) => q.type === "SINGLE");
      const positions = new Map<number, number>();
      for (const q of single) positions.set(q.answer as number, (positions.get(q.answer as number) ?? 0) + 1);
      expect(Math.max(...positions.values()) / single.length).toBeLessThanOrEqual(0.5);

      for (const q of topic.questions) {
        if (q.options) expect(new Set(q.options).size, `${q.key}: duplicate options`).toBe(q.options.length);
      }
    });

    it.runIf(CALCULATION_TOPICS.has(topic.number))("has NUMERIC questions with a tolerance", () => {
      const numeric = topic.questions.filter((q) => q.type === "NUMERIC");
      expect(numeric.length).toBeGreaterThanOrEqual(MIN_NUMERIC_QUESTIONS);
      for (const q of numeric) {
        // A non-integer answer needs a tolerance, or rounding makes it unanswerable.
        if (!Number.isInteger(q.answer as number)) expect(q.tolerance, q.key).toBeGreaterThan(0);
      }
    });

    it("renders prompts, options and explanations without KaTeX errors", () => {
      for (const q of topic.questions) {
        for (const source of [q.prompt, q.explanation, ...(q.options ?? [])]) {
          const { container, unmount } = render(<QuizMarkdown source={source} />);
          const errors = [...container.querySelectorAll(".katex-error")].map((e) => e.getAttribute("title"));
          expect(errors, `${q.key}: ${source}`).toEqual([]);
          unmount();
        }
      }
    });
  });
});

beforeAll(() => {
  // Mermaid logs parse diagnostics to the console; keep test output readable.
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
