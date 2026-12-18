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

/** Study time for display: "—" for none, "< 1 min", "45 min", "1 h 05 min". */
export function formatDuration(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds <= 0) return "—";
  if (totalSeconds < 60) return "< 1 min";
  const minutes = Math.floor(totalSeconds / 60);
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  return `${hours} h ${String(minutes % 60).padStart(2, "0")} min`;
}

/** "21 Dec" in the exam's time zone (the study window never spans a full year). */
export function formatShortDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: EXAM_TIME_ZONE, day: "numeric", month: "short" }).format(date);
}

/** A running clock: "0:00", "12:34", "1:02:03". */
export function formatClock(totalSeconds: number): string {
  const s = Number.isFinite(totalSeconds) ? Math.max(0, Math.floor(totalSeconds)) : 0;
  const hours = Math.floor(s / 3600);
  const minutes = Math.floor((s % 3600) / 60);
  const seconds = String(s % 60).padStart(2, "0");
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}` : `${minutes}:${seconds}`;
}

/** "15:20" in the exam's time zone. */
export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: EXAM_TIME_ZONE, hour: "2-digit", minute: "2-digit" }).format(date);
}
