import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const markSectionRead = vi.hoisted(() => vi.fn());
vi.mock("@/app/actions/progress", () => ({ markSectionRead }));
vi.mock("@/app/actions/timer", () => ({
  startLearning: vi.fn(),
  pauseTimer: vi.fn(),
  resumeTimer: vi.fn(),
  timerHeartbeat: vi.fn(),
}));
vi.mock("@/app/actions/notes", () => ({ saveNotes: vi.fn() }));

const { LearnProgressProvider } = await import("./learn-progress");
const { LearnTopBar } = await import("./learn-top-bar");
const { LessonSection } = await import("./lesson-section");
const { ReadProgressProvider } = await import("./read-progress");
const { SectionToc } = await import("./section-toc");

// A controllable IntersectionObserver: tests decide when an element is on screen.
type Observer = { callback: IntersectionObserverCallback; elements: Element[] };
let observers: Observer[] = [];
class FakeIntersectionObserver {
  private observer: Observer;
  constructor(callback: IntersectionObserverCallback) {
    this.observer = { callback, elements: [] };
    observers.push(this.observer);
  }
  observe(element: Element) {
    this.observer.elements.push(element);
  }
  disconnect() {
    observers = observers.filter((o) => o !== this.observer);
  }
  unobserve() {}
  takeRecords() {
    return [];
  }
}

function setVisible(sectionTitle: string, visible: boolean) {
  const section = screen.getByRole("region", { name: sectionTitle });
  for (const observer of observers) {
    for (const element of observer.elements) {
      if (section.contains(element)) {
        act(() =>
          observer.callback(
            [{ isIntersecting: visible, target: element } as IntersectionObserverEntry],
            observer as unknown as IntersectionObserver,
          ),
        );
      }
    }
  }
}

const sections = [
  { id: "s1", anchor: "section-intro", title: "Introduction" },
  { id: "s2", anchor: "section-keys", title: "Keys" },
];

function renderLesson(initialReadIds: string[] = []) {
  return render(
    <LearnProgressProvider topicId="t1" quizPassed={false} notes={{ learned: "", future: "", mistakes: "" }}>
      <ReadProgressProvider sectionIds={sections.map((s) => s.id)} initialReadIds={initialReadIds}>
        <LearnTopBar
          topicId="t1"
          number={1}
          title="Databases"
          timer={{ status: "LEARNT", activeSeconds: 0, runningSince: null, lastSeenAt: null, pausedManually: false, serverNow: 0 }}
        />
        <SectionToc sections={sections} />
        {sections.map((s) => (
          <LessonSection key={s.id} id={s.id} anchor={s.anchor} title={s.title}>
            <p>Body of {s.title}</p>
          </LessonSection>
        ))}
      </ReadProgressProvider>
    </LearnProgressProvider>,
  );
}

const readStep = () => screen.getByRole("list", { name: "Steps to learn this topic" }).querySelector('[data-step="read"]')!;

beforeEach(() => {
  observers = [];
  vi.stubGlobal("IntersectionObserver", FakeIntersectionObserver);
  markSectionRead.mockReset().mockResolvedValue({ ok: true, learnt: null });
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("lesson read tracking", () => {
  it("shows the saved read state in sections, TOC and top bar", () => {
    renderLesson(["s1"]);
    expect(within(screen.getByRole("region", { name: /Introduction/ })).getByText("Section read")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Keys" })).getByRole("button", { name: "Mark read" })).toBeInTheDocument();
    expect(screen.getAllByText("1/2 read")).not.toHaveLength(0);
    expect(readStep()).toHaveTextContent("1/2");
    expect(readStep()).not.toHaveAttribute("data-done");
    expect(screen.getByRole("progressbar", { name: "Lesson read" })).toHaveAttribute("aria-valuenow", "50");
  });

  it("marks a section read with the button and completes the read step", async () => {
    renderLesson(["s1"]);
    fireEvent.click(screen.getByRole("button", { name: "Mark read" }));
    expect(markSectionRead).toHaveBeenCalledWith({ sectionId: "s2" });
    // Optimistic: the UI updates before the server answers.
    expect(readStep()).toHaveAttribute("data-done");
    expect(screen.queryByRole("button", { name: "Mark read" })).not.toBeInTheDocument();
    expect(screen.getByRole("progressbar", { name: "Lesson read" })).toHaveAttribute("aria-valuenow", "100");
    await waitFor(() => expect(screen.getAllByText("2/2 read")).not.toHaveLength(0));
  });

  it("announces when reading the last section made the topic Learnt", async () => {
    markSectionRead.mockResolvedValue({
      ok: true,
      learnt: {
        timer: { status: "LEARNT", activeSeconds: 1800, runningSince: null, lastSeenAt: null, pausedManually: false, serverNow: 0 },
        reviewDueAt: "2026-12-21T09:00:00.000Z",
      },
    });
    renderLesson(["s1"]);
    fireEvent.click(screen.getByRole("button", { name: "Mark read" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Topic learnt!");
    expect(screen.getByRole("status")).toHaveTextContent("first review is due on 21 Dec");
    expect(screen.getByText(/Total learning time/)).toHaveTextContent("30 min");
    fireEvent.click(within(screen.getByRole("status")).getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("marks a section read when its end is on screen after the user scrolls", () => {
    renderLesson();
    setVisible("Introduction", true);
    // Visible on load but not scrolled yet: not read.
    expect(markSectionRead).not.toHaveBeenCalled();
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(markSectionRead).toHaveBeenCalledTimes(1);
    expect(markSectionRead).toHaveBeenCalledWith({ sectionId: "s1" });

    // The other section only once its end comes into view.
    setVisible("Keys", false);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(markSectionRead).toHaveBeenCalledTimes(1);
    setVisible("Keys", true);
    expect(markSectionRead).toHaveBeenLastCalledWith({ sectionId: "s2" });
    expect(markSectionRead).toHaveBeenCalledTimes(2);
  });

  it("rolls back and reports a failed save, and doesn't auto-retry", async () => {
    markSectionRead.mockResolvedValue({ ok: false, error: "This section no longer exists. Reload the page." });
    renderLesson();
    fireEvent.click(screen.getAllByRole("button", { name: "Mark read" })[0]);
    expect(await screen.findByRole("alert")).toHaveTextContent("no longer exists");
    expect(within(screen.getByRole("region", { name: "Introduction" })).getByRole("button", { name: "Mark read" })).toBeInTheDocument();

    setVisible("Introduction", true);
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(markSectionRead).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("reports a network failure", async () => {
    markSectionRead.mockRejectedValue(new Error("offline"));
    renderLesson();
    fireEvent.click(screen.getAllByRole("button", { name: "Mark read" })[1]);
    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't save your reading progress");
  });

  it("links TOC entries to section anchors", () => {
    renderLesson();
    const toc = screen.getAllByRole("navigation", { name: /Lesson contents/ })[0];
    expect(within(toc).getByRole("link", { name: /Keys/ })).toHaveAttribute("href", "#section-keys");
    expect(document.getElementById("section-keys")).not.toBeNull();
  });
});
