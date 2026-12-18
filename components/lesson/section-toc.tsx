"use client";

import { Check, ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

import { useReadProgress } from "./read-progress";

export type TocEntry = { id: string; anchor: string; title: string };

function TocList({ sections }: { sections: TocEntry[] }) {
  const { isRead } = useReadProgress();
  return (
    <ol className="space-y-0.5">
      {sections.map((section, index) => {
        const read = isRead(section.id);
        return (
          <li key={section.id}>
            <a
              href={`#${section.anchor}`}
              className="flex items-start gap-2.5 rounded-lg px-2.5 py-2 text-sm text-foreground/80 transition-colors hover:bg-sidebar-accent/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
            >
              <span
                className={cn(
                  "mt-px flex size-5 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-semibold",
                  read ? "bg-success text-success-foreground" : "bg-muted text-muted-foreground",
                )}
              >
                {read ? <Check aria-hidden className="size-3" strokeWidth={3} /> : index + 1}
              </span>
              <span className="flex-1">
                {section.title}
                {read ? <span className="sr-only"> (read)</span> : null}
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

/** Lesson contents with read checkmarks: a sticky sidebar on large screens, a collapsible list below. */
export function SectionToc({ sections }: { sections: TocEntry[] }) {
  const { progress } = useReadProgress();
  const heading = (
    <span className="flex items-baseline justify-between gap-2">
      <span className="font-heading text-base font-semibold">Contents</span>
      <span className="text-xs text-muted-foreground">
        {progress.read}/{progress.total} read
      </span>
    </span>
  );

  return (
    <>
      <nav aria-label="Lesson contents" className="hidden lg:block">
        <div className="sticky top-44 max-h-[calc(100dvh-12rem)] space-y-3 overflow-y-auto pr-1">
          <div className="px-2.5">{heading}</div>
          <TocList sections={sections} />
        </div>
      </nav>
      <details className="group rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/10 lg:hidden">
        <summary className="flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden">
          <span className="flex-1">{heading}</span>
          <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180" />
        </summary>
        <nav aria-label="Lesson contents (compact)" className="mt-3">
          <TocList sections={sections} />
        </nav>
      </details>
    </>
  );
}
