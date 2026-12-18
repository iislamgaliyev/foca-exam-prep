import { readFileSync } from "node:fs";
import path from "node:path";

import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

// Mermaid needs a real browser layout engine; jsdom gets a stub.
vi.mock("mermaid", () => ({
  default: {
    initialize: vi.fn(),
    render: vi.fn(async (id: string) => ({ svg: `<svg id="${id}" data-testid="mermaid-svg"></svg>` })),
  },
}));

const { LessonMarkdown } = await import("./lesson-markdown");

const sample = readFileSync(path.join(process.cwd(), "content/samples/sample-lesson.md"), "utf8");

async function renderMarkdown(source: string) {
  return render(await LessonMarkdown({ source }));
}

describe("LessonMarkdown", () => {
  it("renders GFM tables", async () => {
    await renderMarkdown(sample);
    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Term" })).toBeInTheDocument();
    expect(screen.getByRole("cell", { name: "Primary key" })).toBeInTheDocument();
  });

  it("renders inline and display formulas with KaTeX", async () => {
    const { container } = await renderMarkdown(sample);
    expect(container.querySelectorAll(".katex").length).toBeGreaterThanOrEqual(2);
    expect(container.querySelector(".katex-display")).not.toBeNull();
    expect(container.querySelector(".katex-error")).toBeNull();
    // MathML annotation keeps the TeX source for screen readers.
    expect(container.querySelector('annotation[encoding="application/x-tex"]')?.textContent).toContain("\\dfrac");
    expect(container.querySelector(".katex-display annotation")?.textContent).toContain("NPV");
  });

  it("renders Example, Exam tip and Watch out callouts", async () => {
    const { container } = await renderMarkdown(sample);
    const kinds = [...container.querySelectorAll("aside[data-callout]")].map((el) => el.getAttribute("data-callout"));
    expect(kinds).toEqual(["example", "exam-tip", "watch-out"]);
    expect(screen.getByText("Example")).toBeInTheDocument();
    expect(screen.getByText("Exam tip")).toBeInTheDocument();
    expect(screen.getByText("Watch out")).toBeInTheDocument();
    expect(screen.getByText("Discounting one cash flow")).toHaveAttribute("data-callout-title");
    // Formulas still render inside callouts.
    expect(container.querySelector('aside[data-callout="example"] .katex')).not.toBeNull();
    // A plain quotation is untouched.
    expect(container.querySelector("blockquote")?.textContent).toContain("An ordinary quotation");
  });

  it("highlights code with Shiki", async () => {
    const { container } = await renderMarkdown(sample);
    const pre = container.querySelector("pre.shiki");
    expect(pre).not.toBeNull();
    expect(pre?.textContent).toContain("SELECT name");
    expect(pre?.querySelectorAll("span[style]").length).toBeGreaterThan(1);
  });

  it("falls back to plain text for unknown languages", async () => {
    const { container } = await renderMarkdown("```cobol\nDISPLAY 'HI'.\n```");
    expect(container.querySelector("pre.shiki")?.textContent).toContain("DISPLAY 'HI'.");
  });

  it("draws Mermaid diagrams on the client", async () => {
    await renderMarkdown(sample);
    expect(await screen.findByTestId("mermaid-svg")).toBeInTheDocument();
    const mermaid = (await import("mermaid")).default;
    expect(mermaid.render).toHaveBeenCalledWith(expect.any(String), expect.stringContaining("erDiagram"));
  });

  it("opens external links in a new tab", async () => {
    await renderMarkdown("[docs](https://example.com) and [local](/topics)");
    expect(screen.getByRole("link", { name: "docs" })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "local" })).not.toHaveAttribute("target");
  });
});
