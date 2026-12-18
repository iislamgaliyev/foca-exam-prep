/**
 * The app's "now" on the server. Server actions and pages that apply the
 * study rules (timer, Learnt check, quizzes, reviews, countdown) call
 * `getNow()` instead of `new Date()`, so the dev-only override in
 * `lib/dev-clock.ts` shifts all of them together. Login rate limiting and
 * session expiry keep the real time.
 */
import { cookies } from "next/headers";

import { DEV_NOW_COOKIE, applyOffset, devClockEnabled, parseOffset } from "./dev-clock";

export function isDevClockEnabled(): boolean {
  return devClockEnabled(process.env);
}

/** The current dev offset in ms (0 when the override is disabled or unset). */
export async function getDevOffset(): Promise<number> {
  if (!isDevClockEnabled()) return 0;
  return parseOffset((await cookies()).get(DEV_NOW_COOKIE)?.value);
}

export async function getNow(): Promise<Date> {
  return applyOffset(new Date(), await getDevOffset());
}
