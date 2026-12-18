import { Brand } from "./brand";
import { NavLinks } from "./nav-links";

/** Desktop sidebar (hidden below the lg breakpoint, where MobileNav takes over). */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 border-r border-sidebar-border bg-sidebar px-4 py-6 lg:flex">
      <div className="px-2">
        <Brand />
      </div>
      <nav aria-label="Main">
        <NavLinks />
      </nav>
    </aside>
  );
}
