"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath } from "next/cache";

import { canChangeOwnAccess } from "@/lib/access";
import { requireAdmin } from "@/lib/auth-guard";
import {
  createUserSchema,
  fieldErrors,
  formValues,
  resetPasswordSchema,
  setUserActiveSchema,
} from "@/lib/auth-schemas";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { hashPassword } from "@/lib/password";
import { deleteUserSessions } from "@/lib/session-store";

const USERS_PATH = "/admin/users";

export async function createUser(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = createUserSchema.safeParse(formValues(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { email, name, password, role } = parsed.data;

  const duplicate = { fieldErrors: { email: "A user with this email already exists." } };
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) return duplicate;

  try {
    await prisma.user.create({
      data: { email, name, role, passwordHash: await hashPassword(password) },
    });
  } catch (error) {
    // Created by someone else between the check and the insert.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return duplicate;
    throw error;
  }

  revalidatePath(USERS_PATH);
  return { success: { message: `Created ${name} (${email}). Share the temporary password with them.`, at: Date.now() } };
}

export async function setUserActive(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const parsed = setUserActiveSchema.safeParse(formValues(formData));
  if (!parsed.success) throw new Error("Invalid request");
  const { userId, active } = parsed.data;
  if (!canChangeOwnAccess(admin, userId)) throw new Error("You can't deactivate your own account.");

  await prisma.user.update({ where: { id: userId }, data: { active } });
  if (!active) await deleteUserSessions(userId);
  revalidatePath(USERS_PATH);
}

export async function resetUserPassword(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = resetPasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };
  const { userId, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { name: true } });
  if (!user) return { error: "That user no longer exists." };

  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await hashPassword(password) } });
  // Sign the user out everywhere so only the new password works from now on.
  await deleteUserSessions(userId);
  revalidatePath(USERS_PATH);
  return { success: { message: `Password reset for ${user.name}.`, at: Date.now() } };
}
