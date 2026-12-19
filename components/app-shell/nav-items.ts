import { BookOpen, CalendarClock, ChartColumn, CircleHelp, LayoutDashboard, type LucideIcon } from "lucide-react";

import type { RoleName } from "@/lib/auth-schemas";

export type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

/** Main navigation, in display order. */
export const NAV_ITEMS: readonly NavItem[] = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/topics", label: "Topics", icon: BookOpen },
  { href: "/reviews", label: "Reviews", icon: CalendarClock },
  { href: "/stats", label: "Stats", icon: ChartColumn },
];

/** The user guide (M13b): students only, after Stats. */
export const GUIDE_NAV_ITEM: NavItem = { href: "/guide", label: "Guide", icon: CircleHelp };

/** The navigation a user with `role` sees: the main items, plus "Guide" for students. */
export function navItemsFor(role: RoleName): readonly NavItem[] {
  return role === "STUDENT" ? [...NAV_ITEMS, GUIDE_NAV_ITEM] : NAV_ITEMS;
}

/**
 * Whether a nav item is the current page. "/" matches only itself; other items
 * also match their sub-pages (e.g. /topics/databases → Topics).
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
