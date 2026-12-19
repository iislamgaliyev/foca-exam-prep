import { render, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The /guide page with a fake session; Next's notFound()/redirect() throw markers.
const session = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/auth", () => ({ auth: vi.fn(async () => session.current) }));
vi.mock("next/navigation", () => ({
  redirect: vi.fn((url: string) => {
    throw new Error(`REDIRECT:${url}`);
  }),
  notFound: vi.fn(() => {
    throw new Error("NOT_FOUND");
  }),
}));
vi.mock("next/headers", () => ({ cookies: vi.fn(async () => ({ get: () => undefined })) }));
// The page imports KaTeX's stylesheet; the test runner doesn't process CSS.
vi.mock("katex/dist/katex.min.css", () => ({}));

const { default: GuidePage } = await import("./page");
const { GuideContent } = await import("@/components/guide/guide-content");

const student = { user: { id: "s1", email: "s@x.io", name: "Sam", role: "STUDENT" }, expires: "" };
const admin = { user: { id: "a1", email: "a@x.io", name: "Ada", role: "ADMIN" }, expires: "" };

function children(element: ReactElement): ReactNode[] {
  return ([] as ReactNode[]).concat((element.props as { children?: ReactNode }).children ?? []);
}

beforeEach(() => {
  session.current = null;
});

describe("/guide", () => {
  it("redirects signed-out visitors to /login", async () => {
    await expect(GuidePage()).rejects.toThrow("REDIRECT:/login");
  });

  it("is a 404 for admins", async () => {
    session.current = admin;
    await expect(GuidePage()).rejects.toThrow("NOT_FOUND");
  });

  it("shows students the guide from content/guide.md, rendered without Suspense so anchors exist", async () => {
    session.current = student;
    const page = await GuidePage();
    const [header, content] = children(page);
    render(<>{header}</>);
    expect(screen.getByRole("heading", { level: 1, name: "Guide" })).toBeInTheDocument();

    const guide = content as ReactElement<{ sections: { anchor: string }[] }>;
    expect(guide.type).toBe(GuideContent);
    expect(guide.props.sections.map((s) => s.anchor)).toEqual([
      "studying-a-topic",
      "reviews",
      "dashboard-and-stats-explained",
      "a-suggested-daily-plan",
      "topic-statuses",
    ]);
  });
});
