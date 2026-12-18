/**
 * Remark plugin that turns ```mermaid fenced code blocks into
 * `<div data-mermaid>source</div>` so the syntax highlighter skips them and
 * the renderer can swap in the client-side Mermaid component. Pure.
 */
import type { Root, RootContent } from "mdast";

function walk(node: Root | RootContent): void {
  if (!("children" in node)) return;
  node.children = node.children.map((child) => {
    if (child.type === "code" && child.lang?.toLowerCase() === "mermaid") {
      return {
        type: "paragraph",
        children: [{ type: "text", value: child.value }],
        data: { hName: "div", hProperties: { dataMermaid: "" } },
      } as RootContent;
    }
    walk(child as RootContent);
    return child;
  }) as typeof node.children;
}

export default function remarkMermaid() {
  return (tree: Root) => {
    walk(tree);
  };
}
