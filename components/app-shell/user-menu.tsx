import Link from "next/link";
import { LogOut, ShieldCheck, UserRound, type LucideIcon } from "lucide-react";

import { logout } from "@/app/actions/auth";
import { isAdmin, type SessionUser } from "@/lib/access";
import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

type UserMenuProps = {
  user: SessionUser;
  /** Called after a link is clicked, e.g. to close the mobile menu. */
  onNavigate?: () => void;
};

const itemClass = cn(
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
  "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
  "focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
);

function MenuLink({ href, icon: Icon, label, onNavigate }: { href: string; icon: LucideIcon; label: string; onNavigate?: () => void }) {
  return (
    <Link href={href} onClick={onNavigate} className={itemClass}>
      <Icon aria-hidden className="size-4.5 shrink-0 text-sidebar-foreground/60" />
      {label}
    </Link>
  );
}

/** Signed-in user's name and email, with Account, Admin (admins only) and Log out. */
export function UserMenu({ user, onNavigate }: UserMenuProps) {
  return (
    <div className="space-y-2 border-t border-sidebar-border pt-4">
      <div className="flex items-center gap-3 px-2 pb-1">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary"
        >
          {initials(user.name, user.email)}
        </span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-semibold">{user.name || user.email}</span>
          <span className="block truncate text-xs text-muted-foreground">{user.email}</span>
        </span>
      </div>
      <ul className="flex flex-col gap-0.5" aria-label="Account">
        <li>
          <MenuLink href="/account" icon={UserRound} label="Account" onNavigate={onNavigate} />
        </li>
        {isAdmin(user) ? (
          <li>
            <MenuLink href="/admin/users" icon={ShieldCheck} label="Admin" onNavigate={onNavigate} />
          </li>
        ) : null}
        <li>
          <form action={logout}>
            <button type="submit" className={itemClass}>
              <LogOut aria-hidden className="size-4.5 shrink-0 text-sidebar-foreground/60" />
              Log out
            </button>
          </form>
        </li>
      </ul>
    </div>
  );
}
