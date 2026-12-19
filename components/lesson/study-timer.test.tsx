import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  INITIAL_TIMER_STATE,
  heartbeatTimer,
  pauseTimer as pauseTransition,
  resumeTimer as resumeTransition,
  startLearning as startTransition,
  toTimerSnapshot,
  type TimerSnapshot,
  type TimerState,
} from "@/lib/progress";

// A fake server: the actions apply the real pure transitions to one stored state.
const server = vi.hoisted(() => ({ state: null as unknown as TimerState, fail: false }));
const actions = vi.hoisted(() => ({
  startLearning: vi.fn(),
  pauseTimer: vi.fn(),
  resumeTimer: vi.fn(),
  timerHeartbeat: vi.fn(),
}));
vi.mock("@/app/actions/timer", () => actions);
vi.mock("@/app/actions/progress", () => ({ markSectionRead: vi.fn() }));
vi.mock("@/app/actions/notes", () => ({ saveNotes: vi.fn() }));

function respond(transition: (state: TimerState, now: Date) => TimerState) {
  if (server.fail) return Promise.resolve({ ok: false as const, error: "Server said no." });
  const now = new Date();
  server.state = transition(server.state, now);
  return Promise.resolve({ ok: true as const, timer: toTimerSnapshot(server.state, now) });
}

const { LearnProgressProvider } = await import("./learn-progress");
const { LearnTopBar } = await import("./learn-top-bar");
const { ReadProgressProvider } = await import("./read-progress");

const T0 = new Date("2026-12-18T10:00:00Z");
let visibility: DocumentVisibilityState = "visible";

function setVisibility(value: DocumentVisibilityState) {
  visibility = value;
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

/** Moves the fake clock and lets queued server actions settle. */
async function advance(seconds: number) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(seconds * 1000);
  });
}

async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
}

function renderBar(state: TimerState, { showGuide = false }: { showGuide?: boolean } = {}) {
  server.state = state;
  const snapshot: TimerSnapshot = toTimerSnapshot(state, new Date());
  return render(
    <LearnProgressProvider topicId="t1" quizPassed={false} notes={{ learned: "", future: "", mistakes: "" }}>
      <ReadProgressProvider sectionIds={["s1"]} initialReadIds={[]}>
        <LearnTopBar topicId="t1" number={1} title="Databases" timer={snapshot} showGuide={showGuide} />
      </ReadProgressProvider>
    </LearnProgressProvider>,
  );
}

