"use server";

import { cookies } from "next/headers";
import { z } from "zod";

import { requireUser } from "@/lib/auth-guard";
import { DEV_NOW_COOKIE, MAX_DEV_OFFSET_DAYS, daysToOffset } from "@/lib/dev-clock";
import { isDevClockEnabled } from "@/lib/now";

export type DevClockResult = { ok: true; offsetMs: number } | { ok: false; error: string };

const schema = z.object({
  days: z.number().int().min(-MAX_DEV_OFFSET_DAYS).max(MAX_DEV_OFFSET_DAYS),
});

/**
 * Dev only: shifts the app's "now" by a whole number of days (0 resets it).
 * Refused unless the override is enabled (development, or DEV_NOW_ENABLED=true).
 */
export async function setDevClock(input: { days: number }): Promise<DevClockResult> {
  await requireUser();
  if (!isDevClockEnabled()) return { ok: false, error: "The dev clock is disabled." };
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, error: `Choose a whole number of days within ±${MAX_DEV_OFFSET_DAYS}.` };

  const offsetMs = daysToOffset(parsed.data.days);
  const jar = await cookies();
  if (offsetMs === 0) jar.delete(DEV_NOW_COOKIE);
  else jar.set(DEV_NOW_COOKIE, String(offsetMs), { httpOnly: true, sameSite: "lax", path: "/", maxAge: 30 * 86_400 });
  return { ok: true, offsetMs };
}
