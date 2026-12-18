"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { checkTopicLearntSafely, type LearntUpdate } from "@/lib/learnt-store";
import { getNow } from "@/lib/now";

const markSectionReadSchema = z.object({ sectionId: z.string().min(1).max(64) });

export type MarkSectionReadResult =
  | {
      ok: true;
      /** Set when this read completed the last step and the topic became Learnt. */
      learnt: LearntUpdate | null;
    }
  | { ok: false; error: string };

/**
 * Records that the signed-in user has read a lesson section (idempotent).
 * Called when the end of a section scrolls into view, or from its "Mark read"
 * button. Reading the last section may complete the topic (Learnt check).
 */
export async function markSectionRead(input: { sectionId: string }): Promise<MarkSectionReadResult> {
  const user = await requireUser();
  const parsed = markSectionReadSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Invalid section." };
  const { sectionId } = parsed.data;

  const section = await prisma.lessonSection.findUnique({ where: { id: sectionId }, select: { id: true, topicId: true } });
  if (!section) return { ok: false, error: "This section no longer exists. Reload the page." };

  const now = await getNow();
  try {
    await prisma.sectionRead.upsert({
      where: { userId_sectionId: { userId: user.id, sectionId } },
      // readAt follows the app's clock (dev override included); stats use it for the streak.
      create: { userId: user.id, sectionId, readAt: now },
      update: {},
    });
  } catch (error) {
    // Two requests for the same section raced; the row exists either way.
    if (!(error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002")) throw error;
  }
  return { ok: true, learnt: await checkTopicLearntSafely(user.id, section.topicId, now) };
}
