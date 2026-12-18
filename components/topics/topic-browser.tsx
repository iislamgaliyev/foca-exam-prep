"use client";

import { Search, SearchX, X } from "lucide-react";
import { useId, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_LABELS,
  CATEGORY_ORDER,
  EMPTY_FILTER,
  STATUS_LABELS,
  STATUS_ORDER,
  filterTopics,
  groupByCategory,
  type CategoryFilter,
  type StatusFilter,
  type TopicFilter,
  type TopicOverview,
} from "@/lib/topics";
import { cn } from "@/lib/utils";

import { TopicCard } from "./topic-card";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "ALL", label: "All" },
  ...STATUS_ORDER.map((status) => ({ value: status, label: STATUS_LABELS[status] })),
];

/** Search, status / category filters and the grouped grid of topic cards. */
export function TopicBrowser({ topics }: { topics: TopicOverview[] }) {
  const [filter, setFilter] = useState<TopicFilter>(EMPTY_FILTER);
  const searchId = useId();
  const categoryId = useId();
  const visible = filterTopics(topics, filter);
  const groups = groupByCategory(visible);
  const filtered = filter.query.trim() !== "" || filter.status !== "ALL" || filter.category !== "ALL";

  const counts = new Map<StatusFilter, number>([["ALL", topics.length]]);
  for (const topic of topics) counts.set(topic.status, (counts.get(topic.status) ?? 0) + 1);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-2xl bg-card p-4 shadow-soft ring-1 ring-foreground/10 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="sr-only">
              Search topics
            </label>
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id={searchId}
              type="search"
              placeholder="Search by title, keyword or number…"
              value={filter.query}
              onChange={(e) => setFilter((f) => ({ ...f, query: e.target.value }))}
              className="h-10 pl-9"
            />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor={categoryId} className="text-sm text-muted-foreground">
              Category
            </label>
            <select
              id={categoryId}
              value={filter.category}
              onChange={(e) => setFilter((f) => ({ ...f, category: e.target.value as CategoryFilter }))}
              className="h-10 rounded-lg border border-input bg-background px-3 text-sm focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
            >
              <option value="ALL">All categories</option>
              {CATEGORY_ORDER.map((category) => (
                <option key={category} value={category}>
                  {CATEGORY_LABELS[category]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-2">
          {STATUS_OPTIONS.map(({ value, label }) => {
            const active = filter.status === value;
            return (
              <button
                key={value}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter((f) => ({ ...f, status: value }))}
                className={cn(
                  "inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none",
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground hover:bg-accent",
                )}
              >
                {label}
                <span className={cn("text-xs", active ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {counts.get(value) ?? 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        {visible.length} of {topics.length} topics shown
      </p>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-card px-6 py-14 text-center shadow-soft ring-1 ring-foreground/10">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-accent text-primary">
            <SearchX aria-hidden className="size-6" />
          </span>
          <h2 className="text-xl font-semibold">No topics match</h2>
          <p className="max-w-md text-sm text-muted-foreground">Try a different search or clear the filters.</p>
          <Button variant="outline" onClick={() => setFilter(EMPTY_FILTER)}>
            <X aria-hidden />
            Clear filters
          </Button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.category} aria-labelledby={`category-${group.category}`} className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`category-${group.category}`} className="text-xl font-semibold sm:text-2xl">
                {group.label}
              </h2>
              <span className="text-sm text-muted-foreground">
                {group.topics.length} {group.topics.length === 1 ? "topic" : "topics"}
                {filtered ? " shown" : ""}
              </span>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {group.topics.map((topic) => (
                <li key={topic.id}>
                  <TopicCard topic={topic} />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
