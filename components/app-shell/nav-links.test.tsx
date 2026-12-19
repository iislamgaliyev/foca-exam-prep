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
    render(<NavLinks role="STUDENT" />);
    expect(screen.getByRole("link", { name: "Dashboard" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Topics" })).toHaveAttribute("href", "/topics");
    expect(screen.getByRole("link", { name: "Reviews" })).toHaveAttribute("href", "/reviews");
    expect(screen.getByRole("link", { name: "Stats" })).toHaveAttribute("href", "/stats");
  });

  it("shows students the Guide after Stats", () => {
    render(<NavLinks role="STUDENT" />);
    const links = screen.getAllByRole("link");
    expect(links.map((l) => l.textContent)).toEqual(["Dashboard", "Topics", "Reviews", "Stats", "Guide"]);
    expect(screen.getByRole("link", { name: "Guide" })).toHaveAttribute("href", "/guide");
  });

  it("shows admins no Guide", () => {
    render(<NavLinks role="ADMIN" />);
    expect(screen.queryByRole("link", { name: "Guide" })).not.toBeInTheDocument();
    expect(screen.getAllByRole("link")).toHaveLength(4);
  });

  it("marks the Guide as current on /guide", () => {
    pathname.current = "/guide";
    render(<NavLinks role="STUDENT" />);
    expect(screen.getByRole("link", { name: "Guide" })).toHaveAttribute("aria-current", "page");
  });

  it("marks only the current section with aria-current", () => {
    pathname.current = "/topics/relational-model";
    render(<NavLinks role="STUDENT" />);
    expect(screen.getByRole("link", { name: "Topics" })).toHaveAttribute("aria-current", "page");
    for (const name of ["Dashboard", "Reviews", "Stats"]) {
      expect(screen.getByRole("link", { name })).not.toHaveAttribute("aria-current");
    }
  });

  it("calls onNavigate when a link is clicked", () => {
    const onNavigate = vi.fn();
    render(<NavLinks role="STUDENT" onNavigate={onNavigate} />);
    const link = screen.getByRole("link", { name: "Reviews" });
    // jsdom can't navigate; stop the default so only our handler runs.
    link.addEventListener("click", (event) => event.preventDefault());
    fireEvent.click(link);
    expect(onNavigate).toHaveBeenCalledTimes(1);
  });
});
