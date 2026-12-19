/**
 * The student user guide (M13b): `content/guide.md`, rendered on /guide
 * (pure; safe to import from client components; `lib/guide-file.ts` reads the
 * file).
 *
 * The guide is read from disk at request time (it is not seeded into the DB)
 * and split into sections on "## " headings, like a lesson. Each section's
 * anchor is its heading's slug, so /guide#studying-a-topic and /guide#reviews
 * (the help links) are stable as long as those headings keep their names; a
 * test checks that they exist.
 */
import { splitLessonSections } from "./content";

/** Anchors the help links point to. */
export const GUIDE_ANCHORS = {
  studying: "studying-a-topic",
  reviews: "reviews",
} as const;

export type GuideAnchor = (typeof GUIDE_ANCHORS)[keyof typeof GUIDE_ANCHORS];

/** Link to a section of the guide, e.g. "/guide#reviews". */
export function guideHref(anchor: GuideAnchor): string {
  return `/guide#${anchor}`;
}

export interface GuideSection {
  /** DOM id of the section (the heading's slug). */
  anchor: string;
  title: string;
  markdown: string;
}

export interface Guide {
  title: string;
  sections: GuideSection[];
}

/** Splits the guide's Markdown into its title (the "# " line) and "## " sections. */
export function parseGuide(markdown: string): Guide {
  const title = /^#\s+(.+?)\s*$/m.exec(markdown)?.[1] ?? "Guide";
  const sections = splitLessonSections(markdown).map((s) => ({ anchor: s.slug, title: s.title, markdown: s.markdown }));
  return { title, sections };
}
