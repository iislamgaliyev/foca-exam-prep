/**
 * Argument parsing for `npm run user:create` (pure, tested). The script
 * itself is `scripts/create-user.ts`.
 */
import { parseArgs } from "node:util";

import { createUserSchema, type RoleName } from "./auth-schemas";

export const CREATE_USER_USAGE = `Usage: npm run user:create -- --email <email> --name "<name>" [--admin] [--password <password>]

Creates an account. Without --password, the password is read from the
USER_PASSWORD environment variable, or a random temporary one is generated
and printed (they can change it on the Account page).`;

export type CreateUserArgs =
  | { kind: "help" }
  | { kind: "error"; message: string }
  | {
      kind: "create";
      email: string;
      name: string;
      role: RoleName;
      /** null → generate one */
      password: string | null;
    };

export function parseCreateUserArgs(argv: string[], env: Record<string, string | undefined> = {}): CreateUserArgs {
  let values;
  try {
    ({ values } = parseArgs({
      args: argv,
      options: {
        email: { type: "string" },
        name: { type: "string" },
        password: { type: "string" },
        admin: { type: "boolean", default: false },
        help: { type: "boolean", short: "h", default: false },
      },
      strict: true,
      allowPositionals: false,
    }));
  } catch (error) {
    return { kind: "error", message: error instanceof Error ? error.message : String(error) };
  }

  if (values.help) return { kind: "help" };
  if (!values.email) return { kind: "error", message: "--email is required." };
  if (!values.name) return { kind: "error", message: "--name is required." };

  const password = values.password ?? env.USER_PASSWORD ?? null;
  const parsed = createUserSchema.safeParse({
    email: values.email,
    name: values.name,
    role: values.admin ? "ADMIN" : "STUDENT",
    // Validate a placeholder when the password will be generated.
    password: password ?? "generated-later",
  });
  if (!parsed.success) {
    const message = parsed.error.issues.map((issue) => `${String(issue.path[0])}: ${issue.message}`).join("\n");
    return { kind: "error", message };
  }

  return { kind: "create", email: parsed.data.email, name: parsed.data.name, role: parsed.data.role, password };
}
