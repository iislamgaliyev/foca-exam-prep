/**
 * GET /api/health: Railway's health check (see `railway.json`). Public (listed
 * in `isPublicPath`), never cached, and returns 503 when the database can't be
 * reached so a broken deploy never receives traffic.
 */
import { NextResponse } from "next/server";

import { prisma } from "@/lib/db";
import { checkHealth } from "@/lib/health";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const result = await checkHealth(() => prisma.$queryRaw`SELECT 1`);
  return NextResponse.json(result.body, {
    status: result.status,
    headers: { "Cache-Control": "no-store" },
  });
}
