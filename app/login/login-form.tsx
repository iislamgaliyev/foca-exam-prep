"use client";

import { useActionState, useState } from "react";
import { LoaderCircle } from "lucide-react";

import { login } from "@/app/actions/auth";
import { Field, FormMessage, describedBy, formInputClass } from "@/components/forms/field";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INITIAL_FORM_STATE } from "@/lib/form-state";

type LoginFormProps = {
  callbackUrl?: string;
  /** Error carried in the URL (e.g. after Auth.js redirects back here). */
  initialError?: string;
};

export function LoginForm({ callbackUrl, initialError }: LoginFormProps) {
  const [state, formAction, pending] = useActionState(login, INITIAL_FORM_STATE);
  // Controlled, so the email survives React resetting the form after a submit.
  const [email, setEmail] = useState("");
  const errors = state.fieldErrors ?? {};
  const formError = state.error ?? (state === INITIAL_FORM_STATE ? initialError : undefined);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {callbackUrl ? <input type="hidden" name="callbackUrl" value={callbackUrl} /> : null}

      {formError ? <FormMessage kind="error">{formError}</FormMessage> : null}

      <Field id="email" label="Email" error={errors.email}>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          inputMode="email"
          autoFocus
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("email", errors.email)}
          className={formInputClass}
        />
      </Field>

      <Field id="password" label="Password" error={errors.password}>
        <PasswordInput
          id="password"
          name="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(errors.password)}
          aria-describedby={describedBy("password", errors.password)}
        />
      </Field>

      <Button type="submit" size="lg" className="h-10 w-full text-sm" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
