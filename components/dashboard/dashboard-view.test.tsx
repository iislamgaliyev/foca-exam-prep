import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ReviewItem } from "@/lib/review-store";
import { computePace, summarizeProgress } from "@/lib/stats";
import type { DashboardData } from "@/lib/stats-queries";
import type { TopicOverview } from "@/lib/topics";

import { DashboardView } from "./dashboard-view";

const now = new Date("2026-12-22T11:00:00Z");

function overview(number: number, status: TopicOverview["status"], timeSpent = 0): TopicOverview {
  return {
    id: `t${number}`,
    number,
    slug: `topic-${number}`,
    title: `Topic ${number}`,
    category: number <= 12 ? "INFORMATICS" : "ECONOMICS",
    summary: "",
    estimatedMinutes: 75,
    status,
    read: { read: 1, total: 3, complete: false },
    steps: { read: false, quiz: status !== "NOT_STARTED", notes: false },
    timeSpent,
    nextReviewAt: null,
  };
}

function review(id: string, number: number, dueAt: string, inProgress = false): ReviewItem {
  return {
    id,
    stage: 2,
    dueAt: new Date(dueAt),
    inProgress,
    topic: { id: `t${number}`, number, slug: `topic-${number}`, title: `Topic ${number}` },
  };
}

function data(overrides: Partial<DashboardData> = {}): DashboardData {
  const topics = [overview(1, "LEARNT", 3600), overview(2, "MASTERED", 1800), overview(3, "IN_PROGRESS", 900), overview(13, "NOT_STARTED")];
  const progress = summarizeProgress(topics);
  return {
    topics,
    progress,
    pace: computePace({ learnt: progress.learnt, total: progress.total, startDay: "2026-12-18", today: "2026-12-22" }),
    streak: { current: 3, longest: 3, studiedToday: true },
    learnSeconds: 6300,
    reviewSeconds: 600,
    todaySeconds: 1500,
    dueReviews: [review("r1", 1, "2026-12-21T09:00:00Z"), review("r2", 2, "2026-12-22T15:00:00Z", true)],
    nextReview: null,
    suggestions: [topics[2], topics[3]],
    ...overrides,
  };
}

describe("DashboardView", () => {
  it("shows the countdown, the progress ring and the pace", () => {
    render(<DashboardView data={data()} now={now} />);
    expect(screen.getByTestId("countdown")).toHaveTextContent("16 days to go");
    const ring = screen.getByRole("meter", { name: "Topics learnt" });
    expect(ring).toHaveAttribute("aria-valuenow", "2");
    expect(ring).toHaveAttribute("aria-valuemax", "4");
    expect(screen.getByText(/2 of 4 topics learnt \(1 mastered\) · 1 in progress/)).toBeInTheDocument();
    const pace = screen.getByRole("region", { name: "On track" });
    expect(pace).toHaveAttribute("data-pace", "on-track");
    expect(within(pace).getByText(/2 to go in 10 days/)).toBeInTheDocument();
  });

  it("shows total time, today's time, the streak and mastered count", () => {
    render(<DashboardView data={data()} now={now} />);
    expect(screen.getByText("Total study time").nextElementSibling).toHaveTextContent("1 h 55 min");
    expect(screen.getByText("10 min of it reviewing")).toBeInTheDocument();
    expect(screen.getByText("Studied today").nextElementSibling).toHaveTextContent("25 min");
    expect(screen.getByText("Study streak").nextElementSibling).toHaveTextContent("3 days");
    expect(screen.getByText("Mastered").nextElementSibling).toHaveTextContent("1/4");
  });

  it("lists due reviews and suggested topics in the Today panel", () => {
    render(<DashboardView data={data()} now={now} />);
    const today = screen.getByRole("region", { name: "Today" });
    expect(within(today).getByRole("link", { name: /Topic 1.*1 day overdue.*Start/ })).toHaveAttribute("href", "/reviews/topic-1");
    expect(within(today).getByRole("link", { name: /Topic 2.*Due today.*Continue/ })).toHaveAttribute("href", "/reviews/topic-2");
    expect(within(today).getByRole("link", { name: /Topic 3.*15 min so far/ })).toHaveAttribute("href", "/topics/topic-3");
    expect(within(today).getByRole("link", { name: /Topic 13.*About 75 min/ })).toHaveAttribute("href", "/topics/topic-13");
  });

  it("shows progress per category", () => {
    render(<DashboardView data={data()} now={now} />);
    const informatics = screen.getByRole("progressbar", { name: "Informatics and Natural Science: topics learnt" });
    expect(informatics).toHaveAttribute("aria-valuenow", "2");
    expect(informatics).toHaveAttribute("aria-valuemax", "3");
    expect(screen.getByText("2 learnt · 1 in progress · 0 not started")).toBeInTheDocument();
    expect(screen.getByText("0 learnt · 0 in progress · 1 not started")).toBeInTheDocument();
  });

  it("has empty states for no reviews and no topics left, and warns when behind", () => {
    const topics = [overview(1, "NOT_STARTED"), overview(2, "NOT_STARTED")];
    render(
      <DashboardView
        now={now}
        data={data({
          topics,
          progress: summarizeProgress(topics),
          pace: computePace({ learnt: 0, total: 2, startDay: "2026-12-18", today: "2026-12-30" }),
          streak: { current: 2, longest: 2, studiedToday: false },
          dueReviews: [],
          nextReview: review("r9", 5, "2026-12-26T09:00:00Z"),
          suggestions: [],
          todaySeconds: 0,
        })}
      />,
    );
    expect(screen.getByText(/No reviews due today\. Next: Topic 5, 26 Dec\./)).toBeInTheDocument();
    expect(screen.getByText(/Every topic is learnt\. Keep up with your reviews until the exam\./)).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Behind pace" })).toHaveAttribute("data-pace", "behind");
    expect(screen.getByText("Study today to keep it going")).toBeInTheDocument();
    expect(screen.getByText("Studied today").nextElementSibling).toHaveTextContent("—");
  });
});
