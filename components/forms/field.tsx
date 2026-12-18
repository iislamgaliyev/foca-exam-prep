import { CircleAlert, CircleCheck } from "lucide-react";

import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type FieldProps = {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  /** The input. Give it the same `id`, plus `aria-describedby={describedBy(id, error, hint)}`. */
  children: React.ReactNode;
};

/** Ids of the hint and error elements, for the input's `aria-describedby`. */
export function describedBy(id: string, error?: string, hint?: string): string | undefined {
  if (error) return `${id}-error`; // the hint is hidden while there is an error
  return hint ? `${id}-hint` : undefined;
}

/** Label + input + hint/error, laid out consistently. */
export function Field({ id, label, error, hint, className, children }: FieldProps) {
  return (
    <div className={cn("space-y-2", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} className="text-xs font-medium text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Form-level message: an error (role="alert") or a success note (role="status"). */
export function FormMessage({ kind, children }: { kind: "error" | "success"; children: React.ReactNode }) {
  const Icon = kind === "error" ? CircleAlert : CircleCheck;
  return (
    <div
      role={kind === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start gap-2 rounded-lg px-3 py-2.5 text-sm",
        kind === "error" ? "bg-destructive/10 text-destructive" : "bg-success-soft text-foreground",
      )}
    >
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", kind === "success" && "text-success")} />
      <span>{children}</span>
    </div>
  );
}

/** Larger, calmer inputs than the shadcn default, for forms. */
export const formInputClass = "h-10 bg-card px-3";
