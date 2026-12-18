/** Small display helpers (pure). */
import { EXAM_TIME_ZONE } from "./exam";

/** "Ada Lovelace" → "AL"; falls back to the email's first letter. */
export function initials(name: string, email: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return (email.trim()[0] ?? "?").toUpperCase();
  const first = parts[0][0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1][0] ?? "") : "";
  return (first + last).toUpperCase();
}

/** "18 Dec 2026, 15:20" in the exam's time zone, or a fallback for null. */
export function formatDateTime(date: Date | null | undefined, fallback = "Never"): string {
  if (!date) return fallback;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: EXAM_TIME_ZONE,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
