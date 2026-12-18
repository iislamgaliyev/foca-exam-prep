"use client";

import { Check, CheckCircle2 } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";

import { useReadProgress } from "./read-progress";

/**
 * Calls `onReached` once the element is on screen *and* the user has scrolled
 * since the page loaded, so short sections that happen to be visible on load
 * aren't marked read without being looked at.
 */
export function useReachedOnScroll(
  ref: React.RefObject<Element | null>,
  onReached: () => void,
  enabled: boolean,
): void {
  const callback = useRef(onReached);
  useEffect(() => {
    callback.current = onReached;
  });

  useEffect(() => {
    const element = ref.current;
    if (!enabled || !element || typeof IntersectionObserver === "undefined") return;
    let visible = false;
    let scrolled = false;
    const check = () => {
      if (visible && scrolled) callback.current();
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      check();
    });
    observer.observe(element);
    const onScroll = () => {
      scrolled = true;
      check();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [ref, enabled]);
}

/** One lesson section: heading, rendered Markdown and its read state. */
export function LessonSection({
  id,
  anchor,
  title,
  children,
}: {
  id: string;
  anchor: string;
  title: string;
  children: React.ReactNode;
}) {
  const { isRead, markRead } = useReadProgress();
  const read = isRead(id);
  const end = useRef<HTMLDivElement>(null);
  useReachedOnScroll(end, () => markRead(id, "auto"), !read);

  return (
    <section
      id={anchor}
      aria-labelledby={`${anchor}-title`}
      data-read={read ? "" : undefined}
      className="scroll-mt-40 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10 sm:p-8"
    >
      <h2 id={`${anchor}-title`} className="mb-5 flex items-start gap-3 text-2xl font-semibold sm:text-[1.75rem]">
        <span className="flex-1">{title}</span>
        {read ? (
          <CheckCircle2 aria-label="Read" role="img" className="mt-1.5 size-5 shrink-0 text-success" />
        ) : null}
      </h2>
      {children}
      <div ref={end} className="mt-8 flex items-center justify-end border-t border-border/70 pt-4">
        {read ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-[#4f6b45]">
            <Check aria-hidden className="size-4" />
            Section read
          </span>
        ) : (
          <Button variant="outline" onClick={() => markRead(id, "manual")}>
            <Check aria-hidden />
            Mark read
          </Button>
        )}
      </div>
    </section>
  );
}
