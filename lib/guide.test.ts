import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { EXAM_DATE } from "./exam";
import { GUIDE_ANCHORS, guideHref, parseGuide } from "./guide";
import { loadGuide } from "./guide-file";
import { NOTE_FIELDS } from "./notes";
import { IDLE_TIMEOUT_SECONDS, STEP_LABELS } from "./progress";
import { PASS_PERCENT, QUIZ_SIZE, passMark } from "./quiz";
import { FAILED_REVIEW_RETRY_DAYS, LAST_REVIEW_DATE, REVIEW_INTERVAL_DAYS, REVIEW_STAGES } from "./scheduler";
import { DAILY_CHART_DAYS, MAX_SUGGESTIONS, PACE_TARGET_DATE } from "./stats";
import { CATEGORY_LABELS, STATUS_LABELS, STATUS_ORDER } from "./topics";

const ROOT = path.resolve(__dirname, "..");
const guide = loadGuide(ROOT);
const source = readFileSync(path.join(ROOT, "content/guide.md"), "utf8");
/** The guide as one line of text, so phrases can be matched across line breaks. */
const text = source.replace(/\s+/g, " ");

function section(anchor: string): string {
  const found = guide.sections.find((s) => s.anchor === anchor);
  if (!found) throw new Error(`No guide section "${anchor}"`);
  return found.markdown.replace(/\s+/g, " ");
}

/** "2027-01-06" → "January 6". */
function monthDay(isoDate: string): string {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" });
}

describe("parseGuide", () => {
  it("takes the title from the # line and splits on ## headings", () => {
    const parsed = parseGuide("# My guide\n\n## First part\nOne\n\n### Detail\nTwo\n\n## Second part\nThree");
    expect(parsed.title).toBe("My guide");
    expect(parsed.sections).toEqual([
      { anchor: "first-part", title: "First part", markdown: "One\n\n### Detail\nTwo" },
      { anchor: "second-part", title: "Second part", markdown: "Three" },
    ]);
  });

  it("builds help-link URLs", () => {
    expect(guideHref(GUIDE_ANCHORS.studying)).toBe("/guide#studying-a-topic");
    expect(guideHref(GUIDE_ANCHORS.reviews)).toBe("/guide#reviews");
  });
});

