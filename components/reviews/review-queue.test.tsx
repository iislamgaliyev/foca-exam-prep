import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { ReviewItem, ReviewQueue as Queue } from "@/lib/review-store";

import { ReviewQueue } from "./review-queue";

const now = new Date("2026-12-21T10:00:00Z");

function item(id: string, number: number, stage: number, dueAt: string, inProgress = false): ReviewItem {
  return { id, stage, dueAt: new Date(dueAt), inProgress, topic: { id: `t${number}`, number, slug: `topic-${number}`, title: `Topic ${number}` } };
}

function queue(fields: Partial<Queue["groups"]> = {}, totals: Partial<Omit<Queue, "groups">> = {}): Queue {
  return {
    groups: { overdue: [], today: [], upcoming: [], ...fields },
    masteredCount: 0,
    completedCount: 0,
    reviewSeconds: 0,
    ...totals,
  };
}

describe("ReviewQueue", () => {
  it("lists overdue, due-today and upcoming reviews with the right actions", () => {
    render(
      <ReviewQueue
        now={now}
        queue={queue(
          {
            overdue: [item("a", 3, 1, "2026-12-19T09:00:00Z")],
            today: [item("b", 7, 2, "2026-12-21T15:00:00Z", true)],
            upcoming: [item("c", 12, 3, "2026-12-25T09:00:00Z")],
          },
          { masteredCount: 2, reviewSeconds: 1500 },
        )}
      />,
    );

    const overdue = screen.getByRole("region", { name: /Overdue/ });
    expect(within(overdue).getByText("2 days overdue")).toBeInTheDocument();
    expect(within(overdue).getByRole("link", { name: /Start review/ })).toHaveAttribute("href", "/reviews/topic-3");

    const today = screen.getByRole("region", { name: /Due today/ });
    expect(within(today).getByText("Review 2 of 3")).toBeInTheDocument();
    // A review quiz already started can be continued.
    expect(within(today).getByRole("link", { name: /Continue review/ })).toHaveAttribute("href", "/reviews/topic-7");

    const upcoming = screen.getByRole("region", { name: /Upcoming/ });
    expect(within(upcoming).getByText("Due in 4 days")).toBeInTheDocument();
    expect(within(upcoming).queryByRole("link", { name: /review/i })).not.toBeInTheDocument();
    expect(within(upcoming).getByRole("link", { name: "Open lesson" })).toHaveAttribute("href", "/topics/topic-12");

    expect(screen.getByText("Due now").nextElementSibling).toHaveTextContent("2");
    expect(screen.getByText("Mastered").nextElementSibling).toHaveTextContent("2");
    expect(screen.getByText("Review time").nextElementSibling).toHaveTextContent("25 min");
  });

  it("hides an empty overdue section and shows empty states for the others", () => {
    render(<ReviewQueue now={now} queue={queue({}, { masteredCount: 1 })} />);
    expect(screen.queryByRole("region", { name: /Overdue/ })).not.toBeInTheDocument();
    expect(screen.getByText("Nothing due today.")).toBeInTheDocument();
    expect(screen.getByText("No reviews scheduled yet.")).toBeInTheDocument();
    expect(screen.getByText("Review time").nextElementSibling).toHaveTextContent("—");
  });
});
