/**
 * Topic list view model: combines shared topics with one user's progress, and
 * the search / filter used on /topics (pure; no DB access).
 */
import type { Category } from "./content";
import { elapsedSeconds, notesComplete, readProgress, topicSteps, type NoteFields, type TopicStatus, type ReadProgress, type TopicSteps } from "./progress";

export type { TopicStatus } from "./progress";

export const STATUS_LABELS: Record<TopicStatus, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  LEARNT: "Learnt",
  MASTERED: "Mastered",
};

export const STATUS_ORDER: TopicStatus[] = ["NOT_STARTED", "IN_PROGRESS", "LEARNT", "MASTERED"];

export const CATEGORY_LABELS: Record<Category, string> = {
  INFORMATICS: "Informatics and Natural Science",
  ECONOMICS: "Human and Economic Knowledge",
};

export const CATEGORY_ORDER: Category[] = ["INFORMATICS", "ECONOMICS"];

export interface TopicOverview {
  id: string;
  number: number;
  slug: string;
  title: string;
  category: Category;
  summary: string;
  estimatedMinutes: number;
  status: TopicStatus;
  read: ReadProgress;
  steps: TopicSteps;
  /** Learning time in seconds (including a running timer). */
  timeSpent: number;
  /** The earliest open review, if any. */
  nextReviewAt: Date | null;
}

export interface TopicOverviewInput {
  topics: {
    id: string;
    number: number;
    slug: string;
    title: string;
    category: Category;
    summary: string;
    estimatedMinutes: number;
    sectionIds: string[];
  }[];
  readSectionIds: Iterable<string>;
  progress: {
    topicId: string;
    status: TopicStatus;
    activeSeconds: number;
    timerRunningSince: Date | null;
    timerLastSeenAt?: Date | null;
  }[];
  passedQuizTopicIds: Iterable<string>;
  notes: (NoteFields & { topicId: string })[];
  openReviews: { topicId: string; dueAt: Date }[];
}

/** Builds one overview per topic, sorted by topic number. */
export function buildTopicOverviews(input: TopicOverviewInput, now: Date): TopicOverview[] {
  const readSet = new Set(input.readSectionIds);
  const passed = new Set(input.passedQuizTopicIds);
  const progressByTopic = new Map(input.progress.map((p) => [p.topicId, p]));
  const noteByTopic = new Map(input.notes.map((n) => [n.topicId, n]));
  const nextReview = new Map<string, Date>();
  for (const review of input.openReviews) {
    const current = nextReview.get(review.topicId);
    if (!current || review.dueAt < current) nextReview.set(review.topicId, review.dueAt);
  }

  return [...input.topics]
    .sort((a, b) => a.number - b.number)
    .map(({ sectionIds, ...topic }) => {
      const progress = progressByTopic.get(topic.id);
      const read = readProgress(sectionIds, readSet);
      return {
        ...topic,
        status: progress?.status ?? "NOT_STARTED",
        read,
        steps: topicSteps({
          read,
          quizPassed: passed.has(topic.id),
          notesComplete: notesComplete(noteByTopic.get(topic.id)),
        }),
        timeSpent: elapsedSeconds(progress, now),
        nextReviewAt: nextReview.get(topic.id) ?? null,
      };
    });
}

export type StatusFilter = TopicStatus | "ALL";
export type CategoryFilter = Category | "ALL";

export interface TopicFilter {
  query: string;
  status: StatusFilter;
  category: CategoryFilter;
}

export const EMPTY_FILTER: TopicFilter = { query: "", status: "ALL", category: "ALL" };

function normalize(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/**
 * Filters by status and category, and by a search query. Every word of the
 * query must appear in the title or summary; a bare number also matches the
 * topic number ("7" finds topic 7).
 */
export function filterTopics<T extends Pick<TopicOverview, "number" | "title" | "summary" | "status" | "category">>(
  topics: T[],
  filter: TopicFilter,
): T[] {
  const words = normalize(filter.query).split(/\s+/).filter(Boolean);
  return topics.filter((topic) => {
    if (filter.status !== "ALL" && topic.status !== filter.status) return false;
    if (filter.category !== "ALL" && topic.category !== filter.category) return false;
    if (words.length === 0) return true;
    if (words.length === 1 && /^\d+$/.test(words[0]) && Number(words[0]) === topic.number) return true;
    const haystack = normalize(`${topic.title} ${topic.summary}`);
    return words.every((word) => haystack.includes(word));
  });
}

/** Groups topics by category in exam order, skipping empty groups. */
export function groupByCategory<T extends Pick<TopicOverview, "category">>(
  topics: T[],
): { category: Category; label: string; topics: T[] }[] {
  return CATEGORY_ORDER.map((category) => ({
    category,
    label: CATEGORY_LABELS[category],
    topics: topics.filter((t) => t.category === category),
  })).filter((group) => group.topics.length > 0);
}

export type LearnTab = "lesson" | "quiz" | "notes";

export const LEARN_TABS: { key: LearnTab; label: string }[] = [
  { key: "lesson", label: "Lesson" },
  { key: "quiz", label: "Quiz" },
  { key: "notes", label: "Notes" },
];

/** The `?tab=` search param of the Learn view; anything unknown means the lesson. */
export function parseLearnTab(value: string | string[] | undefined): LearnTab {
  const raw = Array.isArray(value) ? value[0] : value;
  return LEARN_TABS.some((t) => t.key === raw) ? (raw as LearnTab) : "lesson";
}

/** DOM id of a lesson section, used by the table of contents. */
export function sectionAnchor(slug: string): string {
  return `section-${slug}`;
}