describe("content/guide.md", () => {
  it("has the five sections from the plan, in order, with unique anchors", () => {
    expect(guide.sections.map((s) => s.title)).toEqual([
      "Studying a topic",
      "Reviews",
      "Dashboard and Stats explained",
      "A suggested daily plan",
      "Topic statuses",
    ]);
    const anchors = guide.sections.map((s) => s.anchor);
    expect(new Set(anchors).size).toBe(anchors.length);
    for (const s of guide.sections) expect(s.markdown.length, s.title).toBeGreaterThan(200);
  });

  it("has the sections the help links point to", () => {
    const anchors = guide.sections.map((s) => s.anchor);
    for (const anchor of Object.values(GUIDE_ANCHORS)) expect(anchors).toContain(anchor);
  });

  it("states the quiz size and pass mark from lib/quiz.ts", () => {
    const pass = passMark(QUIZ_SIZE);
    expect(text).toContain(`at least ${pass} of ${QUIZ_SIZE} answers correct`);
    expect(text).toContain(`You get ${QUIZ_SIZE} questions`);
    expect(text).toContain(`You pass with ${pass} or more correct answers out of ${QUIZ_SIZE} (${PASS_PERCENT}%)`);
    expect(section("reviews")).toContain(`${QUIZ_SIZE} new random questions, and ${pass} correct to pass`);
    expect(text).toContain(`The dashed line is the ${PASS_PERCENT}% pass mark`);
  });

  it("states the review intervals, the retry and the last review day from lib/scheduler.ts", () => {
    const reviews = section("reviews");
    const [first, second, third] = REVIEW_INTERVAL_DAYS;
    expect(REVIEW_STAGES).toBe(3);
    expect(reviews).toContain(`| Review 1 of ${REVIEW_STAGES} | ${first} days after the topic became Learnt |`);
    expect(reviews).toContain(`| Review 2 of ${REVIEW_STAGES} | ${second} days after you passed review 1 |`);
    expect(reviews).toContain(`| Review 3 of ${REVIEW_STAGES} | ${third} days after you passed review 2 |`);
    expect(reviews).toContain(`Pass review ${REVIEW_STAGES} and the topic is **Mastered**`);
    // The diagram uses the same numbers.
    expect(reviews).toContain(`"${first} days"`);
    expect(reviews).toContain(`"pass: ${second} days"`);
    expect(reviews).toContain(`"pass: ${third} days"`);

    // "The next day" is a 1-day retry.
    expect(FAILED_REVIEW_RETRY_DAYS).toBe(1);
    expect(reviews).toContain("**A failed review comes back the next day**, at the same stage");
    expect(reviews).toContain('"fail: next day"');

    expect(monthDay(LAST_REVIEW_DATE)).toBe("January 6");
    expect(reviews).toContain(`**Nothing is scheduled after ${monthDay(LAST_REVIEW_DATE)}**, the day before the exam`);
    expect(reviews).toContain(`moved to ${monthDay(LAST_REVIEW_DATE)}`);
    expect(monthDay(EXAM_DATE)).toBe("January 7");
    expect(text).toContain(`the exam on ${monthDay(EXAM_DATE)}, 2027`);
  });

  it("states the idle limit from lib/progress.ts", () => {
    expect(IDLE_TIMEOUT_SECONDS % 60).toBe(0);
    expect(section("studying-a-topic")).toContain(
      `It also pauses after ${IDLE_TIMEOUT_SECONDS / 60} minutes with no mouse, keyboard, touch or scrolling`,
    );
  });

  it("states the pace target, chart length and suggestion count from lib/stats.ts", () => {
    const target = monthDay(PACE_TARGET_DATE);
    expect(text).toContain(`the goal is to learn every topic by ${target}`);
    expect(section("a-suggested-daily-plan")).toContain(`about 2 new topics a day until ${target}`);
    expect(text).toContain(`a bar for each of the last ${DAILY_CHART_DAYS} days`);
    expect(text).toContain(`up to ${MAX_SUGGESTIONS} topics to study next`);
  });

  it("uses the UI's names for steps, notes, statuses and categories", () => {
    for (const label of Object.values(STEP_LABELS)) expect(text).toContain(`**${label}**`);
    for (const { label } of Object.values(NOTE_FIELDS)) expect(text).toContain(`**${label}**`);
    const statuses = section("topic-statuses");
    for (const status of STATUS_ORDER) expect(statuses).toContain(`| **${STATUS_LABELS[status]}** |`);
    for (const label of Object.values(CATEGORY_LABELS)) expect(text).toContain(`*${label}*`);
  });

  // Button and label names the guide quotes, and the file that shows them.
  const UI_NAMES: [string, string][] = [
    ["Start learning", "components/lesson/study-timer.tsx"],
    ["Pause", "components/lesson/study-timer.tsx"],
    ["Resume", "components/lesson/study-timer.tsx"],
    ["Mark read", "components/lesson/lesson-section.tsx"],
    ["Section read", "components/lesson/lesson-section.tsx"],
    ["Contents", "components/lesson/section-toc.tsx"],
    ["Start quiz", "components/quiz/quiz-panel.tsx"],
    ["Check answer", "components/quiz/quiz-question.tsx"],
    ["Next question", "components/quiz/quiz-question.tsx"],
    ["See results", "components/quiz/quiz-question.tsx"],
    ["Retry with new questions", "components/quiz/quiz-panel.tsx"],
    ["Write notes", "components/quiz/quiz-panel.tsx"],
    ["Preview", "components/notes/notes-panel.tsx"],
    ["Write", "components/notes/notes-panel.tsx"],
    ["Topic learnt!", "components/lesson/learn-top-bar.tsx"],
    ["Start review", "components/reviews/review-queue.tsx"],
    ["Continue review", "components/reviews/review-queue.tsx"],
    ["Open lesson", "components/reviews/review-queue.tsx"],
    ["Overdue", "components/reviews/review-queue.tsx"],
    ["Due today", "components/reviews/review-queue.tsx"],
    ["Upcoming", "components/reviews/review-queue.tsx"],
    ["Review time", "components/reviews/review-queue.tsx"],
    ["Behind pace", "components/dashboard/dashboard-view.tsx"],
    ["All topics learnt", "components/dashboard/dashboard-view.tsx"],
    ["Total study time", "components/dashboard/dashboard-view.tsx"],
    ["Studied today", "components/dashboard/dashboard-view.tsx"],
    ["Study streak", "components/dashboard/dashboard-view.tsx"],
    ["Reviews due", "components/dashboard/dashboard-view.tsx"],
    ["Suggested next topics", "components/dashboard/dashboard-view.tsx"],
    ["Progress by category", "components/dashboard/dashboard-view.tsx"],
    ["Learning time", "components/stats/stats-view.tsx"],
    ["Quizzes passed", "components/stats/stats-view.tsx"],
    ["Daily study time", "components/stats/stats-view.tsx"],
    ["Time per topic", "components/stats/stats-view.tsx"],
    ["Quiz score history", "components/stats/stats-view.tsx"],
  ];

  it.each(UI_NAMES)("quotes %j as the UI shows it", (name, file) => {
    expect(text).toContain(`**${name}**`);
    expect(readFileSync(path.join(ROOT, file), "utf8")).toContain(name);
  });

  it("quotes the 'add missed questions' button in both of its forms", () => {
    expect(text).toContain("**Add the question missed in your last quiz**");
    expect(text).toContain("**Add 3 questions missed in your last quiz**");
  });
});
