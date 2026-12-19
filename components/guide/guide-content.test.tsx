import path from "node:path";

import { render, screen, within } from "@testing-library/react";
import mermaid from "mermaid";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { loadGuide } from "@/lib/guide-file";

// The lesson renderer draws Mermaid on the client; stub it there and check the
// diagram sources with the real parser below (like content/content-quality.test.tsx).
vi.mock("@/components/lesson/mermaid-diagram", () => ({
  MermaidDiagram: ({ chart }: { chart: string }) => <pre data-testid="mermaid">{chart}</pre>,
}));

const { GuideContent } = await import("./guide-content");

const guide = loadGuide(path.resolve(__dirname, "../.."));

async function renderGuide() {
  return render(await GuideContent({ sections: guide.sections }));
}

beforeAll(() => {
  // Mermaid logs parse diagnostics to the console; keep test output readable.
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("GuideContent", () => {
  it("renders every section as a card with its heading", async () => {
    await renderGuide();
    for (const section of guide.sections) {
      const heading = screen.getByRole("heading", { level: 2, name: section.title });
      expect(heading.closest("section")).toHaveAttribute("id", section.anchor);
    }
  });

  it("links every contents entry to a real heading, in both contents lists", async () => {
    const { container } = await renderGuide();
    for (const name of ["Guide contents", "Guide contents (compact)"]) {
      const links = within(screen.getByRole("navigation", { name })).getAllByRole("link");
      expect(links.map((l) => l.textContent)).toEqual(guide.sections.map((s, i) => `${i + 1}${s.title}`));
      for (const link of links) {
        const id = link.getAttribute("href")!.replace(/^#/, "");
        const target = container.querySelector(`[id="${id}"]`);
        expect(target, id).not.toBeNull();
        expect(target!.querySelector("h2")?.textContent).toBe(link.textContent!.replace(/^\d+/, ""));
      }
    }
  });

  it("renders with no KaTeX errors", async () => {
    const { container } = await renderGuide();
    expect(container.querySelector(".katex-error")).toBeNull();
    // The one formula in the guide (inside inline code) stays code, not maths.
    expect(screen.getByText("$x^2$").tagName).toBe("CODE");
  });

  it("draws the review cycle with a Mermaid diagram that parses", async () => {
    await renderGuide();
    const charts = screen.getAllByTestId("mermaid").map((el) => el.textContent ?? "");
    expect(charts).toHaveLength(1);
    expect(screen.getByTestId("mermaid").closest("section")).toHaveAttribute("id", "reviews");
    mermaid.initialize({ startOnLoad: false });
    for (const chart of charts) await expect(mermaid.parse(chart), chart).resolves.toBeTruthy();
  });

  it("renders callouts and tables", async () => {
    const { container } = await renderGuide();
    const kinds = [...container.querySelectorAll("aside[data-callout]")].map((el) => el.getAttribute("data-callout"));
    expect(kinds).toEqual(expect.arrayContaining(["note", "example", "watch-out"]));
    expect(container.querySelectorAll("table").length).toBeGreaterThanOrEqual(4);
    expect(screen.getByRole("columnheader", { name: "Chip colour" })).toBeInTheDocument();
  });
});
