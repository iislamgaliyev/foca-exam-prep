import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ExamCountdown } from "./exam-countdown";

describe("ExamCountdown", () => {
  it("shows the days left and the exam date", () => {
    render(<ExamCountdown now={new Date("2026-12-18T10:00:00Z")} />);
    expect(screen.getByText("20 days to go")).toBeInTheDocument();
    expect(screen.getByText("Exam 7 January 2027")).toBeInTheDocument();
  });

  it("switches to the amber style in the final week", () => {
    const { container, rerender } = render(<ExamCountdown now={new Date("2026-12-18T10:00:00Z")} />);
    expect(container.firstElementChild).not.toHaveClass("bg-due-soft");

    rerender(<ExamCountdown now={new Date("2027-01-02T10:00:00Z")} />);
    expect(screen.getByText("5 days to go")).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass("bg-due-soft");
  });

  it("shows exam day", () => {
    render(<ExamCountdown now={new Date("2027-01-07T09:00:00Z")} />);
    expect(screen.getByText("Exam day")).toBeInTheDocument();
  });
});
