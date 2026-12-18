"use server";

import { currentSessionToken, requireUser } from "@/lib/auth-guard";
import { changePasswordSchema, fieldErrors, formValues } from "@/lib/auth-schemas";
import { prisma } from "@/lib/db";
import type { FormState } from "@/lib/form-state";
import { hashPassword, verifyPassword } from "@/lib/password";
import { deleteUserSessions } from "@/lib/session-store";

export async function changePassword(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = changePasswordSchema.safeParse(formValues(formData));
  if (!parsed.success) return { fieldErrors: fieldErrors(parsed.error) };

  const record = await prisma.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (!record || !(await verifyPassword(parsed.data.currentPassword, record.passwordHash))) {
    return { fieldErrors: { currentPassword: "Your current password is incorrect." } };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(parsed.data.newPassword) },
  });
  // Sign out other devices; keep this one.
  await deleteUserSessions(user.id, await currentSessionToken());
  return { success: { message: "Your password has been changed.", at: Date.now() } };
}
