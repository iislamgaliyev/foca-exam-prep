import type { Metadata } from "next";
import { ChartColumn } from "lucide-react";
import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";

export const metadata: Metadata = { title: "Stats" };

export default function StatsPage() {
  return (
    <>
      <PageHeader title="Stats" description="Study time, quiz scores and daily activity." />
      <EmptyState
        icon={ChartColumn}
        title="No study data yet"
        description="Charts of your study time and quiz scores will appear after your first study session."
      />
    </>
  );
}
