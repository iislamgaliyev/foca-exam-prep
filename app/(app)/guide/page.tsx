import "katex/dist/katex.min.css";

import type { Metadata } from "next";

import { GuideContent } from "@/components/guide/guide-content";
import { PageHeader } from "@/components/app-shell/page-header";
import { requireStudent } from "@/lib/auth-guard";
import { loadGuide } from "@/lib/guide-file";

export const metadata: Metadata = { title: "Guide" };

/**
 * The user guide (students only; admins get a 404). Read from content/guide.md,
 * not the DB. Rendered without <Suspense> on purpose: the help links jump to
 * /guide#studying-a-topic and /guide#reviews, and a client-side navigation can
 * only scroll to an anchor that is in the page when it arrives (a streamed
 * section isn't there yet). It is one static file, so there is nothing slow to wait for.
 */
export default async function GuidePage() {
  await requireStudent();
  const guide = loadGuide();

  return (
    <>
      <PageHeader
        title="Guide"
        description="How to study a topic, how reviews work, what the Dashboard and Stats show, and a plan for the days left."
      />
      <GuideContent sections={guide.sections} />
    </>
  );
}
