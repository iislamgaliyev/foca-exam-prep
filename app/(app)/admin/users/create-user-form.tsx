"use client";

import { useActionState, useState } from "react";
import { LoaderCircle, UserPlus } from "lucide-react";

import { createUser } from "@/app/actions/users";
import { Field, FormMessage, describedBy, formInputClass } from "@/components/forms/field";
import { TemporaryPasswordInput } from "@/components/forms/temporary-password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { INITIAL_FORM_STATE, type FormState } from "@/lib/form-state";
import { cn } from "@/lib/utils";

const PASSWORD_HINT = "At least 8 characters. They can change it on their Account page.";

export function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUser, INITIAL_FORM_STATE);

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.success ? <FormMessage kind="success">{state.success.message}</FormMessage> : null}
      {state.error ? <FormMessage kind="error">{state.error}</FormMessage> : null}

      {/* Re-mounted after each successful create so the fields clear. */}
      <CreateUserFields key={state.success?.at ?? "initial"} state={state} />

      <Button type="submit" size="lg" className="h-10 px-4" disabled={pending}>
        {pending ? <LoaderCircle aria-hidden className="animate-spin" /> : <UserPlus aria-hidden />}
        Create user
      </Button>
    </form>
  );
}

/**
 * Controlled fields: React resets uncontrolled inputs after every form action,
 * which would wipe what the admin typed whenever validation fails.
 */
function CreateUserFields({ state }: { state: FormState }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("STUDENT");
  const errors = state.fieldErrors ?? {};

  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <Field id="new-name" label="Name" error={errors.name}>
        <Input
          id="new-name"
          name="name"
          autoComplete="off"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy("new-name", errors.name)}
          className={formInputClass}
        />
      </Field>
      <Field id="new-email" label="Email" error={errors.email}>
        <Input
          id="new-email"
          name="email"
          type="email"
          autoComplete="off"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("new-email", errors.email)}
          className={formInputClass}
        />
      </Field>
      <Field id="new-password" label="Temporary password" error={errors.password} hint={PASSWORD_HINT}>
        <TemporaryPasswordInput
          id="new-password"
          name="password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={describedBy("new-password", errors.password, PASSWORD_HINT)}
        />
      </Field>
      <Field id="new-role" label="Role" error={errors.role}>
        <select
          id="new-role"
          name="role"
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className={cn(
            formInputClass,
            "w-full rounded-lg border border-input text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
          )}
        >
          <option value="STUDENT">Student</option>
          <option value="ADMIN">Admin</option>
        </select>
      </Field>
    </div>
  );
}
