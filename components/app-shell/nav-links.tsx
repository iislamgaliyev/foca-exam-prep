"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { RoleName } from "@/lib/auth-schemas";
import { cn } from "@/lib/utils";
import { isNavItemActive, navItemsFor } from "./nav-items";

type NavLinksProps = {
  /** The signed-in user's role: students also get "Guide". */
  role: RoleName;
  /** Called after a link is clicked, e.g. to close the mobile menu. */
  onNavigate?: () => void;
};

export function NavLinks({ role, onNavigate }: NavLinksProps) {
  const pathname = usePathname();

  return (
    <ul className="flex flex-col gap-1">
      {navItemsFor(role).map(({ href, label, icon: Icon }) => {
        const active = isNavItemActive(href, pathname);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
              )}
            >
              <Icon
                aria-hidden
                className={cn("size-4.5 shrink-0", active ? "text-primary" : "text-sidebar-foreground/60")}
              />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
