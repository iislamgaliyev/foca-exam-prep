import { LayoutDashboard } from "lucide-react";
import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";

export default function DashboardPage() {
  return (
    <>
      <PageHeader title="Dashboard" description="Your progress towards the final exam at a glance." />
      <EmptyState
        icon={LayoutDashboard}
        title="Nothing to show yet"
        description="Once you start studying, your progress, today's reviews and suggested next topics will appear here."
      />
    </>
  );
}
