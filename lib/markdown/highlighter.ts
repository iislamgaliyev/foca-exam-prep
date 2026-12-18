/**
 * Shiki highlighter for lesson code blocks, created once per server process.
 * Uses the JavaScript regex engine (no WebAssembly) and a fixed set of
 * languages; anything else falls back to plain text.
 */
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

export const CODE_THEME = "vitesse-light";

/** Languages lesson authors can use in fenced code blocks (plus their aliases). */
export const CODE_LANGUAGES = [
  "sql",
  "python",
  "java",
  "c",
  "cpp",
  "csharp",
  "javascript",
  "typescript",
  "bash",
  "json",
  "pascal",
  "php",
  "html",
  "xml",
  "yaml",
] as const;

let highlighter: Promise<HighlighterCore> | undefined;

export function getHighlighter(): Promise<HighlighterCore> {
  highlighter ??= createHighlighterCore({
    engine: createJavaScriptRegexEngine(),
    themes: [import("shiki/themes/vitesse-light.mjs")],
    langs: [
      import("shiki/langs/sql.mjs"),
      import("shiki/langs/python.mjs"),
      import("shiki/langs/java.mjs"),
      import("shiki/langs/c.mjs"),
      import("shiki/langs/cpp.mjs"),
      import("shiki/langs/csharp.mjs"),
      import("shiki/langs/javascript.mjs"),
      import("shiki/langs/typescript.mjs"),
      import("shiki/langs/bash.mjs"),
      import("shiki/langs/json.mjs"),
      import("shiki/langs/pascal.mjs"),
      import("shiki/langs/php.mjs"),
      import("shiki/langs/html.mjs"),
      import("shiki/langs/xml.mjs"),
      import("shiki/langs/yaml.mjs"),
    ],
  }).catch((error: unknown) => {
    highlighter = undefined; // retry on the next request
    throw error;
  });
  return highlighter;
}
