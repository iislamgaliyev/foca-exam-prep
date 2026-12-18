import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { formatMistake, type QuizMistake } from "@/lib/notes";
import { toTimerSnapshot, type TimerSnapshot, type TimerState } from "@/lib/progress";

const saveNotes = vi.hoisted(() => vi.fn());
const timerActions = vi.hoisted(() => ({
  startLearning: vi.fn(),
  pauseTimer: vi.fn(),
  resumeTimer: vi.fn(),
  timerHeartbeat: vi.fn(),
}));
vi.mock("@/app/actions/notes", () => ({ saveNotes }));
vi.mock("@/app/actions/timer", () => timerActions);
vi.mock("@/app/actions/progress", () => ({ markSectionRead: vi.fn() }));

const { LearnProgressProvider } = await import("@/components/lesson/learn-progress");
const { LearnTopBar } = await import("@/components/lesson/learn-top-bar");
const { ReadProgressProvider } = await import("@/components/lesson/read-progress");
const { NotesPanel } = await import("./notes-panel");

const T0 = new Date("2026-12-18T10:00:00Z");
const EMPTY = { learned: "", future: "", mistakes: "" };

const running: TimerState = {
  status: "IN_PROGRESS",
  startedAt: T0,
  activeSeconds: 600,
  timerRunningSince: T0,
  timerLastSeenAt: T0,
  timerPausedManually: false,
};

const mistake: QuizMistake = {
  questionId: "q1",
  prompt: "Which key identifies a row?",
  yourAnswer: "Foreign key",
  correctAnswer: "Primary key",
};

function saved(fields: Partial<{ notesComplete: boolean; learnt: unknown }> = {}) {
  return { ok: true, savedAt: new Date().toISOString(), notesComplete: false, learnt: null, ...fields };
}

function renderNotes({
  notes = EMPTY,
  mistakes = [] as QuizMistake[],
  quizPassed = true,
  readIds = ["s1"],
  timer = toTimerSnapshot(running, T0) as TimerSnapshot,
} = {}) {
  return render(
    <LearnProgressProvider topicId="t1" quizPassed={quizPassed} notes={notes}>
      <ReadProgressProvider sectionIds={["s1"]} initialReadIds={readIds}>
        <LearnTopBar topicId="t1" number={1} title="Databases" timer={timer} />
        <NotesPanel mistakes={mistakes} />
      </ReadProgressProvider>
    </LearnProgressProvider>,
  );
}

const field = (label: string) => screen.getByRole("textbox", { name: new RegExp(label) }) as HTMLTextAreaElement;
const type = (label: string, value: string) => fireEvent.change(field(label), { target: { value } });
const notesStep = () =>
  screen.getByRole("list", { name: "Steps to learn this topic" }).querySelector('[data-step="notes"]')!;

