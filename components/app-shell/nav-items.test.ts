import { describe, expect, it } from "vitest";
import { GUIDE_NAV_ITEM, NAV_ITEMS, isNavItemActive, navItemsFor } from "./nav-items";

describe("NAV_ITEMS", () => {
  it("lists Dashboard, Topics, Reviews and Stats in order", () => {
    expect(NAV_ITEMS.map((item) => [item.label, item.href])).toEqual([
      ["Dashboard", "/"],
      ["Topics", "/topics"],
      ["Reviews", "/reviews"],
      ["Stats", "/stats"],
    ]);
  });
});

describe("navItemsFor", () => {
  it("adds Guide after Stats for students", () => {
    expect(navItemsFor("STUDENT").map((item) => item.label)).toEqual(["Dashboard", "Topics", "Reviews", "Stats", "Guide"]);
    expect(GUIDE_NAV_ITEM.href).toBe("/guide");
  });

  it("gives admins no Guide", () => {
    expect(navItemsFor("ADMIN")).toEqual(NAV_ITEMS);
    expect(navItemsFor("ADMIN").map((item) => item.href)).not.toContain("/guide");
  });
});

describe("isNavItemActive", () => {
  it("matches the dashboard only on the root path", () => {
    expect(isNavItemActive("/", "/")).toBe(true);
    expect(isNavItemActive("/", "/topics")).toBe(false);
  });

  it("matches a section and its sub-pages", () => {
    expect(isNavItemActive("/topics", "/topics")).toBe(true);
    expect(isNavItemActive("/topics", "/topics/relational-model")).toBe(true);
  });

  it("does not match paths that merely share a prefix", () => {
    expect(isNavItemActive("/stats", "/statsx")).toBe(false);
    expect(isNavItemActive("/topics", "/reviews")).toBe(false);
  });
});
