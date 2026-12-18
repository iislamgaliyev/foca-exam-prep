/**
 * Reads the authored content from disk and turns it into seed-ready records.
 * Used by `prisma/seed.ts`; server-only (uses `node:fs`).
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import {
  MIN_QUESTIONS_PER_TOPIC,
  contentBaseName,
  mergeTopics,
  parseQuestionBank,
  parseTopicsMarkdown,
  placeholderSections,
  splitLessonSections,
  topicManifestSchema,
  type LessonSectionInput,
  type QuestionInput,
  type TopicRecord,
} from "./content";

export interface TopicContent extends TopicRecord {
  sections: LessonSectionInput[];
  questions: QuestionInput[];
  /** False when the lesson file is missing and a placeholder is used. */
  hasLesson: boolean;
}

export interface LoadedContent {
  topics: TopicContent[];
  /** Non-fatal problems, e.g. a quiz bank that is still too small. */
  warnings: string[];
}

function listFiles(dir: string, extension: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(extension));
}

/**
 * Loads everything under `rootDir` (the project root): `topics.md`,
 * `content/topics.json`, `content/lessons/*.md` and `content/quizzes/*.json`.
 * Throws on anything that would seed wrong data (invalid JSON, a bank for the
 * wrong topic, a content file that matches no topic); warns on gaps.
 */
export function loadContent(rootDir: string): LoadedContent {
  const warnings: string[] = [];
  const outlines = parseTopicsMarkdown(readFileSync(path.join(rootDir, "topics.md"), "utf8"));
  const manifestPath = path.join(rootDir, "content", "topics.json");
  const manifest = topicManifestSchema.safeParse(JSON.parse(readFileSync(manifestPath, "utf8")));
  if (!manifest.success) {
    throw new Error(`content/topics.json is invalid:\n${manifest.error.issues.map((i) => `  - ${i.message}`).join("\n")}`);
  }
  const records = mergeTopics(manifest.data, outlines);

  const lessonsDir = path.join(rootDir, "content", "lessons");
  const quizzesDir = path.join(rootDir, "content", "quizzes");
  const expectedBases = new Set(records.map((t) => contentBaseName(t.number, t.slug)));
  for (const [dir, ext] of [
    [lessonsDir, ".md"],
    [quizzesDir, ".json"],
  ] as const) {
    for (const file of listFiles(dir, ext)) {
      if (!expectedBases.has(file.slice(0, -ext.length))) {
        throw new Error(
          `${path.relative(rootDir, path.join(dir, file))} matches no topic; expected NN-slug${ext} using a slug from content/topics.json`,
        );
      }
    }
  }

  const topics = records.map((record): TopicContent => {
    const baseName = contentBaseName(record.number, record.slug);

    const lessonPath = path.join(lessonsDir, `${baseName}.md`);
    const hasLesson = existsSync(lessonPath);
    let sections = hasLesson ? splitLessonSections(readFileSync(lessonPath, "utf8")) : [];
    if (hasLesson && sections.length === 0) {
      warnings.push(`content/lessons/${baseName}.md is empty; using a placeholder`);
    }
    if (sections.length === 0) sections = placeholderSections(record);

    const quizFile = `content/quizzes/${baseName}.json`;
    const quizPath = path.join(quizzesDir, `${baseName}.json`);
    let questions: QuestionInput[] = [];
    if (existsSync(quizPath)) {
      let data: unknown;
      try {
        data = JSON.parse(readFileSync(quizPath, "utf8"));
      } catch (error) {
        throw new Error(`${quizFile} is not valid JSON: ${(error as Error).message}`);
      }
      questions = parseQuestionBank(data, record.number, quizFile);
      if (questions.length < MIN_QUESTIONS_PER_TOPIC) {
        warnings.push(`${quizFile} has ${questions.length} questions (minimum ${MIN_QUESTIONS_PER_TOPIC})`);
      }
    }

    return { ...record, sections, questions, hasLesson };
  });

  return { topics, warnings };
}
