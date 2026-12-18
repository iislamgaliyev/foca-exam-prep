"use client";

import { useEffect, useId, useState } from "react";

type MermaidApi = (typeof import("mermaid"))["default"];

let mermaidPromise: Promise<MermaidApi> | undefined;

/** Loads Mermaid in the browser once and applies the cream theme. */
function loadMermaid(): Promise<MermaidApi> {
  mermaidPromise ??= import("mermaid").then(({ default: mermaid }) => {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
      themeVariables: {
        background: "#FFFDF8",
        primaryColor: "#F6E5D9",
        primaryBorderColor: "#C9714A",
        primaryTextColor: "#3A332B",
        secondaryColor: "#E7EEE2",
        secondaryBorderColor: "#7A9A6E",
        tertiaryColor: "#F8ECD0",
        tertiaryBorderColor: "#D9A441",
        lineColor: "#8C7A66",
        textColor: "#3A332B",
        mainBkg: "#F6E5D9",
        nodeBorder: "#C9714A",
        clusterBkg: "#FBF7EF",
        clusterBorder: "#E9E0D1",
        edgeLabelBackground: "#FFFDF8",
      },
    });
    return mermaid;
  });
  return mermaidPromise;
}

/** Renders a Mermaid diagram on the client; shows the source while loading or if it fails. */
export function MermaidDiagram({ chart }: { chart: string }) {
  const reactId = useId();
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const id = `mermaid-${reactId.replace(/[^A-Za-z0-9_-]/g, "")}`;
    loadMermaid()
      .then((mermaid) => mermaid.render(id, chart))
      .then(({ svg: rendered }) => {
        if (!cancelled) {
          setSvg(rendered);
          setFailed(false);
        }
      })
      .catch(() => {
        // Mermaid can leave its scratch element behind after a parse error.
        document.getElementById(`d${id}`)?.remove();
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [chart, reactId]);

  if (svg) {
    return (
      <figure
        data-mermaid-rendered=""
        className="my-6 flex justify-center overflow-x-auto rounded-xl bg-card p-4 ring-1 ring-border [&_svg]:h-auto [&_svg]:max-w-full"
        // Mermaid output with securityLevel "strict" (sanitized); the source is our own lesson content.
        dangerouslySetInnerHTML={{ __html: svg }}
      />
    );
  }

  return (
    <figure className="my-6 rounded-xl bg-muted/60 p-4 ring-1 ring-border" aria-busy={!failed}>
      <pre className="m-0 overflow-x-auto bg-transparent p-0 font-mono text-xs text-muted-foreground">{chart}</pre>
      <figcaption className="mt-2 text-xs text-muted-foreground">
        {failed ? "This diagram couldn't be drawn; its source is shown instead." : "Drawing diagram…"}
      </figcaption>
    </figure>
  );
}
