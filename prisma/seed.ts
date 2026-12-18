/**
 * Loads the shared content (topics, lesson sections, quiz questions) into the
 * database. Run with `npm run db:seed` (which runs `prisma db seed`).
 *
 * Safe to re-run whenever content changes:
 * - topics are upserted by slug (or by number, if a slug was renamed);
 * - sections are upserted by (topic, section slug) and questions by
 *   (topic, question id), so ids stay stable and read progress is kept;
 * - only sections/questions that were removed from the files are deleted;
 * - users and per-user progress tables are never written.
 */
import path from "node:path";

import { Prisma, PrismaClient } from "@prisma/client";

import { loadContent, type TopicContent } from "../lib/content-files";

const prisma = new PrismaClient();

async function seedTopic(tx: Prisma.TransactionClient, topic: TopicContent) {
  const data = {
    number: topic.number,
    slug: topic.slug,
    title: topic.title,
    category: topic.category,
    summary: topic.summary,
    estimatedMinutes: topic.estimatedMinutes,
  };
  const existing =
    (await tx.topic.findUnique({ where: { slug: topic.slug }, select: { id: true } })) ??
    (await tx.topic.findUnique({ where: { number: topic.number }, select: { id: true } }));
  const { id: topicId } = existing
    ? await tx.topic.update({ where: { id: existing.id }, data, select: { id: true } })
    : await tx.topic.create({ data, select: { id: true } });

  for (const section of topic.sections) {
    await tx.lessonSection.upsert({
      where: { topicId_slug: { topicId, slug: section.slug } },
      create: { topicId, ...section },
      update: { order: section.order, title: section.title, markdown: section.markdown },
    });
  }
  const removedSections = await tx.lessonSection.deleteMany({
    where: { topicId, slug: { notIn: topic.sections.map((s) => s.slug) } },
  });

  for (const question of topic.questions) {
    const fields = {
      type: question.type,
      prompt: question.prompt,
      options: question.options ?? Prisma.DbNull,
      answer: question.answer,
      tolerance: question.tolerance,
      explanation: question.explanation,
      difficulty: question.difficulty,
    };
    await tx.question.upsert({
      where: { topicId_key: { topicId, key: question.key } },
      create: { topicId, key: question.key, ...fields },
      update: fields,
    });
  }
  const removedQuestions = await tx.question.deleteMany({
    where: { topicId, key: { notIn: topic.questions.map((q) => q.key) } },
  });

  return { removedSections: removedSections.count, removedQuestions: removedQuestions.count };
}

async function main() {
  const rootDir = path.resolve(__dirname, "..");
  const { topics, warnings } = loadContent(rootDir);

  for (const topic of topics) {
    const result = await prisma.$transaction((tx) => seedTopic(tx, topic), { timeout: 60_000 });
    const removed =
      result.removedSections || result.removedQuestions
        ? ` (removed ${result.removedSections} sections, ${result.removedQuestions} questions)`
        : "";
    console.log(
      `${String(topic.number).padStart(2)}. ${topic.title}: ` +
        `${topic.hasLesson ? `${topic.sections.length} sections` : "placeholder lesson"}, ` +
        `${topic.questions.length} questions${removed}`,
    );
  }

  for (const warning of warnings) console.warn(`warning: ${warning}`);

  const [topicCount, sectionCount, questionCount] = await Promise.all([
    prisma.topic.count(),
    prisma.lessonSection.count(),
    prisma.question.count(),
  ]);
  console.log(`Seeded: ${topicCount} topics, ${sectionCount} lesson sections, ${questionCount} questions.`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
