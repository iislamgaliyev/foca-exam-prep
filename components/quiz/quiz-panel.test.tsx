import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { gradeAnswer, scoreResponses, type GradableQuestion, type PublicQuestion, type QuizFeedback } from "@/lib/quiz";
import type { QuizOverview, QuizSessionView } from "@/lib/quiz-store";

// A fake server holding the answers; the client only ever gets PublicQuestions.
type ServerQuestion = PublicQuestion & GradableQuestion & { explanation: string };
const server = vi.hoisted(() => ({ questions: [] as unknown[], answers: [] as boolean[] }));
const actions = vi.hoisted(() => ({ startQuiz: vi.fn(), submitQuizAnswer: vi.fn() }));
vi.mock("@/app/actions/quiz", () => actions);
vi.mock("@/app/actions/notes", () => ({ saveNotes: vi.fn() }));

const { QuizPanel } = await import("./quiz-panel");
const { LearnProgressProvider, useLearnProgress } = await import("@/components/lesson/learn-progress");

/** Shows what the Learn view's top bar would show for steps 2 and the Learnt status. */
function ProgressProbe() {
  const { quizPassed, learnt } = useLearnProgress();
  return (
    <p data-testid="probe">
      {quizPassed ? "quiz passed" : "quiz not passed"} · {learnt ? `learnt, review ${learnt.reviewDueAt}` : "not learnt"}
    </p>
  );
}

const QUESTIONS: ServerQuestion[] = [
  { type: "SINGLE", prompt: "Which is a key?", options: ["Primary key", "Index"], answer: 0, tolerance: null, explanation: "PKs identify rows.", difficulty: 2 },
  { type: "MULTI", prompt: "ACID includes?", options: ["Atomicity", "Speed", "Isolation"], answer: [0, 2], tolerance: null, explanation: "A, C, I, D.", difficulty: 2 },
  { type: "TRUE_FALSE", prompt: "SQL is declarative.", options: null, answer: true, tolerance: null, explanation: "You say what, not how.", difficulty: 1 },
  { type: "NUMERIC", prompt: "PV of 1000 in 1 year at 10%?", options: null, answer: 909.09, tolerance: 0.5, explanation: "1000 / 1.1.", difficulty: 3 },
];
const pub = (q: ServerQuestion): PublicQuestion => ({ type: q.type, prompt: q.prompt, options: q.options, difficulty: q.difficulty });

function view(answered = 0): QuizSessionView {
  return { id: "s1", kind: "LEARN", questions: QUESTIONS.map(pub), feedback: server.answers.slice(0, answered).map((_, i) => feedbackFor(i, QUESTIONS[i].answer)) };
}

function feedbackFor(i: number, answer: QuizFeedback["answer"]): QuizFeedback {
  const q = QUESTIONS[i];
  return { answer, correct: gradeAnswer(q, answer), correctAnswer: q.answer, tolerance: q.type === "NUMERIC" ? q.tolerance : null, explanation: q.explanation };
}

const overview = (fields: Partial<QuizOverview> = {}): QuizOverview => ({
  bankSize: 35,
  session: null,
  lastAttempt: null,
  everPassed: false,
  ...fields,
});

beforeEach(() => {
  server.questions = QUESTIONS;
  server.answers = [];
  actions.startQuiz.mockReset().mockImplementation(async () => {
    server.answers = [];
    return { ok: true, session: view() };
  });
  actions.submitQuizAnswer.mockReset().mockImplementation(async ({ position, answer }) => {
    const feedback = feedbackFor(position, answer);
    server.answers[position] = feedback.correct;
    const done = server.answers.filter((a) => a !== undefined).length === QUESTIONS.length;
    return {
      ok: true,
      feedback,
      result: done ? scoreResponses(server.answers.map((correct) => ({ correct })), QUESTIONS.length) : null,
    };
  });
});

async function click(name: string | RegExp) {
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
}

/** The "x correct of y answered" tally (its numbers are in their own spans). */
const tally = () => screen.getByText((_, el) => el?.tagName === "SPAN" && / correct of \d+ answered$/.test(el.textContent ?? "")).textContent;

async function key(k: string) {
  await act(async () => {
    fireEvent.keyDown(document.activeElement ?? window, { key: k });
  });
}

