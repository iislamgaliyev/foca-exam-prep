import { describe, expect, it } from "vitest";

import {
  addCalendarDays,
  calendarDaysBetween,
  computePace,
  dailySeries,
  isLearnt,
  paceMessage,
  quizHistory,
  splitByDay,
  startOfCalendarDay,
  studyStreak,
  studyTimeByDay,
  suggestNextTopics,
  summarizeProgress,
  timePerTopic,
} from "./stats";
import type { TopicStatus } from "./topics";

describe("calendar days", () => {
  it("adds days and counts the days between two dates across months and years", () => {
    expect(addCalendarDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addCalendarDays("2027-01-01", -1)).toBe("2026-12-31");
    expect(addCalendarDays("2027-03-28", 1)).toBe("2027-03-29");
    expect(calendarDaysBetween("2026-12-18", "2027-01-07")).toBe(20);
    expect(calendarDaysBetween("2026-12-18", "2026-12-18")).toBe(0);
  });

  it("finds midnight in Debrecen in winter (UTC+1) and summer (UTC+2)", () => {
    expect(startOfCalendarDay("2026-12-21").toISOString()).toBe("2026-12-20T23:00:00.000Z");
    expect(startOfCalendarDay("2027-07-01").toISOString()).toBe("2027-06-30T22:00:00.000Z");
    // The day the clocks go forward still starts at local midnight (UTC+1).
    expect(startOfCalendarDay("2027-03-28").toISOString()).toBe("2027-03-27T23:00:00.000Z");
  });
});

describe("splitByDay", () => {
  it("keeps a run within one day whole", () => {
    expect(splitByDay(new Date("2026-12-18T10:00:00Z"), 1800)).toEqual([["2026-12-18", 1800]]);
  });

  it("splits a run across Debrecen midnight (23:00 UTC in winter)", () => {
    // 22:30 → 23:30 UTC is 23:30 → 00:30 in Debrecen.
    expect(splitByDay(new Date("2026-12-18T22:30:00Z"), 3600)).toEqual([
      ["2026-12-18", 1800],
      ["2026-12-19", 1800],
    ]);
  });

  it("keeps the total exact when a run spans several days, and ignores empty runs", () => {
    const parts = splitByDay(new Date("2026-12-18T22:59:59.500Z"), 2 * 86_400 + 1);
    expect(parts.map(([d]) => d)).toEqual(["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21"]);
    expect(parts.reduce((s, [, n]) => s + n, 0)).toBe(2 * 86_400 + 1);
    expect(splitByDay(new Date("2026-12-18T10:00:00Z"), 0)).toEqual([]);
  });
});

describe("studyTimeByDay and dailySeries", () => {
  const runs = [
    { startedAt: new Date("2026-12-18T09:00:00Z"), seconds: 1200 },
    { startedAt: new Date("2026-12-18T22:50:00Z"), seconds: 1200 }, // 10 min on the 18th, 10 on the 19th
    { startedAt: new Date("2026-12-20T09:00:00Z"), seconds: 600 },
  ];
  const reviews = [
    { at: new Date("2026-12-20T10:00:00Z"), seconds: 300 },
    { at: new Date("2026-12-20T23:30:00Z"), seconds: 120 }, // already the 21st in Debrecen
    { at: new Date("2026-12-20T11:00:00Z"), seconds: 0 },
  ];

  it("adds learning runs (split at midnight) and review quizzes per Debrecen day", () => {
    const days = studyTimeByDay(runs, reviews);
    expect(days.get("2026-12-18")).toEqual({ date: "2026-12-18", learnSeconds: 1800, reviewSeconds: 0 });
    expect(days.get("2026-12-19")).toEqual({ date: "2026-12-19", learnSeconds: 600, reviewSeconds: 0 });
    expect(days.get("2026-12-20")).toEqual({ date: "2026-12-20", learnSeconds: 600, reviewSeconds: 300 });
    expect(days.get("2026-12-21")).toEqual({ date: "2026-12-21", learnSeconds: 0, reviewSeconds: 120 });
    expect(days.size).toBe(4);
  });

  it("lists the last N days ending today, with zeros for days without study", () => {
    const series = dailySeries(studyTimeByDay(runs, reviews), "2026-12-22", 5);
    expect(series.map((d) => d.date)).toEqual(["2026-12-18", "2026-12-19", "2026-12-20", "2026-12-21", "2026-12-22"]);
    expect(series[0].learnSeconds).toBe(1800);
    expect(series[4]).toEqual({ date: "2026-12-22", learnSeconds: 0, reviewSeconds: 0 });
    expect(dailySeries(new Map(), "2026-12-22")).toHaveLength(14);
  });
});

