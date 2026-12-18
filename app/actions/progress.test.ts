import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ current: { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" } as unknown }));
const db = vi.hoisted(() => ({
  lessonSection: { findUnique: vi.fn() },
  sectionRead: { upsert: vi.fn() },
}));

vi.mock("@/lib/auth-guard", () => ({
  requireUser: vi.fn(async () => {
    if (!user.current) throw new Error("REDIRECT:/login");
    return user.current;
  }),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
const learnt = vi.hoisted(() => ({ checkTopicLearntSafely: vi.fn() }));
vi.mock("@/lib/learnt-store", () => learnt);

const { markSectionRead } = await import("./progress");

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  db.lessonSection.findUnique.mockReset().mockResolvedValue({ id: "sec1", topicId: "t1" });
  learnt.checkTopicLearntSafely.mockReset().mockResolvedValue(null);
  db.sectionRead.upsert.mockReset().mockResolvedValue({});
});

describe("markSectionRead", () => {
  it("requires a signed-in user", async () => {
    user.current = null;
    await expect(markSectionRead({ sectionId: "sec1" })).rejects.toThrow("REDIRECT:/login");
    expect(db.sectionRead.upsert).not.toHaveBeenCalled();
  });

  it("records the read for the session user, never a client-sent one", async () => {
    const input = { sectionId: "sec1", userId: "someone-else" } as { sectionId: string };
    await expect(markSectionRead(input)).resolves.toEqual({ ok: true, learnt: null });
    expect(db.sectionRead.upsert).toHaveBeenCalledWith({
      where: { userId_sectionId: { userId: "u1", sectionId: "sec1" } },
      // readAt follows getNow() so the dev clock moves it too (the streak uses it).
      create: { userId: "u1", sectionId: "sec1", readAt: expect.any(Date) },
      update: {},
    });
  });

  it("rejects invalid input without touching the database", async () => {
    await expect(markSectionRead({ sectionId: "" })).resolves.toEqual({ ok: false, error: "Invalid section." });
    await expect(markSectionRead({ sectionId: "x".repeat(65) })).resolves.toMatchObject({ ok: false });
    await expect(markSectionRead({} as { sectionId: string })).resolves.toMatchObject({ ok: false });
    expect(db.lessonSection.findUnique).not.toHaveBeenCalled();
  });

  it("reports a section that no longer exists", async () => {
    db.lessonSection.findUnique.mockResolvedValue(null);
    await expect(markSectionRead({ sectionId: "gone" })).resolves.toMatchObject({ ok: false });
    expect(db.sectionRead.upsert).not.toHaveBeenCalled();
  });

  it("treats a concurrent duplicate insert as success", async () => {
    db.sectionRead.upsert.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", clientVersion: "6" }),
    );
    await expect(markSectionRead({ sectionId: "sec1" })).resolves.toEqual({ ok: true, learnt: null });
  });

  it("runs the Learnt check for the section's topic and passes on its result", async () => {
    const update = { timer: { status: "LEARNT" }, reviewDueAt: "2026-12-21T12:00:00.000Z" };
    learnt.checkTopicLearntSafely.mockResolvedValue(update);
    await expect(markSectionRead({ sectionId: "sec1" })).resolves.toEqual({ ok: true, learnt: update });
    expect(learnt.checkTopicLearntSafely).toHaveBeenCalledWith("u1", "t1", expect.any(Date));
  });

  it("rethrows other database errors", async () => {
    db.sectionRead.upsert.mockRejectedValue(new Error("connection lost"));
    await expect(markSectionRead({ sectionId: "sec1" })).rejects.toThrow("connection lost");
  });
});
