import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { GraduationCap } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";
import { currentUser } from "@/lib/auth-guard";
import { INVALID_LOGIN_MESSAGE } from "@/lib/form-state";
import { safeCallbackUrl } from "@/lib/login";

import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

type LoginPageProps = {
  searchParams: Promise<{ callbackUrl?: string | string[]; error?: string | string[] }>;
};

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams;
  const rawCallback = Array.isArray(params.callbackUrl) ? params.callbackUrl[0] : params.callbackUrl;
  const callbackUrl = safeCallbackUrl(rawCallback);

  if (await currentUser()) redirect(callbackUrl);

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-soft">
            <GraduationCap aria-hidden className="size-6" />
          </span>
          <div className="space-y-1">
            <h1 className="text-3xl font-semibold">FOCA Exam Prep</h1>
            <p className="text-sm text-muted-foreground">Sign in to continue studying.</p>
          </div>
        </div>

        <Card className="border-0">
          <CardContent className="px-6 py-6 sm:px-7">
            <LoginForm
              callbackUrl={callbackUrl === "/" ? undefined : callbackUrl}
              initialError={params.error ? INVALID_LOGIN_MESSAGE : undefined}
            />
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          No account? Ask your administrator to create one for you.
        </p>
      </div>
    </main>
  );
}
