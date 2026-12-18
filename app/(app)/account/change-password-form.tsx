"use client";

import { useActionState } from "react";
import { LoaderCircle } from "lucide-react";

import { changePassword } from "@/app/actions/account";
import { Field, FormMessage, describedBy } from "@/components/forms/field";
import { PasswordInput } from "@/components/forms/password-input";
import { Button } from "@/components/ui/button";
import { INITIAL_FORM_STATE } from "@/lib/form-state";

const FIELDS = [
  { name: "currentPassword", label: "Current password", autoComplete: "current-password" },
  { name: "newPassword", label: "New password", autoComplete: "new-password", hint: "At least 8 characters." },
  { name: "confirmPassword", label: "Repeat new password", autoComplete: "new-password" },
] as const;

export function ChangePasswordForm() {
  const [state, formAction, pending] = useActionState(changePassword, INITIAL_FORM_STATE);
  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="max-w-md space-y-5">
      {state.success ? <FormMessage kind="success">{state.success.message}</FormMessage> : null}
      {state.error ? <FormMessage kind="error">{state.error}</FormMessage> : null}

      {FIELDS.map((field) => {
        const hint = "hint" in field ? field.hint : undefined;
        return (
          <Field key={field.name} id={field.name} label={field.label} error={errors[field.name]} hint={hint}>
            <PasswordInput
              id={field.name}
              name={field.name}
              autoComplete={field.autoComplete}
              required
              aria-invalid={Boolean(errors[field.name])}
              aria-describedby={describedBy(field.name, errors[field.name], hint)}
            />
          </Field>
        );
      })}

      <Button type="submit" size="lg" className="h-10 px-4" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
        Change password
      </Button>
    </form>
  );
}