const clock = () => screen.getByRole("timer").textContent;
const inProgress = (fields: Partial<TimerState> = {}): TimerState => ({
  ...INITIAL_TIMER_STATE,
  status: "IN_PROGRESS",
  startedAt: T0,
  ...fields,
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval", "setTimeout", "clearTimeout"] });
  vi.setSystemTime(T0);
  visibility = "visible";
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => visibility });
  server.fail = false;
  actions.startLearning.mockReset().mockImplementation(() => respond(startTransition));
  actions.pauseTimer
    .mockReset()
    .mockImplementation(({ manual, idleSeconds }: { manual: boolean; idleSeconds?: number }) =>
      respond((s, now) => pauseTransition(s, now, { manual, idleSeconds })),
    );
  actions.resumeTimer
    .mockReset()
    .mockImplementation(({ manual }: { manual: boolean }) => respond((s, now) => resumeTransition(s, now, { manual })));
  actions.timerHeartbeat.mockReset().mockImplementation(() => respond(heartbeatTimer));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("study timer in the Learn view", () => {
  it("'Start learning' starts the timer and moves the topic to In progress", async () => {
    renderBar(INITIAL_TIMER_STATE);
    expect(screen.getByText("Not started")).toBeInTheDocument();
    expect(screen.queryByRole("timer")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Start learning" }));
    await flush();
    expect(actions.startLearning).toHaveBeenCalledWith({ topicId: "t1" });
    expect(screen.getByText("In progress")).toBeInTheDocument();
    expect(server.state.status).toBe("IN_PROGRESS");

    await advance(65);
    expect(clock()).toBe("1:05");
  });

  it("doesn't start by itself on a topic that hasn't been started", async () => {
    renderBar(INITIAL_TIMER_STATE);
    await advance(5);
    fireEvent.keyDown(window);
    await flush();
    expect(actions.resumeTimer).not.toHaveBeenCalled();
    expect(actions.startLearning).not.toHaveBeenCalled();
  });

  it("resumes an automatically paused topic when the page opens", async () => {
    renderBar(inProgress({ activeSeconds: 600 }));
    await flush();
    expect(actions.resumeTimer).toHaveBeenCalledWith({ topicId: "t1", manual: false });
    expect(clock()).toBe("10:00");
    await advance(3);
    expect(clock()).toBe("10:03");
  });

  it("keeps counting across a reload from the server's timestamps", async () => {
    // Running since 90 s ago, last heartbeat 30 s ago (the page was just reloaded).
    vi.setSystemTime(new Date(T0.getTime() + 90_000));
    renderBar(
      inProgress({ activeSeconds: 60, timerRunningSince: T0, timerLastSeenAt: new Date(T0.getTime() + 60_000) }),
    );
    expect(clock()).toBe("2:30");
    await flush();
    expect(actions.timerHeartbeat).toHaveBeenCalledTimes(1);
    expect(server.state.timerRunningSince).toEqual(T0);
    await advance(10);
    expect(clock()).toBe("2:40");
  });

  it("manual pause stops the clock and isn't undone by activity; Resume restarts it", async () => {
    renderBar(inProgress());
    await advance(30);
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    await flush();
    expect(actions.pauseTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: true });
    expect(screen.getByText("Paused")).toBeInTheDocument();
    expect(server.state).toMatchObject({ activeSeconds: 30, timerRunningSince: null, timerPausedManually: true });

    await advance(120);
    fireEvent.pointerMove(window);
    setVisibility("hidden");
    setVisibility("visible");
    await flush();
    expect(clock()).toBe("0:30");
    expect(actions.resumeTimer).toHaveBeenCalledTimes(1); // only the one on page open

    fireEvent.click(screen.getByRole("button", { name: "Resume" }));
    await flush();
    expect(actions.resumeTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: true });
    await advance(5);
    expect(clock()).toBe("0:35");
  });

  it("pauses while the tab is hidden and resumes when it's visible again", async () => {
    renderBar(inProgress());
    await advance(20);
    setVisibility("hidden");
    await flush();
    expect(actions.pauseTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: false, idleSeconds: undefined });
    expect(screen.getByText("Paused · tab hidden")).toBeInTheDocument();

    await advance(600); // ten minutes in another tab
    expect(clock()).toBe("0:20");
    setVisibility("visible");
    await flush();
    expect(server.state.timerPausedManually).toBe(false);
    await advance(10);
    expect(clock()).toBe("0:30");
    expect(server.state.activeSeconds).toBe(20);
  });

  it("pauses after 5 idle minutes without counting them, and resumes on activity", async () => {
    renderBar(inProgress());
    await advance(60);
    fireEvent.keyDown(window); // last activity at 1:00
    await advance(299);
    expect(actions.pauseTimer).not.toHaveBeenCalled();
    await advance(1);
    expect(actions.pauseTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: false, idleSeconds: 300 });
    expect(screen.getByText("Paused · idle")).toBeInTheDocument();
    expect(clock()).toBe("1:00");
    expect(server.state.activeSeconds).toBe(60);

    await advance(60);
    fireEvent.scroll(window);
    await flush();
    expect(actions.resumeTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: false });
    await advance(5);
    expect(clock()).toBe("1:05");
  });

  it("sends a heartbeat every minute while running", async () => {
    renderBar(inProgress());
    await flush();
    for (let i = 0; i < 3; i++) {
      fireEvent.pointerMove(window); // stay active
      await advance(60);
    }
    expect(actions.timerHeartbeat).toHaveBeenCalledTimes(3);
    expect(server.state.timerLastSeenAt?.getTime()).toBe(T0.getTime() + 180_000);
  });

  it("pauses when the page is left", async () => {
    const { unmount } = renderBar(inProgress());
    await advance(42);
    unmount();
    await flush();
    expect(actions.pauseTimer).toHaveBeenLastCalledWith({ topicId: "t1", manual: false });
    expect(server.state).toMatchObject({ activeSeconds: 42, timerRunningSince: null, timerPausedManually: false });
  });

  it("pauses at once when opened in a background tab", async () => {
    visibility = "hidden";
    renderBar(inProgress({ timerRunningSince: T0, timerLastSeenAt: T0 }));
    await flush();
    expect(actions.pauseTimer).toHaveBeenCalledWith({ topicId: "t1", manual: false, idleSeconds: undefined });
    expect(actions.resumeTimer).not.toHaveBeenCalled();
  });

  it("shows an error when the server rejects a change", async () => {
    renderBar(inProgress());
    await flush();
    server.fail = true;
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    await flush();
    expect(screen.getByRole("alert")).toHaveTextContent("Server said no.");
    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("shows an error when the server can't be reached", async () => {
    renderBar(inProgress());
    await flush();
    actions.pauseTimer.mockRejectedValueOnce(new Error("offline"));
    fireEvent.click(screen.getByRole("button", { name: "Pause" }));
    await flush();
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't reach the server");
  });

  it("shows the total time without controls once the topic is learnt", async () => {
    renderBar({ ...INITIAL_TIMER_STATE, status: "LEARNT", activeSeconds: 3900 });
    await advance(5);
    expect(screen.getByText(/Total learning time/)).toHaveTextContent("1 h 05 min");
    expect(screen.queryByRole("button", { name: /Pause|Resume|Start learning/ })).not.toBeInTheDocument();
    fireEvent.keyDown(window);
    await flush();
    expect(actions.resumeTimer).not.toHaveBeenCalled();
  });
});

describe("help link in the Learn view's top bar", () => {
  it("links students to the guide's 'Studying a topic' section", async () => {
    renderBar(INITIAL_TIMER_STATE, { showGuide: true });
    await flush();
    expect(screen.getByRole("link", { name: "How does this work?" })).toHaveAttribute("href", "/guide#studying-a-topic");
  });

  it("is hidden for admins (no showGuide)", async () => {
    renderBar(INITIAL_TIMER_STATE);
    await flush();
    expect(screen.queryByRole("link", { name: "How does this work?" })).not.toBeInTheDocument();
  });
});
