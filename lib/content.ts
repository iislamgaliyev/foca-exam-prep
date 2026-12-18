/**
 * Parsing and validation of the authored content (pure; no file or DB access).
 *
 * - `topics.md` gives each topic's number, category and official description.
 * - `content/topics.json` gives each topic's slug, short title and time estimate.
 * - `content/lessons/NN-slug.md` is split into sections on "## " headings.
 * - `content/quizzes/NN-slug.json` is a question bank, validated with zod.
 *
 * `prisma/seed.ts` reads the files (see `lib/content-files.ts`) and writes the
 * result to the database.
 */
import { z } from "zod";

export const TOPIC_COUNT = 22;
/** A quiz draws 20 questions, so a bank needs at least 30 for variety. */
export const MIN_QUESTIONS_PER_TOPIC = 30;

export type Category = "INFORMATICS" | "ECONOMICS";
export type QuestionType = "SINGLE" | "MULTI" | "TRUE_FALSE" | "NUMERIC";

// ---------------------------------------------------------------------------
// Slugs and file names
// ---------------------------------------------------------------------------

/** "Relational algebra & SQL (part 1)" → "relational-algebra-sql-part-1". */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Topic 4 with slug "least-squares" → "04-least-squares". */
export function contentBaseName(number: number, slug: string): string {
  return `${String(number).padStart(2, "0")}-${slug}`;
}

// ---------------------------------------------------------------------------
// topics.md
// ---------------------------------------------------------------------------

export interface TopicOutline {
  number: number;
  category: Category;
  /** The official exam question text, used as the topic summary. */
  summary: string;
}

/**
 * Reads the numbered exam questions from topics.md. The category comes from
 * the "## " heading the item sits under ("Informatics…" or "Human and Economic…").
 * An item's text runs until the next blank line, heading or numbered item.
 */
export function parseTopicsMarkdown(markdown: string): TopicOutline[] {
  const topics: TopicOutline[] = [];
  let category: Category | null = null;
  let current: { number: number; category: Category; lines: string[] } | null = null;

  const flush = () => {
    if (current) {
      topics.push({
        number: current.number,
        category: current.category,
        summary: current.lines.join(" ").replace(/\s+/g, " ").trim(),
      });
      current = null;
    }
  };

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      const text = heading[1].toLowerCase();
      if (text.startsWith("informatics")) category = "INFORMATICS";
      else if (text.startsWith("human") || text.includes("economic")) category = "ECONOMICS";
      else category = null;
      continue;
    }
    const item = /^(\d+)\.\s+(.*)$/.exec(line);
    if (item) {
      flush();
      if (!category) throw new Error(`topics.md: item ${item[1]} is not under a category heading`);
      current = { number: Number(item[1]), category, lines: [item[2]] };
      continue;
    }
    if (line === "" || line.startsWith("#")) {
      flush();
      continue;
    }
    current?.lines.push(line);
  }
  flush();
  return topics;
}

// ---------------------------------------------------------------------------
// content/topics.json
// ---------------------------------------------------------------------------

export const topicManifestSchema = z
  .array(
    z.object({
      number: z.number().int().min(1).max(TOPIC_COUNT),
      slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "slug must be kebab-case"),
      title: z.string().min(1),
      estimatedMinutes: z.number().int().positive(),
    }),
  )
  .superRefine((topics, ctx) => {
    for (const key of ["number", "slug"] as const) {
      const seen = new Set<string | number>();
      for (const topic of topics) {
        if (seen.has(topic[key])) {
          ctx.addIssue({ code: "custom", message: `duplicate topic ${key}: ${topic[key]}` });
        }
        seen.add(topic[key]);
      }
    }
  });

export type TopicManifestEntry = z.infer<typeof topicManifestSchema>[number];

export interface TopicRecord extends TopicManifestEntry {
  category: Category;
  summary: string;
}

/** Joins the manifest with topics.md; both must list exactly topics 1–22. */
export function mergeTopics(manifest: TopicManifestEntry[], outlines: TopicOutline[]): TopicRecord[] {
  const byNumber = new Map(outlines.map((o) => [o.number, o]));
  const expected = Array.from({ length: TOPIC_COUNT }, (_, i) => i + 1);
  const missingOutline = expected.filter((n) => !byNumber.has(n));
  const manifestNumbers = new Set(manifest.map((m) => m.number));
  const missingManifest = expected.filter((n) => !manifestNumbers.has(n));
  if (missingOutline.length || outlines.length !== TOPIC_COUNT) {
    throw new Error(`topics.md must list topics 1–${TOPIC_COUNT}; missing: ${missingOutline.join(", ") || "none"}`);
  }
  if (missingManifest.length || manifest.length !== TOPIC_COUNT) {
    throw new Error(
      `content/topics.json must list topics 1–${TOPIC_COUNT}; missing: ${missingManifest.join(", ") || "none"}`,
    );
  }
  return [...manifest]
    .sort((a, b) => a.number - b.number)
    .map((entry) => {
      const outline = byNumber.get(entry.number)!;
      return { ...entry, category: outline.category, summary: outline.summary };
    });
}

// ---------------------------------------------------------------------------
// Lessons
// ---------------------------------------------------------------------------

export interface LessonSectionInput {
  slug: string;
  order: number;
  title: string;
  markdown: string;
}

