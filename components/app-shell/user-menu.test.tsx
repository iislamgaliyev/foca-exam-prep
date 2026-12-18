import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/app/actions/auth", () => ({ logout: vi.fn() }));

const { UserMenu } = await import("./user-menu");

describe("UserMenu", () => {
  it("shows the user's name, email and initials", () => {
    render(<UserMenu user={{ id: "s", email: "sam@x.io", name: "Sam Student", role: "STUDENT" }} />);
    expect(screen.getByText("Sam Student")).toBeInTheDocument();
    expect(screen.getByText("sam@x.io")).toBeInTheDocument();
    expect(screen.getByText("SS")).toBeInTheDocument();
  });

  it("shows Account and Log out, but no Admin link, for students", () => {
    render(<UserMenu user={{ id: "s", email: "sam@x.io", name: "Sam", role: "STUDENT" }} />);
    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
    expect(screen.getByRole("button", { name: "Log out" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Admin" })).not.toBeInTheDocument();
  });

  it("shows the Admin link for admins", () => {
    render(<UserMenu user={{ id: "a", email: "ada@x.io", name: "Ada", role: "ADMIN" }} />);
    expect(screen.getByRole("link", { name: "Admin" })).toHaveAttribute("href", "/admin/users");
  });
});
