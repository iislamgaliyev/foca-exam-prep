import { connection } from "next/server";
import type { SessionUser } from "@/lib/access";
import { getDevOffset, getNow, isDevClockEnabled } from "@/lib/now";
import { DevClockControl } from "./dev-clock-control";
import { ExamCountdown } from "./exam-countdown";
import { MobileNav } from "./mobile-nav";

/** Top bar with the exam countdown. Rendered per request so the day count is always current. */
export async function Header({ user }: { user: SessionUser }) {
  await connection();
  const now = await getNow();
  const devClock = isDevClockEnabled();
  const offsetMs = devClock ? await getDevOffset() : 0;

  return (
    <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur supports-backdrop-filter:bg-background/70">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-2">
          <MobileNav user={user} />
          <span className="truncate font-heading text-lg font-semibold lg:hidden">FOCA Exam Prep</span>
        </div>
        <div className="flex items-center gap-2">
          {devClock ? <DevClockControl offsetMs={offsetMs} now={now.toISOString()} /> : null}
          <ExamCountdown now={now} />
        </div>
      </div>
    </header>
  );
}
