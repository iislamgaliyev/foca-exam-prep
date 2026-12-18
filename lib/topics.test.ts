import { describe, expect, it } from "vitest";

import {
  EMPTY_FILTER,
  buildTopicOverviews,
  filterTopics,
  groupByCategory,
  parseLearnTab,
  sectionAnchor,
  type TopicOverviewInput,
} from "./topics";

const now = new Date("2026-12-18T12:00:00Z");

function topic(number: number, overrides: Partial<TopicOverviewInput["topics"][number]> = {}) {
  return {
    id: `t${number}`,
    number,
    slug: `topic-${number}`,
    title: `Topic ${number}`,
    category: number <= 12 ? ("INFORMATICS" as const) : ("ECONOMICS" as const),
    summary: "",
    estimatedMinutes: 60,
    sectionIds: [`t${number}-s1`, `t${number}-s2`],
    ...overrides,
  };
}

const emptyInput: TopicOverviewInput = {
  topics: [],
  readSectionIds: [],
  progress: [],
  passedQuizTopicIds: [],
  notes: [],
  openReviews: [],
};

describe("buildTopicOverviews", () => {
  it("defaults to not started with nothing done", () => {
    const [overview] = buildTopicOverviews({ ...emptyInput, topics: [topic(1)] }, now);
    expect(overview).toMatchObject({
      id: "t1",
      status: "NOT_STARTED",
      read: { read: 0, total: 2, complete: false },
      steps: { read: false, quiz: false, notes: false },
      timeSpent: 0,
      nextReviewAt: null,
    });
    expect(overview).not.toHaveProperty("sectionIds");
  });

  it("combines reads, progress, quiz, notes and reviews per topic", () => {
    const overviews = buildTopicOverviews(
      {
        topics: [topic(2), topic(1)],
        readSectionIds: ["t1-s1", "t1-s2", "t2-s1"],
        progress: [
          { topicId: "t1", status: "IN_PROGRESS", activeSeconds: 600, timerRunningSince: new Date("2026-12-18T11:59:00Z") },
        ],
        passedQuizTopicIds: ["t1"],
        notes: [
          { topicId: "t1", learned: "a", future: "b", mistakes: "c" },
          { topicId: "t2", learned: "a", future: "", mistakes: "c" },
        ],
        openReviews: [
          { topicId: "t2", dueAt: new Date("2026-12-25T00:00:00Z") },
          { topicId: "t2", dueAt: new Date("2026-12-21T00:00:00Z") },
        ],
      },
      now,
    );

    expect(overviews.map((o) => o.number)).toEqual([1, 2]);
    const [first, second] = overviews;
    expect(first.status).toBe("IN_PROGRESS");
    expect(first.steps).toEqual({ read: true, quiz: true, notes: true });
    expect(first.timeSpent).toBe(660);
    expect(second.read).toEqual({ read: 1, total: 2, complete: false });
    expect(second.steps).toEqual({ read: false, quiz: false, notes: false });
    expect(second.nextReviewAt).toEqual(new Date("2026-12-21T00:00:00Z"));
  });
});

describe("filterTopics", () => {
  const topics = [
    { number: 1, title: "Database systems", summary: "Relational model, keys", status: "LEARNT" as const, category: "INFORMATICS" as const },
    { number: 7, title: "Regression", summary: "Time series analysis", status: "IN_PROGRESS" as const, category: "INFORMATICS" as const },
    { number: 13, title: "Present value", summary: "Bonds and annuities", status: "NOT_STARTED" as const, category: "ECONOMICS" as const },
    { number: 17, title: "Promotion", summary: "Distribution channels", status: "NOT_STARTED" as const, category: "ECONOMICS" as const },
  ];
  const numbers = (filter: Partial<typeof EMPTY_FILTER>) =>
    filterTopics(topics, { ...EMPTY_FILTER, ...filter }).map((t) => t.number);

  it("returns everything with an empty filter", () => {
    expect(numbers({})).toEqual([1, 7, 13, 17]);
    expect(numbers({ query: "   " })).toEqual([1, 7, 13, 17]);
  });

  it("searches title and summary, case- and accent-insensitively, all words", () => {
    expect(numbers({ query: "REGRESSION" })).toEqual([7]);
    expect(numbers({ query: "bonds" })).toEqual([13]);
    expect(numbers({ query: "rélational keys" })).toEqual([1]);
    expect(numbers({ query: "bonds regression" })).toEqual([]);
  });

  it("matches a bare number against the topic number", () => {
    expect(numbers({ query: "7" })).toEqual([7]);
    expect(numbers({ query: "13" })).toEqual([13]);
  });

  it("filters by status and category, combined with search", () => {
    expect(numbers({ status: "NOT_STARTED" })).toEqual([13, 17]);
    expect(numbers({ category: "INFORMATICS" })).toEqual([1, 7]);
    expect(numbers({ status: "NOT_STARTED", query: "promotion" })).toEqual([17]);
    expect(numbers({ status: "MASTERED" })).toEqual([]);
  });
});

describe("groupByCategory", () => {
  it("groups in exam order and drops empty groups", () => {
    const groups = groupByCategory([
      { category: "ECONOMICS" as const, n: 13 },
      { category: "INFORMATICS" as const, n: 1 },
    ]);
    expect(groups.map((g) => [g.category, g.topics.map((t) => t.n)])).toEqual([
      ["INFORMATICS", [1]],
      ["ECONOMICS", [13]],
    ]);
    expect(groupByCategory([{ category: "ECONOMICS" as const }]).map((g) => g.label)).toEqual([
      "Human and Economic Knowledge",
    ]);
  });
});

describe("parseLearnTab / sectionAnchor", () => {
  it("accepts known tabs and defaults to the lesson", () => {
    expect(parseLearnTab("quiz")).toBe("quiz");
    expect(parseLearnTab(["notes", "quiz"])).toBe("notes");
    expect(parseLearnTab("admin")).toBe("lesson");
    expect(parseLearnTab(undefined)).toBe("lesson");
  });

  it("builds section anchors", () => {
    expect(sectionAnchor("overview")).toBe("section-overview");
  });
});
