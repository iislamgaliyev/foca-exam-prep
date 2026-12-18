"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { checkTopicLearntSafely, type LearntUpdate } from "@/lib/learnt-store";
import { noteFieldsSchema } from "@/lib/notes";
import { getNow } from "@/lib/now";
import { notesComplete } from "@/lib/progress";

export type SaveNotesResult =
  | {
      ok: true;
      /** ISO timestamp of the save. */
      savedAt: string;
      notesComplete: boolean;
      /** Set when these notes completed the last step and the topic became Learnt. */
      learnt: LearntUpdate | null;
    }
  | { ok: false; error: string };

const saveNotesSchema = noteFieldsSchema.extend({ topicId: z.string().min(1).max(64) });

/**
 * Saves the user's three notes for a topic (the Notes tab autosaves through
 * this), then runs the Learnt check: all three filled in may complete the
 * topic.
 */
export async function saveNotes(input: {
  topicId: string;
  learned: string;
  future: string;
  mistakes: string;
}): Promise<SaveNotesResult> {
  const user = await requireUser();
  const parsed = saveNotesSchema.safeParse(input);
  if (!parsed.success) {
    const tooLong = parsed.error.issues.find((issue) => issue.code === "too_big");
    return { ok: false, error: tooLong?.message ?? "Invalid notes." };
  }
  const { topicId, learned, future, mistakes } = parsed.data;
  const topic = await prisma.topic.findUnique({ where: { id: topicId }, select: { id: true } });
  if (!topic) return { ok: false, error: "This topic no longer exists." };

  const fields = { learned, future, mistakes };
  const where = { userId_topicId: { userId: user.id, topicId } };
  try {
    await prisma.note.upsert({ where, create: { userId: user.id, topicId, ...fields }, update: fields });
  } catch (error) {
    // A concurrent save created the row first: write over it.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
    await prisma.note.update({ where, data: fields });
  }

  const now = await getNow();
  return {
    ok: true,
    savedAt: now.toISOString(),
    notesComplete: notesComplete(fields),
    learnt: await checkTopicLearntSafely(user.id, topicId, now),
  };
}
