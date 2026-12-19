/**
 * Create an account from the terminal (the way to make the first admin):
 *
 *   npm run user:create -- --email a@b.c --name "Name" [--admin] [--password …]
 *
 * In production (see agent-docs/deployment.md, step 6):
 *   railway run -s Postgres -- sh -c 'DATABASE_URL="$DATABASE_PUBLIC_URL" npm run user:create -- --email … --name … --admin'
 */
import "dotenv/config";

import { PrismaClient } from "@prisma/client";

import { CREATE_USER_USAGE, parseCreateUserArgs } from "../lib/create-user-cli";
import { hashPassword } from "../lib/password";
import { generateTemporaryPassword } from "../lib/temp-password";

async function main(): Promise<number> {
  const args = parseCreateUserArgs(process.argv.slice(2), process.env);
  if (args.kind === "help") {
    console.log(CREATE_USER_USAGE);
    return 0;
  }
  if (args.kind === "error") {
    console.error(`${args.message}\n\n${CREATE_USER_USAGE}`);
    return 1;
  }

  const prisma = new PrismaClient();
  try {
    const existing = await prisma.user.findUnique({ where: { email: args.email }, select: { id: true } });
    if (existing) {
      console.error(`A user with the email ${args.email} already exists. Reset their password on /admin/users.`);
      return 1;
    }

    const password = args.password ?? generateTemporaryPassword();
    const user = await prisma.user.create({
      data: { email: args.email, name: args.name, role: args.role, passwordHash: await hashPassword(password) },
      select: { id: true, email: true, role: true },
    });

    console.log(`Created ${user.role === "ADMIN" ? "admin" : "student"} ${user.email} (id ${user.id}).`);
    if (!args.password) console.log(`Temporary password: ${password}`);
    return 0;
  } finally {
    await prisma.$disconnect();
  }
}

main().then(
  (code) => process.exit(code),
  (error: unknown) => {
    console.error(error);
    process.exit(1);
  },
);
