/**
 * Server-side Markdown renderer for lesson sections: GFM (tables, task
 * lists, strikethrough), KaTeX formulas ($…$ and $$…$$), Shiki code
 * highlighting, Mermaid diagrams (```mermaid, drawn on the client) and
 * Example / Exam tip / Watch out / Note callouts (see remark-callouts).
 */
import rehypeShikiFromHighlighter from "@shikijs/rehype/core";
import { MarkdownAsync, type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { CODE_THEME, getHighlighter } from "@/lib/markdown/highlighter";
import remarkCallouts from "@/lib/markdown/remark-callouts";
import remarkMermaid from "@/lib/markdown/remark-mermaid";
import { cn } from "@/lib/utils";

import { Callout, isCalloutKind } from "./callout";
import { MermaidDiagram } from "./mermaid-diagram";

function textContent(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textContent).join("");
  return "";
}

const components: Components = {
  aside({ node: _node, children, ...props }) {
    const kind = (props as Record<string, unknown>)["data-callout"];
    if (isCalloutKind(kind)) return <Callout kind={kind}>{children}</Callout>;
    return <aside {...props}>{children}</aside>;
  },
  div({ node: _node, children, ...props }) {
    if ((props as Record<string, unknown>)["data-mermaid"] !== undefined) {
      return <MermaidDiagram chart={textContent(children)} />;
    }
    return <div {...props}>{children}</div>;
  },
  table({ node: _node, ...props }) {
    return (
      <div className="lesson-table my-6 overflow-x-auto rounded-xl ring-1 ring-border">
        <table {...props} className="my-0" />
      </div>
    );
  },
  a({ node: _node, href, ...props }) {
    const external = typeof href === "string" && /^https?:\/\//.test(href);
    return <a href={href} {...props} {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})} />;
  },
};

export async function LessonMarkdown({ source, className }: { source: string; className?: string }) {
  const highlighter = await getHighlighter();
  const content = await MarkdownAsync({
    children: source,
    remarkPlugins: [remarkGfm, remarkMath, remarkCallouts, remarkMermaid],
    rehypePlugins: [
      [rehypeKatex, { throwOnError: false, strict: "ignore" }],
      [
        rehypeShikiFromHighlighter,
        highlighter,
        { theme: CODE_THEME, fallbackLanguage: "text", defaultLanguage: "text" },
      ],
    ],
    components,
  });
  return <div className={cn("lesson-prose prose max-w-none", className)}>{content}</div>;
}
