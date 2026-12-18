"use server";

import { AuthError } from "next-auth";

import { LockedOutError, signIn, signOut } from "@/auth";
import { fieldErrors, formValues, loginSchema } from "@/lib/auth-schemas";
import { INVALID_LOGIN_MESSAGE, type FormState } from "@/lib/form-state";
import { safeCallbackUrl } from "@/lib/login";
import { minutesUntil } from "@/lib/rate-limit";

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  const values = formValues(formData);

  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirectTo: safeCallbackUrl(values.callbackUrl),
    });
  } catch (error) {
    if (error instanceof LockedOutError) {
      const minutes = minutesUntil(error.retryAt, new Date());
      return {
        error: `Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`,
      };
    }
    if (error instanceof AuthError) return { error: INVALID_LOGIN_MESSAGE };
    throw error; // includes Next.js's redirect after a successful sign-in
  }
  return {};
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
