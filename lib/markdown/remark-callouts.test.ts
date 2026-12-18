import type { Blockquote, Paragraph, Root } from "mdast";
import remarkParse from "remark-parse";
import { unified } from "unified";
import { describe, expect, it } from "vitest";

import remarkCallouts, { calloutKind } from "./remark-callouts";
import remarkMermaid from "./remark-mermaid";

function parse(markdown: string, plugin = remarkCallouts): Root {
  const processor = unified().use(remarkParse).use(plugin);
  return processor.runSync(processor.parse(markdown)) as Root;
}

type Data = { hName?: string; hProperties?: Record<string, unknown> };
const dataOf = (node: unknown) => (node as { data?: Data }).data;

function text(node: { children?: unknown[]; value?: string }): string {
  if (typeof node.value === "string") return node.value;
  return (node.children ?? []).map((c) => text(c as { children?: unknown[]; value?: string })).join("");
}

describe("calloutKind", () => {
  it.each([
    ["[!EXAMPLE]", "example"],
    ["[!example]", "example"],
    ["[!EXAM-TIP]", "exam-tip"],
    ["[!Exam Tip]", "exam-tip"],
    ["[!TIP]", "exam-tip"],
    ["[!WATCH-OUT]", "watch-out"],
    ["[!watch out]", "watch-out"],
    ["[!WARNING]", "watch-out"],
    ["[!PITFALL]", "watch-out"],
    ["[!NOTE]", "note"],
  ])("%s → %s", (marker, kind) => {
    expect(calloutKind(marker)).toBe(kind);
  });

  it.each(["[!UNKNOWN]", "[EXAMPLE]", "!EXAMPLE", "[!]", ""])("rejects %j", (marker) => {
    expect(calloutKind(marker)).toBeNull();
  });
});

describe("remarkCallouts", () => {
  it("turns a marked blockquote into an aside with its kind", () => {
    const tree = parse("> [!EXAMPLE]\n> Body text.");
    const quote = tree.children[0] as Blockquote;
    expect(dataOf(quote)).toEqual({ hName: "aside", hProperties: { dataCallout: "example" } });
    expect(quote.children).toHaveLength(1);
    expect(text(quote.children[0] as Paragraph)).toBe("Body text.");
  });

  it("keeps a title written after the marker, including inline formatting", () => {
    const tree = parse("> [!EXAM-TIP] Read *carefully*\n> Then answer.\n>\n> Second paragraph.");
    const quote = tree.children[0] as Blockquote;
    expect(dataOf(quote)?.hProperties).toEqual({ dataCallout: "exam-tip" });
    const [title, body, second] = quote.children as Paragraph[];
    expect(dataOf(title)?.hProperties).toEqual({ dataCalloutTitle: "" });
    expect(text(title)).toBe("Read carefully");
    expect(title.children.some((c) => c.type === "emphasis")).toBe(true);
    expect(text(body)).toBe("Then answer.");
    expect(text(second)).toBe("Second paragraph.");
  });

  it("supports a callout whose body starts in a later paragraph", () => {
    const tree = parse("> [!WATCH-OUT]\n>\n> Careful.");
    const quote = tree.children[0] as Blockquote;
    expect(quote.children).toHaveLength(1);
    expect(text(quote.children[0] as Paragraph)).toBe("Careful.");
  });

  it("transforms nested callouts, e.g. inside a list", () => {
    const tree = parse("- item\n\n  > [!NOTE]\n  > nested");
    const list = tree.children[0] as unknown as { children: { children: unknown[] }[] };
    const quote = list.children[0].children[1];
    expect(dataOf(quote)?.hProperties).toEqual({ dataCallout: "note" });
  });

  it("leaves ordinary and unknown-marker blockquotes alone", () => {
    const tree = parse("> Just a quote.\n\n> [!SOMETHING] else");
    expect(dataOf(tree.children[0])).toBeUndefined();
    expect(dataOf(tree.children[1])).toBeUndefined();
    expect(text(tree.children[1] as Blockquote)).toBe("[!SOMETHING] else");
  });
});

describe("remarkMermaid", () => {
  it("replaces mermaid code blocks with a data-mermaid div holding the source", () => {
    const tree = parse("```mermaid\ngraph TD\n  A --> B\n```\n\n```sql\nSELECT 1;\n```", remarkMermaid);
    const [diagram, code] = tree.children;
    expect(dataOf(diagram)).toEqual({ hName: "div", hProperties: { dataMermaid: "" } });
    expect(text(diagram as Paragraph)).toBe("graph TD\n  A --> B");
    expect(code.type).toBe("code");
  });
});
