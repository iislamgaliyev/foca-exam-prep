import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";

export const metadata: Metadata = { title: "Topics" };

export default function TopicsPage() {
  return (
    <>
      <PageHeader title="Topics" description="All 22 exam topics, grouped by category." />
      <EmptyState
        icon={BookOpen}
        title="No topics yet"
        description="Topics and lessons will appear here once the content has been loaded."
      />
    </>
  );
}
