import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { DailyStudy, QuizPoint, TopicTime } from "@/lib/stats";
import type { StatsData } from "@/lib/stats-queries";

// Recharts needs real layout to draw; the charts get their data and are checked here.
vi.mock("./stats-charts", () => ({
  DailyStudyChart: ({ data }: { data: DailyStudy[] }) => <div data-testid="daily-chart">{data.length} days</div>,
  TopicTimeChart: ({ data }: { data: TopicTime[] }) => <div data-testid="topic-chart">{data.length} topics</div>,
  QuizScoreChart: ({ data }: { data: QuizPoint[] }) => <div data-testid="quiz-chart">{data.length} attempts</div>,
}));

const { StatsView, RECENT_ATTEMPTS } = await import("./stats-view");

const day = (date: string, learnSeconds = 0, reviewSeconds = 0): DailyStudy => ({ date, learnSeconds, reviewSeconds });

function quiz(i: number, passed: boolean, kind: "LEARN" | "REVIEW" = "LEARN"): QuizPoint {
  return {
    id: `q${i}`,
    at: new Date(Date.UTC(2026, 11, 10 + i, 10)).toISOString(),
    topicNumber: i,
    topicTitle: `Topic ${i}`,
    kind,
    score: passed ? 18 : 12,
    total: 20,
    percent: passed ? 90 : 60,
    passed,
  };
}

function data(overrides: Partial<StatsData> = {}): StatsData {
  return {
    topicTimes: [
      { number: 1, title: "Relational databases", slug: "relational", learnSeconds: 3600, reviewSeconds: 300 },
      { number: 4, title: "Least squares", slug: "least-squares", learnSeconds: 1200, reviewSeconds: 0 },
    ],
    daily: [day("2026-12-21", 1800), day("2026-12-22", 600, 300)],
    quizzes: [quiz(1, false), quiz(2, true), quiz(3, true, "REVIEW")],
    learnSeconds: 4800,
    reviewSeconds: 300,
    learntCount: 1,
    totalTopics: 22,
    ...overrides,
  };
}

describe("StatsView", () => {
  it("shows totals and the three charts with their data", () => {
    render(<StatsView data={data()} />);
    expect(screen.getByText("Learning time").nextElementSibling).toHaveTextContent("1 h 20 min");
    expect(screen.getByText("Review time").nextElementSibling).toHaveTextContent("5 min");
    expect(screen.getByText("Topics learnt").nextElementSibling).toHaveTextContent("1/22");
    expect(screen.getByText("Quizzes passed").nextElementSibling).toHaveTextContent("2/3");

    expect(screen.getByRole("img", { name: /study time per day; 45 min in total/ })).toContainElement(
      screen.getByTestId("daily-chart"),
    );
    expect(screen.getByTestId("topic-chart")).toHaveTextContent("2 topics");
    expect(screen.getByTestId("quiz-chart")).toHaveTextContent("3 attempts");
  });

  it("lists time per topic in a table and the latest attempts newest first", () => {
    render(<StatsView data={data()} />);
    const perTopic = screen.getByRole("region", { name: "Time per topic" });
    const rows = within(perTopic).getAllByRole("row");
    expect(rows[1]).toHaveTextContent("1. Relational databases1 h 00 min5 min");
    expect(rows[2]).toHaveTextContent("4. Least squares20 min—");

    const quizzes = screen.getByRole("region", { name: "Quiz score history" });
    const attempts = within(quizzes).getAllByRole("row").slice(1);
    expect(attempts.map((r) => r.textContent)).toEqual([
      expect.stringContaining("Topic 3Review18/20 (90%) passed"),
      expect.stringContaining("Topic 2Practice18/20 (90%) passed"),
      expect.stringContaining("Topic 1Practice12/20 (60%) not passed"),
    ]);
  });

  it(`limits the attempts table to the latest ${RECENT_ATTEMPTS}`, () => {
    const many = Array.from({ length: 14 }, (_, i) => quiz(i + 1, true));
    render(<StatsView data={data({ quizzes: many })} />);
    const quizzes = screen.getByRole("region", { name: "Quiz score history" });
    expect(within(quizzes).getAllByRole("row")).toHaveLength(RECENT_ATTEMPTS + 1);
    expect(within(quizzes).getByText(`Latest ${RECENT_ATTEMPTS} attempts`)).toBeInTheDocument();
  });

  it("shows an empty state in each chart without data", () => {
    render(
      <StatsView
        data={data({ topicTimes: [], daily: [day("2026-12-22")], quizzes: [], learnSeconds: 0, reviewSeconds: 0 })}
      />,
    );
    expect(screen.getByText(/No study time in the last 14 days/)).toBeInTheDocument();
    expect(screen.getByText("No topic has any study time yet.")).toBeInTheDocument();
    expect(screen.getByText(/No quizzes finished yet/)).toBeInTheDocument();
    expect(screen.queryByTestId("daily-chart")).not.toBeInTheDocument();
    expect(screen.getByText("Quizzes passed").nextElementSibling).toHaveTextContent("—");
  });
});
