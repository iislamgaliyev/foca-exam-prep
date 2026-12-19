import { render, screen } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

// The /reviews page header with a fake session; the queue itself isn't rendered.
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
vi.mock("@/lib/db", () => ({ prisma: {} }));
vi.mock("@/lib/review-store", () => ({ getReviewQueue: vi.fn() }));

const { default: ReviewsPage } = await import("./page");

const student = { user: { id: "s1", email: "s@x.io", name: "Sam", role: "STUDENT" }, expires: "" };
const admin = { user: { id: "a1", email: "a@x.io", name: "Ada", role: "ADMIN" }, expires: "" };

async function renderHeader() {
  const page = await ReviewsPage();
  const [header] = ([] as ReactNode[]).concat((page.props as { children: ReactNode }).children);
  return render(<>{header as ReactElement}</>);
}

beforeEach(() => {
  session.current = null;
});

describe("/reviews help link", () => {
  it("links students to the guide's Reviews section", async () => {
    session.current = student;
    await renderHeader();
    expect(screen.getByRole("heading", { level: 1, name: "Reviews" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "How does this work?" })).toHaveAttribute("href", "/guide#reviews");
  });

  it("is not shown to admins", async () => {
    session.current = admin;
    await renderHeader();
    expect(screen.getByRole("heading", { level: 1, name: "Reviews" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "How does this work?" })).not.toBeInTheDocument();
  });

  it("redirects signed-out visitors to /login", async () => {
    await expect(ReviewsPage()).rejects.toThrow("REDIRECT:/login");
  });
});
