import Link from "next/link";
import { GraduationCap } from "lucide-react";

export function Brand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
    >
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <GraduationCap aria-hidden className="size-5" />
      </span>
      <span className="leading-tight">
        <span className="block font-heading text-lg font-semibold">FOCA Exam Prep</span>
        <span className="block text-xs text-muted-foreground">Business Informatics BSc</span>
      </span>
    </Link>
  );
}