describe("QuizPanel", () => {
  it("explains the quiz and starts it", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    expect(screen.getByText(/20 questions drawn at random from a bank of 35/)).toHaveTextContent("You need 16 correct (80%)");
    await click("Start quiz");
    expect(actions.startQuiz).toHaveBeenCalledWith({ topicId: "t1", kind: "LEARN" });
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
    expect(screen.getByText("Which is a key?")).toBeInTheDocument();
  });

  it("runs a whole quiz with instant feedback, then shows the results and a retry", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    await click("Start quiz");

    // 1. SINGLE, answered wrong.
    expect(screen.getByRole("button", { name: "Check answer" })).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Index/));
    await click("Check answer");
    expect(actions.submitQuizAnswer).toHaveBeenLastCalledWith({ sessionId: "s1", position: 0, answer: 1 });
    expect(screen.getByRole("status")).toHaveTextContent("Not quite");
    expect(screen.getByRole("status")).toHaveTextContent("Correct answer: Primary key");
    expect(screen.getByRole("status")).toHaveTextContent("PKs identify rows.");
    expect(screen.getByLabelText(/Index/)).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next question" })).toHaveFocus();
    await click("Next question");

    // 2. MULTI, both right options.
    expect(screen.getByText("Select all that apply.")).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText(/Isolation/));
    fireEvent.click(screen.getByLabelText(/Atomicity/));
    await click("Check answer");
    expect(actions.submitQuizAnswer).toHaveBeenLastCalledWith({ sessionId: "s1", position: 1, answer: [0, 2] });
    expect(screen.getByRole("status")).toHaveTextContent("Correct");
    await click("Next question");

    // 3. TRUE_FALSE.
    fireEvent.click(screen.getByLabelText(/True/));
    await click("Check answer");
    expect(actions.submitQuizAnswer).toHaveBeenLastCalledWith({ sessionId: "s1", position: 2, answer: true });
    await click("Next question");

    // 4. NUMERIC with a decimal comma, within the tolerance.
    const input = screen.getByLabelText("Your answer");
    fireEvent.change(input, { target: { value: "909,3" } });
    await click("Check answer");
    expect(actions.submitQuizAnswer).toHaveBeenLastCalledWith({ sessionId: "s1", position: 3, answer: 909.3 });
    expect(screen.getByRole("status")).toHaveTextContent("Correct");
    expect(tally()).toBe("3 correct of 4 answered");
    await click("See results");

    expect(screen.getByRole("heading", { name: "Not passed yet" })).toBeInTheDocument();
    expect(screen.getByText("You need 4 correct to pass.", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("Questions to review (1)")).toBeInTheDocument();
    expect(screen.getByText("Which is a key?")).toBeInTheDocument();

    await click("Retry with new questions");
    expect(actions.startQuiz).toHaveBeenCalledTimes(2);
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
  });

  it("congratulates a pass and links to the notes", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    await click("Start quiz");
    for (const answer of [() => fireEvent.click(screen.getByLabelText(/Primary key/)), () => {
      fireEvent.click(screen.getByLabelText(/Atomicity/));
      fireEvent.click(screen.getByLabelText(/Isolation/));
    }, () => fireEvent.click(screen.getByLabelText(/True/)), () => fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "909.09" } })]) {
      answer();
      await click("Check answer");
      await click(/Next question|See results/);
    }
    expect(screen.getByRole("heading", { name: "Quiz passed" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Write notes" })).toHaveAttribute("href", "/topics/databases?tab=notes");
    expect(screen.getByText("Every answer was correct.")).toBeInTheDocument();
  });

  it("reports a pass (and a resulting Learnt status) to the Learn view at once", async () => {
    const learnt = { timer: { status: "LEARNT" }, reviewDueAt: "2026-12-21T10:00:00.000Z" };
    const submit = actions.submitQuizAnswer.getMockImplementation()!;
    actions.submitQuizAnswer.mockImplementation(async (input) => {
      const res = await submit(input);
      return { ...res, learnt: res.result?.passed ? learnt : null };
    });
    render(
      <LearnProgressProvider topicId="t1" quizPassed={false} notes={{ learned: "a", future: "b", mistakes: "c" }}>
        <ProgressProbe />
        <QuizPanel topicId="t1" slug="databases" overview={overview()} />
      </LearnProgressProvider>,
    );
    await click("Start quiz");
    fireEvent.click(screen.getByLabelText(/Primary key/));
    await click("Check answer");
    await click("Next question");
    expect(screen.getByTestId("probe")).toHaveTextContent("quiz not passed · not learnt");
    for (const answer of [() => {
      fireEvent.click(screen.getByLabelText(/Atomicity/));
      fireEvent.click(screen.getByLabelText(/Isolation/));
    }, () => fireEvent.click(screen.getByLabelText(/True/)), () => fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: "909.09" } })]) {
      answer();
      await click("Check answer");
      await click(/Next question|See results/);
    }
    expect(screen.getByTestId("probe")).toHaveTextContent("quiz passed · learnt, review 2026-12-21T10:00:00.000Z");
  });

  it("can't check before an answer is picked", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    await click("Start quiz");
    await click("Check answer");
    expect(actions.submitQuizAnswer).not.toHaveBeenCalled();
    expect(screen.getByText("Pick an answer first.")).toBeInTheDocument();
  });

  it("is usable from the keyboard: number keys pick, Enter checks and moves on", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    await click("Start quiz");
    expect(screen.getByRole("heading", { name: "Which is a key?" })).toHaveFocus();
    await key("1");
    expect(screen.getByLabelText(/Primary key/)).toBeChecked();
    await key("Enter");
    expect(actions.submitQuizAnswer).toHaveBeenLastCalledWith({ sessionId: "s1", position: 0, answer: 0 });
    // Focus is on "Next question" now; Enter on a button activates it as usual.
    act(() => (document.activeElement as HTMLElement).blur());
    await key("Enter");
    expect(screen.getByText("Question 2 of 4")).toBeInTheDocument();
    await key("1");
    await key("3");
    expect(screen.getByLabelText(/Atomicity/)).toBeChecked();
    expect(screen.getByLabelText(/Isolation/)).toBeChecked();
    await key("3");
    expect(screen.getByLabelText(/Isolation/)).not.toBeChecked();
  });

  it("flags numeric input that isn't a number", async () => {
    server.answers = [true, true, true];
    render(<QuizPanel topicId="t1" slug="databases" overview={overview({ session: view(3) })} />);
    const input = screen.getByLabelText("Your answer");
    expect(input).toHaveFocus();
    fireEvent.change(input, { target: { value: "12%" } });
    expect(screen.getByText("That isn't a number.")).toBeInTheDocument();
    await click("Check answer");
    expect(actions.submitQuizAnswer).not.toHaveBeenCalled();
  });

  it("resumes an unfinished quiz at the first unanswered question", () => {
    server.answers = [true, false];
    render(<QuizPanel topicId="t1" slug="databases" overview={overview({ session: view(2) })} />);
    expect(screen.getByText("Question 3 of 4")).toBeInTheDocument();
    expect(tally()).toBe("2 correct of 2 answered");
  });

  it("shows the last attempt on the start screen", () => {
    render(
      <QuizPanel
        topicId="t1"
        slug="databases"
        overview={overview({ lastAttempt: { score: 12, total: 20, passed: false, createdAt: "2026-12-17T09:00:00Z" }, everPassed: true })}
      />,
    );
    expect(screen.getByText(/Last attempt/)).toHaveTextContent("12/20 · not passed");
    expect(screen.getByText(/you passed earlier/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Take the quiz again" })).toBeInTheDocument();
  });

  it("uses a whole small bank and its pass mark", () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview({ bankSize: 7 })} />);
    expect(screen.getByText(/7 questions drawn at random from a bank of 7/)).toHaveTextContent("You need 6 correct");
  });

  it("shows server errors and connection problems", async () => {
    actions.startQuiz.mockResolvedValueOnce({ ok: false, error: "This topic has no quiz questions yet." });
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} />);
    await click("Start quiz");
    expect(screen.getByRole("alert")).toHaveTextContent("no quiz questions");

    await click("Start quiz");
    actions.submitQuizAnswer.mockRejectedValueOnce(new Error("offline"));
    fireEvent.click(screen.getByLabelText(/Index/));
    await click("Check answer");
    expect(screen.getByRole("alert")).toHaveTextContent("Couldn't reach the server");
    // The answer wasn't recorded: it can be checked again.
    expect(screen.getByLabelText(/Index/)).not.toBeDisabled();
    await click("Check answer");
    expect(screen.getByRole("status")).toHaveTextContent("Not quite");
  });
});

