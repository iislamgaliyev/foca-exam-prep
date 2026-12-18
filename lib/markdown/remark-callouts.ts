/**
 * Remark plugin for lesson callouts, written as GitHub-style alert blockquotes:
 *
 *   > [!EXAMPLE] Optional title
 *   > Body text…
 *
 * Kinds (case-insensitive, with aliases):
 *   EXAMPLE                                   → "example"   (Example)
 *   EXAM-TIP, EXAM TIP, TIP                   → "exam-tip"  (Exam tip)
 *   WATCH-OUT, WATCH OUT, WARNING, CAUTION,
 *   PITFALL                                   → "watch-out" (Watch out)
 *   NOTE, INFO                                → "note"      (Note)
 *
 * The blockquote becomes `<aside data-callout="kind">`; a title written after
 * the marker becomes a first `<p data-callout-title>` child. Blockquotes
 * without a known marker are left alone. Pure: works on the mdast tree only.
 */
import type { Blockquote, Paragraph, PhrasingContent, Root, RootContent, Text } from "mdast";

export type CalloutKind = "example" | "exam-tip" | "watch-out" | "note";

export const CALLOUT_LABELS: Record<CalloutKind, string> = {
  example: "Example",
  "exam-tip": "Exam tip",
  "watch-out": "Watch out",
  note: "Note",
};

const ALIASES: Record<string, CalloutKind> = {
  example: "example",
  "exam-tip": "exam-tip",
  tip: "exam-tip",
  "watch-out": "watch-out",
  warning: "watch-out",
  caution: "watch-out",
  pitfall: "watch-out",
  note: "note",
  info: "note",
};

/** "[!Exam Tip]" → "exam-tip"; unknown or malformed markers → null. */
export function calloutKind(marker: string): CalloutKind | null {
  const match = /^\[!([A-Za-z][A-Za-z _-]*)\]$/.exec(marker.trim());
  if (!match) return null;
  const key = match[1].trim().toLowerCase().replace(/[\s_]+/g, "-");
  return ALIASES[key] ?? null;
}

const MARKER = /^\s*(\[![A-Za-z][A-Za-z _-]*\])[ \t]*/;

type WithData = { data?: { hName?: string; hProperties?: Record<string, unknown> } };

function transformBlockquote(node: Blockquote): void {
  const first = node.children[0];
  if (first?.type !== "paragraph") return;
  const lead = first.children[0];
  if (lead?.type !== "text") return;
  const match = MARKER.exec(lead.value);
  if (!match) return;
  const kind = calloutKind(match[1]);
  if (!kind) return;

  // Strip the marker; everything up to the first line break is the title.
  const rest: PhrasingContent[] = [{ ...lead, value: lead.value.slice(match[0].length) }, ...first.children.slice(1)];
  const title: PhrasingContent[] = [];
  const body: PhrasingContent[] = [];
  let inBody = false;
  for (const child of rest) {
    if (inBody) {
      body.push(child);
      continue;
    }
    if (child.type === "break") {
      inBody = true;
      continue;
    }
    if (child.type === "text" && child.value.includes("\n")) {
      const at = child.value.indexOf("\n");
      const before = child.value.slice(0, at);
      const after = child.value.slice(at + 1);
      if (before) title.push({ ...child, value: before } as Text);
      if (after) body.push({ ...child, value: after } as Text);
      inBody = true;
      continue;
    }
    title.push(child);
  }
  const trimmedTitle = trimText(title);

  const children: RootContent[] = [];
  if (trimmedTitle.length > 0) {
    const titleParagraph: Paragraph & WithData = {
      type: "paragraph",
      children: trimmedTitle,
      data: { hProperties: { dataCalloutTitle: "" } },
    };
    children.push(titleParagraph);
  }
  const trimmedBody = trimText(body);
  if (trimmedBody.length > 0) children.push({ ...first, children: trimmedBody });
  children.push(...node.children.slice(1));

  node.children = children as Blockquote["children"];
  (node as Blockquote & WithData).data = {
    ...(node as WithData).data,
    hName: "aside",
    hProperties: { dataCallout: kind },
  };
}

/** Drops leading/trailing whitespace-only text from a run of inline nodes. */
function trimText(nodes: PhrasingContent[]): PhrasingContent[] {
  const out = [...nodes];
  while (out[0]?.type === "text" && out[0].value.trim() === "") out.shift();
  while (out.at(-1)?.type === "text" && (out.at(-1) as Text).value.trim() === "") out.pop();
  if (out[0]?.type === "text") out[0] = { ...out[0], value: out[0].value.trimStart() };
  const last = out.at(-1);
  if (last?.type === "text") out[out.length - 1] = { ...last, value: last.value.trimEnd() };
  return out;
}

function walk(node: Root | RootContent): void {
  if (node.type === "blockquote") transformBlockquote(node);
  if ("children" in node) for (const child of node.children) walk(child as RootContent);
}

export default function remarkCallouts() {
  return (tree: Root) => {
    walk(tree);
  };
}
