/**
 * Dev-only "now" override (pure part). It lets the review schedule be tested
 * without waiting for days: the app's clock is shifted by an offset kept in
 * a cookie, so time still flows (timers keep working) but "now" is, say,
 * 3 days later.
 *
 * It is enabled in development (`next dev`) and, for testing a production
 * build locally, with DEV_NOW_ENABLED=true. Never set that on Railway.
 */

export const DEV_NOW_COOKIE = "foca-dev-now-offset";
/** The override can move the clock at most this many days either way. */
export const MAX_DEV_OFFSET_DAYS = 60;

const MS_PER_DAY = 86_400_000;
const MAX_OFFSET_MS = MAX_DEV_OFFSET_DAYS * MS_PER_DAY;

type Env = Partial<Record<"NODE_ENV" | "DEV_NOW_ENABLED", string | undefined>>;

/** Whether the override may be used in this environment. */
export function devClockEnabled(env: Env): boolean {
  return env.NODE_ENV === "development" || env.DEV_NOW_ENABLED === "true";
}

/** The cookie's offset in milliseconds, or 0 if it is missing or invalid. */
export function parseOffset(value: string | undefined | null): number {
  if (!value || !/^-?\d{1,13}$/.test(value)) return 0;
  const offset = Number(value);
  return Math.abs(offset) <= MAX_OFFSET_MS ? offset : 0;
}

/** Whole days → an offset in ms (rejects anything outside ±MAX_DEV_OFFSET_DAYS). */
export function daysToOffset(days: number): number {
  if (!Number.isFinite(days) || Math.abs(days) > MAX_DEV_OFFSET_DAYS) {
    throw new RangeError(`Offset must be within ±${MAX_DEV_OFFSET_DAYS} days`);
  }
  return Math.round(days * MS_PER_DAY);
}

export function applyOffset(realNow: Date, offsetMs: number): Date {
  return new Date(realNow.getTime() + offsetMs);
}

/** "+3 d", "−1 d 12 h", "now": the offset for display. */
export function formatOffset(offsetMs: number): string {
  if (offsetMs === 0) return "now";
  const sign = offsetMs > 0 ? "+" : "−";
  const totalHours = Math.round(Math.abs(offsetMs) / 3_600_000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  const parts = [days ? `${days} d` : "", hours ? `${hours} h` : ""].filter(Boolean);
  return parts.length ? `${sign}${parts.join(" ")}` : "now";
}