describe("studyStreak", () => {
  it("counts consecutive days up to today", () => {
    expect(studyStreak(["2026-12-18", "2026-12-19", "2026-12-20"], "2026-12-20")).toEqual({
      current: 3,
      longest: 3,
      studiedToday: true,
    });
  });

  it("keeps the streak alive until a whole day passes without study", () => {
    expect(studyStreak(["2026-12-18", "2026-12-19"], "2026-12-20")).toMatchObject({ current: 2, studiedToday: false });
    expect(studyStreak(["2026-12-18", "2026-12-19"], "2026-12-21")).toMatchObject({ current: 0, longest: 2 });
  });

  it("tracks the longest streak, ignores future days and works on empty input", () => {
    const days = ["2026-12-10", "2026-12-11", "2026-12-12", "2026-12-13", "2026-12-15", "2026-12-16", "2026-12-25"];
    expect(studyStreak(days, "2026-12-16")).toEqual({ current: 2, longest: 4, studiedToday: true });
    expect(studyStreak([], "2026-12-16")).toEqual({ current: 0, longest: 0, studiedToday: false });
    // Streaks run across the new year.
    expect(studyStreak(["2026-12-31", "2027-01-01"], "2027-01-01").current).toBe(2);
  });
});

describe("computePace", () => {
  // 18–31 Dec is 14 plan days for 22 topics (about 1.6 a day).
  const base = { total: 22, startDay: "2026-12-18" };

  it("expects nothing before the first day ends, and 2 topics on day one", () => {
    const pace = computePace({ ...base, learnt: 0, today: "2026-12-18" });
    expect(pace).toMatchObject({ status: "on-track", expectedByNow: 0, behindBy: 0, todayGoal: 2, daysLeft: 14 });
    expect(pace.perDayNeeded).toBeCloseTo(22 / 14);
  });

  it("is behind when fewer topics are learnt than the steady pace expects", () => {
    // Start of 22 Dec (day index 4): floor(22 × 4 / 14) = 6 expected.
    const behind = computePace({ ...base, learnt: 3, today: "2026-12-22" });
    expect(behind).toMatchObject({ status: "behind", expectedByNow: 6, behindBy: 3, daysLeft: 10 });
    // By tonight ceil(22 × 5 / 14) = 8 should be done: 5 more today.
    expect(behind.todayGoal).toBe(5);
    expect(computePace({ ...base, learnt: 6, today: "2026-12-22" }).status).toBe("on-track");
  });

  it("has no goal for today when already ahead", () => {
    const ahead = computePace({ ...base, learnt: 10, today: "2026-12-22" });
    expect(ahead).toMatchObject({ status: "on-track", todayGoal: 0 });
    expect(paceMessage(ahead)).toBe("Ahead of pace for today.");
  });

  it("expects every topic after the target date", () => {
    const late = computePace({ ...base, learnt: 20, today: "2027-01-02" });
    expect(late).toMatchObject({ status: "behind", expectedByNow: 22, behindBy: 2, daysLeft: 0, todayGoal: 2, perDayNeeded: 2 });
    expect(paceMessage(late)).toBe("2 topics still to learn. The review week has started.");
  });

  it("is done when every topic is learnt", () => {
    const done = computePace({ ...base, learnt: 22, today: "2026-12-28" });
    expect(done).toMatchObject({ status: "done", todayGoal: 0 });
    expect(paceMessage(done)).toMatch(/Every topic is learnt/);
  });

  it("starts the plan later for accounts created later, and never after the target day", () => {
    // Created 25 Dec: 7 plan days, so on day one ceil(22 / 7) = 4 topics.
    expect(computePace({ total: 22, learnt: 0, startDay: "2026-12-25", today: "2026-12-25" }).todayGoal).toBe(4);
    const afterTarget = computePace({ total: 22, learnt: 0, startDay: "2027-01-03", today: "2027-01-03" });
    expect(afterTarget).toMatchObject({ status: "behind", expectedByNow: 22 });
  });

  it("words the messages for behind and on-track", () => {
    expect(paceMessage(computePace({ ...base, learnt: 3, today: "2026-12-22" }))).toBe(
      "3 topics behind. Learn 5 topics today to catch up.",
    );
    expect(paceMessage(computePace({ ...base, learnt: 0, today: "2026-12-18" }))).toBe("Learn 2 topics today to stay on pace.");
  });
});

