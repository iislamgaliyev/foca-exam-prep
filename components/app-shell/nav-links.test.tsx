import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { NavLinks } from "./nav-links";

const pathname = vi.hoisted(() => ({ current: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
}));

describe("NavLinks", () => {
  beforeEach(() => {
    pathname.current = "/";
  });

  it("renders a link for every section", () => {
    render(<NavLinks />);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Topics" })).toHaveAttribute("href", "/topics");
    expect(screen.getByRole("link", { name: "Reviews" })).toHaveAttribute("href", "/reviews");
    expect(screen.getByRole("link", { name: "Stats" })).toHaveAttribute("href", "/stats");
  });

  it("marks only the current section with aria-current", () => {
    pathname.current = "/topics/relational-model";
    render(<NavLinks />);
    expect(screen.getByRole("link", { name: "Topics" })).toHaveAttribute("aria-current", "page");
    for (const name of ["Dashboard", "Reviews", "Stats"]) {
      expect(screen.getByRole("link", { name })).not.toHaveAttribute("aria-current");
    }
  });

  it("calls onNavigate when a link is clicked", () => {
    const onNavigate = vi.fn();
    render(<NavLinks onNavigate={onNavigate} />);
    const link = screen.getByRole("link", { name: "Reviews" });
    // jsdom can't navigate; stop the default so only our handler runs.
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});
