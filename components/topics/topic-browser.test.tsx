import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { TopicOverview } from "@/lib/topics";

import { TopicBrowser } from "./topic-browser";

function overview(number: number, overrides: Partial<TopicOverview> = {}): TopicOverview {
  return {
    id: `t${number}`,
    number,
    slug: `topic-${number}`,
    title: `Topic ${number}`,
    category: number <= 12 ? "INFORMATICS" : "ECONOMICS",
    summary: "",
    estimatedMinutes: 60,
    status: "NOT_STARTED",
    read: { read: 0, total: 4, complete: false },
    steps: { read: false, quiz: false, notes: false },
    timeSpent: 0,
    nextReviewAt: null,
    ...overrides,
  };
}

const topics = [
  overview(1, {
    title: "Database systems",
    status: "LEARNT",
    read: { read: 4, total: 4, complete: true },
    steps: { read: true, quiz: true, notes: true },
    timeSpent: 3900,
    nextReviewAt: new Date("2026-12-21T09:00:00Z"),
  }),
  overview(2, { title: "ER modelling", status: "IN_PROGRESS", read: { read: 1, total: 4, complete: false } }),
  overview(13, { title: "Present value and bonds", summary: "Annuities" }),
];

const cardTitles = () => screen.queryAllByRole("heading", { level: 3 }).map((h) => h.textContent);

describe("TopicBrowser", () => {
  it("groups topic cards by category with links to the Learn view", () => {
    render(<TopicBrowser topics={topics} />);
    const informatics = screen.getByRole("region", { name: "Informatics and Natural Science" });
    const economics = screen.getByRole("region", { name: "Human and Economic Knowledge" });
    expect(within(informatics).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual([
      "/topics/topic-1",
      "/topics/topic-2",
    ]);
    expect(within(economics).getByRole("link")).toHaveAttribute("href", "/topics/topic-13");
  });

  it("shows status, step dots, read progress, time and next review on a card", () => {
    render(<TopicBrowser topics={topics} />);
    const card = screen.getByRole("link", { name: /Database systems/ });
    expect(within(card).getByText("Learnt")).toBeInTheDocument();
    expect(within(card).getByRole("img", { name: /3 of 3 steps done/ })).toBeInTheDocument();
    expect(within(card).getByText("4/4 sections read")).toBeInTheDocument();
    expect(within(card).getByText("1 h 05 min")).toBeInTheDocument();
    expect(within(card).getByText("Review 21 Dec")).toBeInTheDocument();

    const fresh = screen.getByRole("link", { name: /Present value/ });
    expect(within(fresh).getByRole("img", { name: /0 of 3 steps done/ })).toBeInTheDocument();
    expect(within(fresh).queryByText(/^Review/)).not.toBeInTheDocument();
  });

  it("searches by text and by number", () => {
    render(<TopicBrowser topics={topics} />);
    const search = screen.getByRole("searchbox", { name: "Search topics" });
    fireEvent.change(search, { target: { value: "annuities" } });
    expect(cardTitles()).toEqual(["Present value and bonds"]);
    expect(screen.queryByRole("region", { name: "Informatics and Natural Science" })).not.toBeInTheDocument();
    fireEvent.change(search, { target: { value: "2" } });
    expect(cardTitles()).toEqual(["ER modelling"]);
  });

  it("filters by status (with counts) and by category", () => {
    render(<TopicBrowser topics={topics} />);
    const inProgress = screen.getByRole("button", { name: /In progress/ });
    expect(inProgress).toHaveTextContent("1");
    fireEvent.click(inProgress);
    expect(inProgress).toHaveAttribute("aria-pressed", "true");
    expect(cardTitles()).toEqual(["ER modelling"]);

    fireEvent.click(screen.getByRole("button", { name: /All/ }));
    fireEvent.change(screen.getByLabelText("Category"), { target: { value: "ECONOMICS" } });
    expect(cardTitles()).toEqual(["Present value and bonds"]);
  });

  it("shows an empty state that clears the filters", () => {
    render(<TopicBrowser topics={topics} />);
    fireEvent.change(screen.getByRole("searchbox"), { target: { value: "quantum" } });
    expect(screen.getByText("No topics match")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(cardTitles()).toHaveLength(3);
    expect(screen.getByRole("searchbox")).toHaveValue("");
  });
});
