import { CircleHelp } from "lucide-react";
import Link from "next/link";

import { guideHref, type GuideAnchor } from "@/lib/guide";
import { cn } from "@/lib/utils";

export const GUIDE_LINK_LABEL = "How does this work?";

/**
 * "How does this work?" help link to a section of the user guide. Render it
 * for students only: admins have no guide (it is a 404 for them).
 */
export function GuideLink({ anchor, className }: { anchor: GuideAnchor; className?: string }) {
  return (
    <Link
      href={guideHref(anchor)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        className,
      )}
    >
      <CircleHelp aria-hidden className="size-4 shrink-0" />
      {GUIDE_LINK_LABEL}
    </Link>
  );
}
