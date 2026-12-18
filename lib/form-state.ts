import type { FieldErrors } from "./auth-schemas";

/** Result of a form server action, used with React's `useActionState`. */
export type FormState = {
  /** Set after a successful submit; changes each time so forms can reset. */
  success?: { message: string; at: number };
  error?: string;
  fieldErrors?: FieldErrors;
};

export const INITIAL_FORM_STATE: FormState = {};

export const INVALID_LOGIN_MESSAGE = "Invalid email or password.";