describe("QuizPanel in review mode", () => {
  /** Answers the 4 questions; `wrong` lists positions answered wrongly. */
  async function answerAll(wrong: number[] = []) {
    const steps = [
      () => fireEvent.click(screen.getByLabelText(wrong.includes(0) ? /Index/ : /Primary key/)),
      () => {
        fireEvent.click(screen.getByLabelText(/Atomicity/));
        if (!wrong.includes(1)) fireEvent.click(screen.getByLabelText(/Isolation/));
      },
      () => fireEvent.click(screen.getByLabelText(wrong.includes(2) ? /False/ : /True/)),
      () => fireEvent.change(screen.getByLabelText("Your answer"), { target: { value: wrong.includes(3) ? "1" : "909.09" } }),
    ];
    for (const step of steps) {
      step();
      await click("Check answer");
      await click(/Next question|See results/);
    }
  }

  function withOutcome(review: unknown) {
    const submit = actions.submitQuizAnswer.getMockImplementation()!;
    actions.submitQuizAnswer.mockImplementation(async (input) => {
      const res = await submit(input);
      return { ...res, review: res.result ? review : null };
    });
    actions.startQuiz.mockImplementation(async () => ({ ok: true, session: { ...view(), kind: "REVIEW" } }));
  }

  it("starts a review quiz for the stage being reviewed", async () => {
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} kind="REVIEW" review={{ stage: 2 }} />);
    expect(screen.getByRole("heading", { name: "Review 2 of 3" })).toBeInTheDocument();
    expect(screen.getByText(/a failed review comes back tomorrow/)).toBeInTheDocument();
    await click("Start review");
    expect(actions.startQuiz).toHaveBeenCalledWith({ topicId: "t1", kind: "REVIEW" });
    expect(screen.getByText("Question 1 of 4")).toBeInTheDocument();
  });

  it("after a pass shows when the next review is due, with no retry", async () => {
    withOutcome({ stage: 1, passed: true, mastered: false, nextDueAt: "2026-12-26T12:00:00.000Z", nextStage: 2 });
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} kind="REVIEW" review={{ stage: 1 }} />);
    await click("Start review");
    await answerAll();
    expect(screen.getByRole("heading", { name: "Review passed" })).toBeInTheDocument();
    expect(screen.getByText(/Review 2 of 3 is due on 26 Dec/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to reviews" })).toHaveAttribute("href", "/reviews");
    expect(screen.queryByRole("button", { name: /Retry/ })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Write notes" })).not.toBeInTheDocument();
  });

  it("after a failure says the review comes back tomorrow and lists the mistakes", async () => {
    withOutcome({ stage: 2, passed: false, mastered: false, nextDueAt: "2026-12-27T12:00:00.000Z", nextStage: 2 });
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} kind="REVIEW" review={{ stage: 2 }} />);
    await click("Start review");
    await answerAll([0, 2]);
    expect(screen.getByRole("heading", { name: "Review not passed" })).toBeInTheDocument();
    expect(screen.getByText(/This review comes back on 27 Dec/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Re-read the lesson" })).toHaveAttribute("href", "/topics/databases");
    expect(screen.getByText("Questions to review (2)")).toBeInTheDocument();
  });

  it("celebrates a mastered topic after the last stage", async () => {
    withOutcome({ stage: 3, passed: true, mastered: true, nextDueAt: null, nextStage: null });
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} kind="REVIEW" review={{ stage: 3 }} />);
    await click("Start review");
    await answerAll();
    expect(screen.getByRole("heading", { name: "Topic mastered!" })).toBeInTheDocument();
    expect(screen.getByText(/You passed all 3 reviews/)).toBeInTheDocument();
  });

  it("shows the server's refusal when no review is due", async () => {
    actions.startQuiz.mockResolvedValueOnce({ ok: false, error: "This topic has no review due right now." });
    render(<QuizPanel topicId="t1" slug="databases" overview={overview()} kind="REVIEW" review={{ stage: 1 }} />);
    await click("Start review");
    expect(screen.getByRole("alert")).toHaveTextContent("no review due right now");
  });
});
