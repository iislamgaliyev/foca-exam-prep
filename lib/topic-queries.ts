/**
 * Database reads for the topic list and the Learn view. Server-only. Callers
 * pass the id from `requireUser()`; every per-user table is filtered by it.
 */
import { cache } from "react";

import { prisma } from "./db";
import { EMPTY_NOTES } from "./notes";
import {
  INITIAL_TIMER_STATE,
  notesComplete,
  readProgress,
  toTimerSnapshot,
  topicSteps,
  type NoteFields,
  type TimerSnapshot,
} from "./progress";
import { buildTopicOverviews, type TopicOverview, type TopicStatus } from "./topics";

/** All topics with the user's progress, sorted by number. */
export async function getTopicOverviews(userId: string, now: Date): Promise<TopicOverview[]> {
  const [topics, reads, progress, passed, notes, openReviews] = await Promise.all([
    prisma.topic.findMany({
      orderBy: { number: "asc" },
      select: {
        id: true,
        number: true,
        slug: true,
        title: true,
        category: true,
        summary: true,
        estimatedMinutes: true,
        sections: { select: { id: true } },
      },
    }),
    prisma.sectionRead.findMany({ where: { userId }, select: { sectionId: true } }),
    prisma.topicProgress.findMany({
      where: { userId },
      select: { topicId: true, status: true, activeSeconds: true, timerRunningSince: true, timerLastSeenAt: true },
    }),
    prisma.quizAttempt.findMany({
      where: { userId, kind: "LEARN", passed: true },
      distinct: ["topicId"],
      select: { topicId: true },
    }),
    prisma.note.findMany({ where: { userId }, select: { topicId: true, learned: true, future: true, mistakes: true } }),
    prisma.review.findMany({ where: { userId, completedAt: null }, select: { topicId: true, dueAt: true } }),
  ]);

  return buildTopicOverviews(
    {
      topics: topics.map(({ sections, ...topic }) => ({ ...topic, sectionIds: sections.map((s) => s.id) })),
      readSectionIds: reads.map((r) => r.sectionId),
      progress,
      passedQuizTopicIds: passed.map((p) => p.topicId),
      notes,
      openReviews,
    },
    now,
  );
}

export interface LearnViewData {
  topic: {
    id: string;
    number: number;
    slug: string;
    title: string;
    category: "INFORMATICS" | "ECONOMICS";
    summary: string;
    estimatedMinutes: number;
  };
  sections: { id: string; slug: string; title: string; markdown: string }[];
  readSectionIds: string[];
  status: TopicStatus;
  timer: TimerSnapshot;
  quizPassed: boolean;
  notes: NoteFields;
  notesComplete: boolean;
  steps: ReturnType<typeof topicSteps>;
}

/** One topic's lesson and the user's progress on it, or null if the slug is unknown. */
export async function getLearnView(userId: string, slug: string, now: Date): Promise<LearnViewData | null> {
  const topic = await prisma.topic.findUnique({
    where: { slug },
    select: {
      id: true,
      number: true,
      slug: true,
      title: true,
      category: true,
      summary: true,
      estimatedMinutes: true,
      sections: { orderBy: { order: "asc" }, select: { id: true, slug: true, title: true, markdown: true } },
    },
  });
  if (!topic) return null;
  const { sections, ...topicFields } = topic;

  const [reads, progress, passedAttempt, note] = await Promise.all([
    prisma.sectionRead.findMany({
      where: { userId, section: { topicId: topic.id } },
      select: { sectionId: true },
    }),
    prisma.topicProgress.findUnique({
      where: { userId_topicId: { userId, topicId: topic.id } },
      select: {
        status: true,
        startedAt: true,
        activeSeconds: true,
        timerRunningSince: true,
        timerLastSeenAt: true,
        timerPausedManually: true,
      },
    }),
    prisma.quizAttempt.findFirst({
      where: { userId, topicId: topic.id, kind: "LEARN", passed: true },
      select: { id: true },
    }),
    prisma.note.findUnique({
      where: { userId_topicId: { userId, topicId: topic.id } },
      select: { learned: true, future: true, mistakes: true },
    }),
  ]);

  const readSectionIds = reads.map((r) => r.sectionId);
  const quizPassed = passedAttempt !== null;
  const hasNotes = notesComplete(note);
  return {
    topic: topicFields,
    sections,
    readSectionIds,
    status: progress?.status ?? "NOT_STARTED",
    timer: toTimerSnapshot(progress ?? INITIAL_TIMER_STATE, now),
    quizPassed,
    notes: note ?? EMPTY_NOTES,
    notesComplete: hasNotes,
    steps: topicSteps({
      read: readProgress(
        sections.map((s) => s.id),
        readSectionIds,
      ),
      quizPassed,
      notesComplete: hasNotes,
    }),
  };
}

/** A topic's shared fields by slug (for metadata and 404s), cached per request. */
export const getTopicBySlug = cache(async (slug: string) =>
  prisma.topic.findUnique({ where: { slug }, select: { id: true, number: true, title: true } }),
);
