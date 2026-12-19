import { ChevronDown } from "lucide-react";

import type { GuideSection } from "@/lib/guide";

const linkClass =
  "flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground/80 transition-colors hover:bg-sidebar-accent/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

function TocList({ sections }: { sections: Pick<GuideSection, "anchor" | "title">[] }) {
  return (
    <ol className="space-y-0.5">
      {sections.map((section, index) => (
        <li key={section.anchor}>
          <a href={`#${section.anchor}`} className={linkClass}>
            <span className="mt-px flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-[0.7rem] font-semibold text-muted-foreground">
              {index + 1}
            </span>
            <span className="flex-1">{section.title}</span>
          </a>
        </li>
      ))}
    </ol>
  );
}

/**
 * The guide's contents, like the Learn view's: a sticky sidebar on large
 * screens, a collapsible list below. Plain jump links, no client JS.
 */
export function GuideToc({ sections }: { sections: Pick<GuideSection, "anchor" | "title">[] }) {
  const heading = <span className="font-heading text-base font-semibold">Contents</span>;
  return (
    <>
      <nav aria-label="Guide contents" className="hidden lg:block">
        <div className="sticky top-24 max-h-[calc(100dvh-7rem)] space-y-3 overflow-y-auto pr-1">
          <div className="px-2.5">{heading}</div>
          <TocList sections={sections} />
        </div>
      </nav>
      <details className="group rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/10 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
          <span className="flex-1">{heading}</span>
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Guide contents (compact)" className="mt-3">
          <TocList sections={sections} />
        </nav>
      </details>
    </>
  );
}
