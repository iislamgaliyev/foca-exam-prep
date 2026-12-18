import type { Metadata } from "next";

import { PageHeader } from "@/components/app-shell/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth-guard";

import { ChangePasswordForm } from "./change-password-form";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const user = await requireUser();

  return (
    <>
      <PageHeader title="Account" description="Your sign-in details." />

      <div className="space-y-8">
        <Card className="border-0">
          <CardContent className="grid gap-4 px-6 py-2 sm:grid-cols-3">
            <div>
              <p className="text-xs text-muted-foreground">Name</p>
              <p className="font-medium">{user.name}</p>
            </div>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Email</p>
              <p className="truncate font-medium">{user.email}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Role</p>
              <p className="font-medium">{user.role === "ADMIN" ? "Admin" : "Student"}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0">
          <CardHeader className="px-6 pt-2">
            <CardTitle className="text-xl font-semibold">Change password</CardTitle>
            <CardDescription>Your other devices will be signed out.</CardDescription>
          </CardHeader>
          <CardContent className="px-6 pb-2">
            <ChangePasswordForm />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
