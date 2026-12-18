import { describe, expect, it } from "vitest";

import { completedStepCount, elapsedSeconds, notesComplete, readProgress, topicSteps } from "./progress";

describe("readProgress", () => {
  it("counts only this topic's sections", () => {
    expect(readProgress(["a", "b", "c"], ["a", "c", "other"])).toEqual({ read: 2, total: 3, complete: false });
  });

  it("is complete when every section is read", () => {
    expect(readProgress(["a", "b"], new Set(["b", "a"]))).toEqual({ read: 2, total: 2, complete: true });
  });

  it("is never complete for a topic without sections", () => {
    expect(readProgress([], ["a"])).toEqual({ read: 0, total: 0, complete: false });
  });
});

describe("notesComplete", () => {
  it("needs all three fields to have non-whitespace text", () => {
    expect(notesComplete({ learned: "x", future: "y", mistakes: "z" })).toBe(true);
    expect(notesComplete({ learned: "x", future: "y", mistakes: "  \n" })).toBe(false);
    expect(notesComplete({ learned: "", future: "y", mistakes: "z" })).toBe(false);
    expect(notesComplete(null)).toBe(false);
    expect(notesComplete(undefined)).toBe(false);
  });
});

describe("topicSteps", () => {
  it("maps the three inputs to steps", () => {
    const steps = topicSteps({ read: { read: 3, total: 3, complete: true }, quizPassed: false, notesComplete: true });
    expect(steps).toEqual({ read: true, quiz: false, notes: true });
    expect(completedStepCount(steps)).toBe(2);
  });
});

describe("elapsedSeconds", () => {
  const now = new Date("2026-12-18T12:00:00Z");

  it("is 0 without progress", () => {
    expect(elapsedSeconds(null, now)).toBe(0);
  });

  it("returns stored seconds when the timer is paused", () => {
    expect(elapsedSeconds({ activeSeconds: 125, timerRunningSince: null }, now)).toBe(125);
  });

  it("adds the current run while the timer is running", () => {
    const since = new Date("2026-12-18T11:58:30Z");
    expect(elapsedSeconds({ activeSeconds: 100, timerRunningSince: since }, now)).toBe(190);
  });

  it("ignores a start time in the future", () => {
    const since = new Date("2026-12-18T12:05:00Z");
    expect(elapsedSeconds({ activeSeconds: 10, timerRunningSince: since }, now)).toBe(10);
  });
});
