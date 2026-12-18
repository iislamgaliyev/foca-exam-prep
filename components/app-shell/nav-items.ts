import { BookOpen, CalendarClock, ChartColumn, LayoutDashboard, type LucideIcon } from "lucide-react";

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

/**
 * Whether a nav item is the current page. "/" matches only itself; other items
 * also match their sub-pages (e.g. /topics/databases → Topics).
 */
export function isNavItemActive(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
