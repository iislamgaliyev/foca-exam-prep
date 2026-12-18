import { AlertTriangle, GraduationCap, Info, Lightbulb, type LucideIcon } from "lucide-react";

import { CALLOUT_LABELS, type CalloutKind } from "@/lib/markdown/remark-callouts";
import { cn } from "@/lib/utils";

const STYLES: Record<CalloutKind, { icon: LucideIcon; box: string; label: string }> = {
  example: { icon: Lightbulb, box: "border-primary/40 bg-accent/60", label: "text-primary" },
  "exam-tip": { icon: GraduationCap, box: "border-success/50 bg-success-soft/70", label: "text-[#4f6b45]" },
  "watch-out": { icon: AlertTriangle, box: "border-due/60 bg-due-soft/70", label: "text-due-foreground" },
  note: { icon: Info, box: "border-border bg-muted/70", label: "text-muted-foreground" },
};

export function isCalloutKind(value: unknown): value is CalloutKind {
  return typeof value === "string" && value in STYLES;
}

/** A boxed Example / Exam tip / Watch out / Note inside a lesson. */
export function Callout({ kind, children }: { kind: CalloutKind; children: React.ReactNode }) {
  const style = STYLES[kind];
  const Icon = style.icon;
  return (
    <aside
      data-callout={kind}
      className={cn("my-6 rounded-xl border-l-4 px-5 py-4 text-[0.95rem] leading-relaxed", style.box)}
    >
      <p className={cn("mt-0 mb-1.5 flex items-center gap-2 text-xs font-semibold tracking-wide uppercase", style.label)}>
        <Icon aria-hidden className="size-4" />
        {CALLOUT_LABELS[kind]}
      </p>
      <div className="[&>:first-child]:mt-0 [&>:last-child]:mb-0 [&>p[data-callout-title]]:mb-2 [&>p[data-callout-title]]:font-semibold [&>p[data-callout-title]]:text-foreground">
        {children}
      </div>
    </aside>
  );
}
