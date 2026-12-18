import Link from "next/link";

import { LEARN_TABS, type LearnTab } from "@/lib/topics";
import { cn } from "@/lib/utils";

/** Lesson · Quiz · Notes switcher; each tab is a link (`?tab=`), so it works without JavaScript. */
export function LearnTabs({ slug, active }: { slug: string; active: LearnTab }) {
  return (
    <nav aria-label="Learn view" className="mb-6">
      <ul className="inline-flex gap-1 rounded-xl bg-secondary p-1">
        {LEARN_TABS.map((tab) => {
          const current = tab.key === active;
          return (
            <li key={tab.key}>
              <Link
                href={tab.key === "lesson" ? `/topics/${slug}` : `/topics/${slug}?tab=${tab.key}`}
                aria-current={current ? "page" : undefined}
                scroll={false}
                className={cn(
                  "inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                  current ? "bg-card text-foreground shadow-soft" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {tab.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
