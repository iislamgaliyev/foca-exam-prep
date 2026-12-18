import type { Metadata } from "next";
import { CalendarClock } from "lucide-react";
import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";

export const metadata: Metadata = { title: "Reviews" };

export default function ReviewsPage() {
  return (
    <>
      <PageHeader title="Reviews" description="Spaced-repetition quizzes for the topics you have learnt." />
      <EmptyState
        icon={CalendarClock}
        title="No reviews due"
        description="When you finish a topic, its first review is scheduled three days later and shows up here."
      />
    </>
  );
}
