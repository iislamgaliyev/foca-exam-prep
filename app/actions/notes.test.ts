import { Prisma } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ current: { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" } as unknown }));
const db = vi.hoisted(() => ({
  topic: { findUnique: vi.fn() },
  note: { upsert: vi.fn(), update: vi.fn() },
}));
const learnt = vi.hoisted(() => ({ checkTopicLearntSafely: vi.fn() }));

vi.mock("@/lib/auth-guard", () => ({
  requireUser: vi.fn(async () => {
    if (!user.current) throw new Error("REDIRECT:/login");
    return user.current;
  }),
}));
vi.mock("@/lib/db", () => ({ prisma: db }));
vi.mock("@/lib/learnt-store", () => learnt);

const { saveNotes } = await import("./notes");
const { NOTE_MAX_LENGTH } = await import("@/lib/notes");

const notes = { learned: "Keys identify rows.", future: "Revise 3NF.", mistakes: "" };

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  db.topic.findUnique.mockReset().mockResolvedValue({ id: "t1" });
  db.note.upsert.mockReset().mockResolvedValue({});
  db.note.update.mockReset().mockResolvedValue({});
  learnt.checkTopicLearntSafely.mockReset().mockResolvedValue(null);
});

describe("saveNotes", () => {
  it("requires a signed-in user", async () => {
    user.current = null;
    await expect(saveNotes({ topicId: "t1", ...notes })).rejects.toThrow("REDIRECT:/login");
    expect(db.note.upsert).not.toHaveBeenCalled();
  });

  it("saves the three notes for the session user, never a client-sent one", async () => {
    const input = { topicId: "t1", ...notes, userId: "someone-else" } as { topicId: string } & typeof notes;
    const out = await saveNotes(input);
    expect(db.note.upsert).toHaveBeenCalledWith({
      where: { userId_topicId: { userId: "u1", topicId: "t1" } },
      create: { userId: "u1", topicId: "t1", ...notes },
      update: notes,
    });
    expect(out).toEqual({ ok: true, savedAt: expect.any(String), notesComplete: false, learnt: null });
  });

  it("reports when all three notes are written and runs the Learnt check", async () => {
    const update = { timer: { status: "LEARNT" }, reviewDueAt: "2026-12-21T12:00:00.000Z" };
    learnt.checkTopicLearntSafely.mockResolvedValue(update);
    const out = await saveNotes({ topicId: "t1", ...notes, mistakes: "Mixed up FK and PK." });
    expect(out).toMatchObject({ ok: true, notesComplete: true, learnt: update });
    expect(learnt.checkTopicLearntSafely).toHaveBeenCalledWith("u1", "t1", expect.any(Date));
  });

  it("rejects invalid input without touching the database", async () => {
    const bad = [
      { topicId: "", ...notes },
      { topicId: "t1", learned: "a", future: "b" },
      { topicId: "t1", ...notes, learned: 5 },
    ];
    for (const input of bad) {
      await expect(saveNotes(input as Parameters<typeof saveNotes>[0])).resolves.toEqual({
        ok: false,
        error: "Invalid notes.",
      });
    }
    await expect(saveNotes({ topicId: "t1", ...notes, future: "x".repeat(NOTE_MAX_LENGTH + 1) })).resolves.toEqual({
      ok: false,
      error: expect.stringMatching(/at most 20,000 characters/),
    });
    expect(db.topic.findUnique).not.toHaveBeenCalled();
    expect(db.note.upsert).not.toHaveBeenCalled();
  });

  it("reports a topic that no longer exists", async () => {
    db.topic.findUnique.mockResolvedValue(null);
    await expect(saveNotes({ topicId: "gone", ...notes })).resolves.toMatchObject({ ok: false });
    expect(db.note.upsert).not.toHaveBeenCalled();
  });

  it("writes over a row a concurrent save created first", async () => {
    db.note.upsert.mockRejectedValue(
      new Prisma.PrismaClientKnownRequestError("Unique constraint failed", { code: "P2002", clientVersion: "6" }),
    );
    await expect(saveNotes({ topicId: "t1", ...notes })).resolves.toMatchObject({ ok: true });
    expect(db.note.update).toHaveBeenCalledWith({
      where: { userId_topicId: { userId: "u1", topicId: "t1" } },
      data: notes,
    });
  });

  it("rethrows other database errors", async () => {
    db.note.upsert.mockRejectedValue(new Error("connection lost"));
    await expect(saveNotes({ topicId: "t1", ...notes })).rejects.toThrow("connection lost");
  });
});