async function advance(ms: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(T0);
  saveNotes.mockReset().mockImplementation(async () => saved());
  for (const fn of Object.values(timerActions)) fn.mockReset();
  timerActions.timerHeartbeat.mockImplementation(async () => ({
    ok: true,
    timer: toTimerSnapshot(running, new Date()),
  }));
  timerActions.pauseTimer.mockImplementation(async () => ({ ok: true, timer: toTimerSnapshot(running, new Date()) }));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("NotesPanel", () => {
  it("shows the three notes with their saved text", () => {
    renderNotes({ notes: { learned: "Keys", future: "", mistakes: "" } });
    expect(field("What I learnt").value).toBe("Keys");
    expect(field("Notes for future").value).toBe("");
    expect(field("My mistakes").value).toBe("");
    expect(screen.getByText(/1\/3 so far/)).toBeInTheDocument();
  });

  it("autosaves all three fields once typing pauses", async () => {
    renderNotes();
    type("What I learnt", "K");
    type("What I learnt", "Keys");
    expect(screen.getByText("Unsaved changes")).toBeInTheDocument();
    await advance(900);
    expect(saveNotes).not.toHaveBeenCalled();
    await advance(100);
    expect(saveNotes).toHaveBeenCalledTimes(1);
    expect(saveNotes).toHaveBeenCalledWith({ topicId: "t1", learned: "Keys", future: "", mistakes: "" });
    expect(screen.getByText("Saved at 11:00")).toBeInTheDocument();
  });

  it("sends edits made while a save is on its way right after it", async () => {
    let finish!: () => void;
    saveNotes.mockImplementationOnce(() => new Promise((resolve) => (finish = () => resolve(saved()))));
    renderNotes();
    type("What I learnt", "One");
    await advance(1000);
    expect(screen.getByText("Saving…")).toBeInTheDocument();
    type("What I learnt", "One two");
    await advance(1000); // the debounce fires while the first save is still out
    expect(saveNotes).toHaveBeenCalledTimes(1);
    await act(async () => finish());
    await advance(0);
    expect(saveNotes).toHaveBeenCalledTimes(2);
    expect(saveNotes).toHaveBeenLastCalledWith(expect.objectContaining({ learned: "One two" }));
  });

  it("saves at once on blur and on Ctrl/Cmd+S", async () => {
    renderNotes();
    type("Notes for future", "Revise");
    fireEvent.keyDown(field("Notes for future"), { key: "s", ctrlKey: true });
    await advance(0);
    expect(saveNotes).toHaveBeenCalledTimes(1);
    type("Notes for future", "Revise 3NF");
    fireEvent.blur(field("Notes for future"));
    await advance(0);
    expect(saveNotes).toHaveBeenCalledTimes(2);
  });

  it("keeps the text after a failed save and retries on request", async () => {
    saveNotes.mockRejectedValueOnce(new Error("offline"));
    renderNotes();
    type("What I learnt", "Keys");
    await advance(1000);
    expect(screen.getByRole("alert")).toHaveTextContent(/Couldn't save your notes/);
    expect(field("What I learnt").value).toBe("Keys");
    // No automatic retry loop.
    await advance(5000);
    expect(saveNotes).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    await advance(0);
    expect(saveNotes).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows the server's message for invalid notes", async () => {
    saveNotes.mockResolvedValueOnce({ ok: false, error: "A note can be at most 20,000 characters." });
    renderNotes();
    type("What I learnt", "Keys");
    await advance(1000);
    expect(screen.getByRole("alert")).toHaveTextContent("at most 20,000 characters");
  });

  it("previews a note as Markdown", async () => {
    renderNotes({ notes: { learned: "**Bold idea**", future: "", mistakes: "" } });
    const card = field("What I learnt").closest("[data-note]") as HTMLElement;
    fireEvent.click(within(card).getByRole("button", { name: "Preview" }));
    expect(within(card).getByText("Bold idea").tagName).toBe("STRONG");
    expect(within(card).queryByRole("textbox")).not.toBeInTheDocument();
    fireEvent.click(within(card).getByRole("button", { name: "Write" }));
    expect(field("What I learnt").value).toBe("**Bold idea**");
  });

  it("pre-fills an empty “My mistakes” with the questions missed in the last quiz and saves it", async () => {
    renderNotes({ mistakes: [mistake] });
    expect(field("My mistakes").value).toBe(formatMistake(mistake));
    expect(screen.getByText(/starts with the question you missed/)).toBeInTheDocument();
    await advance(1000);
    expect(saveNotes).toHaveBeenCalledWith(expect.objectContaining({ mistakes: formatMistake(mistake) }));
  });

  it("offers to add missed questions to a note that already has text", async () => {
    renderNotes({ notes: { ...EMPTY, mistakes: "I rushed." }, mistakes: [mistake] });
    expect(field("My mistakes").value).toBe("I rushed.");
    fireEvent.click(screen.getByRole("button", { name: /Add the question missed in your last quiz/ }));
    expect(field("My mistakes").value).toBe(`I rushed.\n\n${formatMistake(mistake)}`);
    expect(screen.queryByRole("button", { name: /missed in your last quiz/ })).not.toBeInTheDocument();
  });
});

describe("live step checklist", () => {
  it("marks “Write notes” done once all three notes are saved, not while typing", async () => {
    saveNotes.mockImplementation(async () => saved({ notesComplete: true }));
    renderNotes({ quizPassed: false, readIds: [] });
    expect(notesStep()).not.toHaveAttribute("data-done");
    type("What I learnt", "Keys");
    type("Notes for future", "Revise");
    type("My mistakes", "FK vs PK");
    expect(notesStep()).not.toHaveAttribute("data-done");
    await advance(1000);
    expect(notesStep()).toHaveAttribute("data-done");
    // Clearing a note undoes the step.
    type("My mistakes", "   ");
    await advance(1000);
    expect(notesStep()).not.toHaveAttribute("data-done");
  });

  it("stops the timer and announces the first review when the notes make the topic Learnt", async () => {
    const learntState: TimerState = {
      ...running,
      status: "LEARNT",
      activeSeconds: 900,
      timerRunningSince: null,
      timerLastSeenAt: null,
    };
    // The heartbeat sent on page load only answers after the topic became Learnt.
    let answerHeartbeat!: () => void;
    timerActions.timerHeartbeat.mockImplementationOnce(
      () =>
        new Promise(
          (resolve) => (answerHeartbeat = () => resolve({ ok: true, timer: toTimerSnapshot(running, new Date()) })),
        ),
    );
    saveNotes.mockImplementation(async () =>
      saved({
        notesComplete: true,
        learnt: { timer: toTimerSnapshot(learntState, new Date()), reviewDueAt: "2026-12-21T10:05:00.000Z" },
      }),
    );
    renderNotes({ notes: { learned: "Keys", future: "Revise", mistakes: "" } });
    expect(screen.getByRole("timer")).toBeInTheDocument();

    type("My mistakes", "FK vs PK");
    await advance(1000);
    expect(screen.getByRole("status")).toHaveTextContent(
      "Topic learnt! The timer has stopped. Your first review is due on 21 Dec.",
    );
    expect(screen.getByText("Learnt")).toHaveAttribute("data-status", "LEARNT");
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    expect(screen.getByText(/Total learning time/)).toHaveTextContent("15 min");

    // A reply that left before the change doesn't bring the running timer back.
    await act(async () => answerHeartbeat());
    await advance(0);
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();
    expect(screen.getByText("Learnt")).toBeInTheDocument();
  });
});
