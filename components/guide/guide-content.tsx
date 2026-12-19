import { LessonMarkdown } from "@/components/lesson/lesson-markdown";
import type { GuideSection } from "@/lib/guide";

import { GuideToc } from "./guide-toc";

/** The guide's sections, rendered with the lesson renderer, next to its contents list. */
export async function GuideContent({ sections }: { sections: GuideSection[] }) {
  const rendered = await Promise.all(
    sections.map(async (section) => ({ section, body: await LessonMarkdown({ source: section.markdown }) })),
  );

  return (
    <div className="grid gap-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-10">
      <GuideToc sections={sections} />
      <div className="min-w-0 space-y-6">
        {rendered.map(({ section, body }) => (
          <section
            key={section.anchor}
            id={section.anchor}
            aria-labelledby={`${section.anchor}-title`}
            className="scroll-mt-24 rounded-2xl bg-card p-5 shadow-soft ring-1 ring-foreground/10 sm:p-8"
          >
            <h2 id={`${section.anchor}-title`} className="mb-5 text-2xl font-semibold sm:text-[1.75rem]">
              {section.title}
            </h2>
            {body}
          </section>
        ))}
      </div>
    </div>
  );
}
