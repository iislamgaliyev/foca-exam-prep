"use client";

import { useActionState, useState } from "react";
import { KeyRound, LoaderCircle } from "lucide-react";

import { resetUserPassword } from "@/app/actions/users";
import { Field, FormMessage, describedBy } from "@/components/forms/field";
import { TemporaryPasswordInput } from "@/components/forms/temporary-password-input";
import { Button } from "@/components/ui/button";
import { INITIAL_FORM_STATE } from "@/lib/form-state";

/** "Reset password" button that opens an inline form for one user. */
export function ResetPasswordForm({ userId, userName }: { userId: string; userName: string }) {
  const [state, formAction, pending] = useActionState(resetUserPassword, INITIAL_FORM_STATE);
  // null = closed; otherwise the last success seen when the form was opened.
  // The form closes itself once a newer save succeeds.
  const [openedAfter, setOpenedAfter] = useState<number | null>(null);
  const lastSuccess = state.success?.at ?? 0;
  const open = openedAfter !== null && lastSuccess === openedAfter;
  const error = state.fieldErrors?.password ?? state.error;
  const inputId = `reset-${userId}`;

  if (!open) {
    return (
      <div className="space-y-2">
        <Button type="button" variant="outline" size="sm" onClick={() => setOpenedAfter(lastSuccess)}>
          <KeyRound aria-hidden />
          Reset password
        </Button>
        {state.success ? <FormMessage kind="success">{state.success.message}</FormMessage> : null}
      </div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="w-full space-y-3 rounded-xl bg-muted/60 p-3"
    >
      <input type="hidden" name="userId" value={userId} />
      <Field id={inputId} label={`New temporary password for ${userName}`} error={error}>
        <TemporaryPasswordInput
          id={inputId}
          name="password"
          autoFocus
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(inputId, error)}
        />
      </Field>
      <p className="text-xs text-muted-foreground">They will be signed out everywhere.</p>
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : null}
          Save password
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => setOpenedAfter(null)}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