type T = { id: string; number: number; status: TopicStatus; category: "INFORMATICS" | "ECONOMICS" };
const topic = (number: number, status: TopicStatus): T => ({
  id: `t${number}`,
  number,
  status,
  category: number <= 12 ? "INFORMATICS" : "ECONOMICS",
});

describe("summarizeProgress", () => {
  it("counts learnt (incl. mastered), in-progress and not-started topics overall and per category", () => {
    const topics = [topic(1, "LEARNT"), topic(2, "MASTERED"), topic(3, "IN_PROGRESS"), topic(13, "NOT_STARTED"), topic(14, "LEARNT")];
    const summary = summarizeProgress(topics);
    expect(summary).toMatchObject({ total: 5, learnt: 3, mastered: 1, inProgress: 1, notStarted: 1 });
    expect(summary.byCategory).toEqual([
      { category: "INFORMATICS", label: "Informatics and Natural Science", total: 3, learnt: 2, inProgress: 1 },
      { category: "ECONOMICS", label: "Human and Economic Knowledge", total: 2, learnt: 1, inProgress: 0 },
    ]);
    expect(summarizeProgress([]).byCategory).toEqual([]);
    expect(isLearnt("MASTERED")).toBe(true);
    expect(isLearnt("IN_PROGRESS")).toBe(false);
  });
});

describe("suggestNextTopics", () => {
  it("suggests topics in progress first, then not-started ones, in topic order", () => {
    const topics = [topic(5, "NOT_STARTED"), topic(1, "LEARNT"), topic(9, "IN_PROGRESS"), topic(2, "NOT_STARTED"), topic(4, "IN_PROGRESS")];
    expect(suggestNextTopics(topics, 3).map((t) => t.number)).toEqual([4, 9, 2]);
    expect(suggestNextTopics(topics, 10).map((t) => t.number)).toEqual([4, 9, 2, 5]);
    expect(suggestNextTopics([topic(1, "MASTERED")])).toEqual([]);
  });
});

describe("timePerTopic", () => {
  it("lists topics with learning or review time in topic order", () => {
    const topics = [
      { id: "b", number: 2, title: "SQL", slug: "sql", timeSpent: 600 },
      { id: "a", number: 1, title: "ER", slug: "er", timeSpent: 0 },
      { id: "c", number: 3, title: "Norm", slug: "norm", timeSpent: 0 },
    ];
    expect(timePerTopic(topics, new Map([["a", 120]]))).toEqual([
      { number: 1, title: "ER", slug: "er", learnSeconds: 0, reviewSeconds: 120 },
      { number: 2, title: "SQL", slug: "sql", learnSeconds: 600, reviewSeconds: 0 },
    ]);
  });
});

describe("quizHistory", () => {
  it("sorts attempts by time and adds rounded percentages", () => {
    const attempts = [
      { id: "2", createdAt: new Date("2026-12-19T10:00:00Z"), kind: "REVIEW" as const, score: 17, total: 20, passed: true, topic: { number: 1, title: "ER" } },
      { id: "1", createdAt: new Date("2026-12-18T10:00:00Z"), kind: "LEARN" as const, score: 2, total: 3, passed: false, topic: { number: 1, title: "ER" } },
    ];
    expect(quizHistory(attempts)).toEqual([
      { id: "1", at: "2026-12-18T10:00:00.000Z", topicNumber: 1, topicTitle: "ER", kind: "LEARN", score: 2, total: 3, percent: 67, passed: false },
      { id: "2", at: "2026-12-19T10:00:00.000Z", topicNumber: 1, topicTitle: "ER", kind: "REVIEW", score: 17, total: 20, percent: 85, passed: true },
    ]);
  });
});