const FENCE = /^ {0,3}(`{3,}|~{3,})/;

/**
 * Splits a lesson into sections on "## " headings (deeper headings stay inside
 * their section). Headings inside fenced code blocks are ignored. A leading
 * "# " title line is dropped; any other text before the first "## " becomes an
 * "Introduction" section. Slugs are unique within the lesson.
 */
export function splitLessonSections(markdown: string): LessonSectionInput[] {
  const raw: { title: string; lines: string[] }[] = [];
  let current: { title: string; lines: string[] } = { title: "Introduction", lines: [] };
  let fence: string | null = null;
  let sawTitle = false;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = FENCE.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker[0] === fence[0] && marker.length >= fence.length && line.trim() === marker) fence = null;
      current.lines.push(line);
      continue;
    }
    if (fence === null) {
      const h2 = /^##\s+(.+?)\s*#*\s*$/.exec(line);
      if (h2) {
        raw.push(current);
        current = { title: h2[1].trim(), lines: [] };
        continue;
      }
      if (!sawTitle && raw.length === 0 && /^#\s+\S/.test(line)) {
        sawTitle = true; // the lesson's own "# Title" line
        continue;
      }
    }
    current.lines.push(line);
  }
  raw.push(current);

  const sections = raw
    .map((s) => ({ title: s.title, markdown: s.lines.join("\n").trim() }))
    // Drop an empty preamble, but keep empty "## " sections (they are authored).
    .filter((s, i) => i > 0 || s.markdown !== "");

  const used = new Map<string, number>();
  return sections.map((s, i) => {
    const base = slugify(s.title) || `section-${i + 1}`;
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return { slug: n === 1 ? base : `${base}-${n}`, order: i + 1, title: s.title, markdown: s.markdown };
  });
}

export const PLACEHOLDER_SECTION_SLUG = "coming-soon";

/** The single section used for topics whose lesson hasn't been written yet. */
export function placeholderSections(topic: Pick<TopicRecord, "number" | "title" | "summary">): LessonSectionInput[] {
  return [
    {
      slug: PLACEHOLDER_SECTION_SLUG,
      order: 1,
      title: "Lesson coming soon",
      markdown: [
        `The lesson for **Topic ${topic.number}: ${topic.title}** hasn't been written yet.`,
        "",
        "What the exam asks:",
        "",
        `> ${topic.summary}`,
      ].join("\n"),
    },
  ];
}

// ---------------------------------------------------------------------------
// Quiz banks
// ---------------------------------------------------------------------------

const base = {
  id: z.string().regex(/^[A-Za-z0-9_-]+$/, "id may only contain letters, digits, '-' and '_'"),
  prompt: z.string().min(1),
  explanation: z.string().min(1, "every question needs an explanation"),
  difficulty: z.number().int().min(1).max(3).default(2),
};
const choices = z.array(z.string().min(1)).min(2);

const singleSchema = z
  .object({ ...base, type: z.literal("SINGLE"), options: choices, answer: z.number().int().min(0) })
  .refine((q) => q.answer < q.options.length, { message: "answer index is out of range", path: ["answer"] });

const multiSchema = z
  .object({ ...base, type: z.literal("MULTI"), options: choices, answer: z.array(z.number().int().min(0)).min(1) })
  .refine((q) => q.answer.every((a) => a < q.options.length), {
    message: "answer index is out of range",
    path: ["answer"],
  })
  .refine((q) => new Set(q.answer).size === q.answer.length, { message: "duplicate answer index", path: ["answer"] });

const trueFalseSchema = z.object({ ...base, type: z.literal("TRUE_FALSE"), answer: z.boolean() });

const numericSchema = z.object({
  ...base,
  type: z.literal("NUMERIC"),
  answer: z.number().finite(),
  tolerance: z.number().min(0).default(0),
});

export const questionSchema = z.union([singleSchema, multiSchema, trueFalseSchema, numericSchema]);

export const questionBankSchema = z
  .object({
    topic: z.number().int().min(1).max(TOPIC_COUNT),
    questions: z.array(questionSchema),
  })
  .superRefine((bank, ctx) => {
    const seen = new Set<string>();
    bank.questions.forEach((q, i) => {
      if (seen.has(q.id)) {
        ctx.addIssue({ code: "custom", message: `duplicate question id "${q.id}"`, path: ["questions", i, "id"] });
      }
      seen.add(q.id);
    });
  });

export type QuestionInputRaw = z.infer<typeof questionSchema>;

/** A question as stored in the `Question` table (minus ids and topic). */
export interface QuestionInput {
  key: string;
  type: QuestionType;
  prompt: string;
  options: string[] | null;
  answer: number | number[] | boolean;
  tolerance: number | null;
  explanation: string;
  difficulty: number;
}

/**
 * Validates a parsed quiz JSON file for `topicNumber` and normalizes it for
 * the database. Throws with every problem listed if the bank is invalid.
 */
export function parseQuestionBank(data: unknown, topicNumber: number, fileName = "quiz bank"): QuestionInput[] {
  const result = questionBankSchema.safeParse(data);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  - ${i.path.join(".") || "(root)"}: ${i.message}`);
    throw new Error(`${fileName} is invalid:\n${problems.join("\n")}`);
  }
  if (result.data.topic !== topicNumber) {
    throw new Error(`${fileName} says topic ${result.data.topic} but belongs to topic ${topicNumber}`);
  }
  return result.data.questions.map((q) => ({
    key: q.id,
    type: q.type,
    prompt: q.prompt,
    options: q.type === "SINGLE" || q.type === "MULTI" ? q.options : null,
    answer: q.type === "MULTI" ? [...q.answer].sort((a, b) => a - b) : q.answer,
    tolerance: q.type === "NUMERIC" ? q.tolerance : null,
    explanation: q.explanation,
    difficulty: q.difficulty,
  }));
}
