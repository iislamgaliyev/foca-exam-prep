import type { Metadata } from "next";
import { BookOpen, Clock, UserCheck, UserX, Users } from "lucide-react";

import { setUserActive } from "@/app/actions/users";
import { EmptyState } from "@/components/app-shell/empty-state";
import { PageHeader } from "@/components/app-shell/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireAdmin } from "@/lib/auth-guard";
import { prisma } from "@/lib/db";
import { formatDateTime, formatDuration, initials } from "@/lib/format";
import { getNow } from "@/lib/now";
import { getUserProgressSummaries } from "@/lib/stats-queries";

import { CreateUserForm } from "./create-user-form";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = { title: "Users" };

export default async function AdminUsersPage() {
  const admin = await requireAdmin();
  // Loaded up front, not streamed behind <Suspense>: the create / deactivate /
  // reset actions call revalidatePath, and on a streamed page their result
  // never commits in production builds (see the M2 and M8 notes in the plan).
  const [users, progress] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ active: "desc" }, { createdAt: "asc" }],
      select: { id: true, email: true, name: true, role: true, active: true, createdAt: true, lastLoginAt: true },
    }),
    getUserProgressSummaries(await getNow()),
  ]);

  return (
    <>
      <PageHeader title="Users" description="Create accounts, deactivate them and reset passwords. There is no public sign-up." />

      <div className="space-y-8">
        <Card className="border-0">
          <CardHeader className="px-6 pt-2">
            <CardTitle className="text-xl font-semibold">Add a user</CardTitle>
            <CardDescription>They sign in with this email and temporary password.</CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-2">
            <CreateUserForm />
          </CardContent>
        </Card>

        <UserList users={users} progress={progress} adminId={admin.id} />
      </div>
    </>
  );
}

type UserRow = {
  id: string;
  email: string;
  name: string;
  role: "ADMIN" | "STUDENT";
  active: boolean;
  createdAt: Date;
  lastLoginAt: Date | null;
};

function UserList({
  users,
  progress,
  adminId,
}: {
  users: UserRow[];
  progress: Awaited<ReturnType<typeof getUserProgressSummaries>>;
  adminId: string;
}) {
  return (
    <section aria-labelledby="all-users" className="space-y-4">
      <h2 id="all-users" className="text-xl font-semibold">
        All users <span className="text-base font-normal text-muted-foreground">({users.length})</span>
      </h2>

      {users.length === 0 ? (
        <EmptyState icon={Users} title="No users yet" description="Users you create appear here." />
      ) : (
        <ul className="space-y-3">
          {users.map((user) => {
            const isSelf = user.id === adminId;
            return (
              <li key={user.id}>
                <Card className={user.active ? "border-0" : "border-0 opacity-75"}>
                  <CardContent className="flex flex-col gap-4 px-5 py-1 md:flex-row md:items-start md:justify-between">
                    <div className="flex min-w-0 items-start gap-3">
                      <span
                        aria-hidden
                        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-primary"
                      >
                        {initials(user.name, user.email)}
                      </span>
                      <div className="min-w-0 space-y-1">
                        <p className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold">{user.name}</span>
                          {isSelf ? <span className="text-xs text-muted-foreground">(you)</span> : null}
                          <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                            {user.role === "ADMIN" ? "Admin" : "Student"}
                          </Badge>
                          {user.active ? (
                            <Badge className="bg-success-soft text-foreground">Active</Badge>
                          ) : (
                            <Badge variant="destructive">Deactivated</Badge>
                          )}
                        </p>
                        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                        <p className="text-xs text-muted-foreground">
                          Last login: {formatDateTime(user.lastLoginAt)} · Created {formatDateTime(user.createdAt)}
                        </p>
                        <UserProgress
                          learnt={progress.byUser.get(user.id)?.learnt ?? 0}
                          total={progress.totalTopics}
                          seconds={progress.byUser.get(user.id)?.totalSeconds ?? 0}
                        />
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-2 md:items-end">
                      {isSelf ? null : (
                        <form action={setUserActive}>
                          <input type="hidden" name="userId" value={user.id} />
                          <input type="hidden" name="active" value={user.active ? "false" : "true"} />
                          <Button type="submit" variant={user.active ? "destructive" : "outline"} size="sm">
                            {user.active ? <UserX aria-hidden /> : <UserCheck aria-hidden />}
                            {user.active ? "Deactivate" : "Reactivate"}
                          </Button>
                        </form>
                      )}
                      <ResetPasswordForm userId={user.id} userName={user.name} />
                    </div>
                  </CardContent>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

/** "8/22 learnt · 5 h 10 min studied" with a small bar. */
function UserProgress({ learnt, total, seconds }: { learnt: number; total: number; seconds: number }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs" data-testid="user-progress">
      <span className="flex items-center gap-1.5">
        <BookOpen aria-hidden className="size-3.5 text-primary" />
        <span className="font-medium tabular-nums">
          {learnt}/{total}
        </span>{" "}
        learnt
        <span
          role="progressbar"
          aria-label="Topics learnt"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={learnt}
          className="ml-1 inline-flex h-1.5 w-20 overflow-hidden rounded-full bg-muted"
        >
          <span className="h-full bg-success" style={{ width: `${total > 0 ? (learnt / total) * 100 : 0}%` }} />
        </span>
      </span>
      <span className="flex items-center gap-1.5">
        <Clock aria-hidden className="size-3.5 text-primary" />
        <span className="tabular-nums">{seconds > 0 ? formatDuration(seconds) : "No time"}</span> studied
      </span>
    </div>
  );
}
