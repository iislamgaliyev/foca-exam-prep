"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import type { SessionUser } from "@/lib/access";
import { Brand } from "./brand";
import { NavLinks } from "./nav-links";
import { UserMenu } from "./user-menu";

/** Slide-out navigation for small screens. */
export function MobileNav({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
          <Menu aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-72 gap-8 bg-sidebar px-4 py-6">
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SheetDescription className="sr-only">Main sections of the app</SheetDescription>
        <div className="px-2">
          <Brand />
        </div>
        <nav aria-label="Main" className="flex-1">
          <NavLinks role={user.role} onNavigate={close} />
        </nav>
        <UserMenu user={user} onNavigate={close} />
      </SheetContent>
    </Sheet>
  );
}
