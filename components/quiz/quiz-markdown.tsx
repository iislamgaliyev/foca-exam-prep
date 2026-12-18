"use client";

import Markdown, { type Components } from "react-markdown";
import rehypeKatex from "rehype-katex";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";

import { cn } from "@/lib/utils";

const REMARK = [remarkGfm, remarkMath];
const REHYPE: Parameters<typeof Markdown>[0]["rehypePlugins"] = [[rehypeKatex, { throwOnError: false, strict: "ignore" }]];

// Options and short answers render inline (no paragraph margins inside labels).
const INLINE: Components = {
  p: ({ node: _node, ...props }) => <span {...props} />,
};

/**
 * Markdown for quiz prompts, options and explanations, rendered in the
 * browser because quiz questions arrive through server actions: GFM, inline
 * code and KaTeX formulas ($…$, $$…$$). The KaTeX stylesheet is loaded by the
 * Learn page.
 */
export function QuizMarkdown({ source, inline = false, className }: { source: string; inline?: boolean; className?: string }) {
  const Tag = inline ? "span" : "div";
  return (
    <Tag className={cn("quiz-markdown", !inline && "space-y-3", className)}>
      <Markdown remarkPlugins={REMARK} rehypePlugins={REHYPE} components={inline ? INLINE : undefined}>
        {source}
      </Markdown>
    </Tag>
  );
}
