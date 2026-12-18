import { describe, expect, it } from "vitest";

import {
  changePasswordSchema,
  createUserSchema,
  emailSchema,
  fieldErrors,
  formValues,
  loginSchema,
  newPasswordSchema,
  resetPasswordSchema,
  setUserActiveSchema,
} from "./auth-schemas";

describe("emailSchema", () => {
  it("trims and lower-cases", () => {
    expect(emailSchema.parse("  Ada.Lovelace@Example.COM ")).toBe("ada.lovelace@example.com");
  });

  it("rejects empty and malformed addresses", () => {
    expect(emailSchema.safeParse("").error?.issues[0].message).toBe("Enter your email address.");
    expect(emailSchema.safeParse("not-an-email").error?.issues[0].message).toBe("Enter a valid email address.");
    expect(emailSchema.safeParse(undefined).success).toBe(false);
  });
});

describe("newPasswordSchema", () => {
  it("needs at least 8 characters", () => {
    expect(newPasswordSchema.safeParse("1234567").success).toBe(false);
    expect(newPasswordSchema.safeParse("12345678").success).toBe(true);
  });

  it("rejects passwords longer than bcrypt's 72-byte limit", () => {
    expect(newPasswordSchema.safeParse("a".repeat(72)).success).toBe(true);
    expect(newPasswordSchema.safeParse("a".repeat(73)).success).toBe(false);
    // 4 bytes each in UTF-8: 18 × 4 = 72 is fine, 19 × 4 = 76 is not.
    expect(newPasswordSchema.safeParse("🔑".repeat(18)).success).toBe(true);
    expect(newPasswordSchema.safeParse("🔑".repeat(19)).success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts any non-empty password (policy applies to new passwords only)", () => {
    expect(loginSchema.parse({ email: "A@B.co", password: "x" })).toEqual({ email: "a@b.co", password: "x" });
  });

  it("reports both missing fields", () => {
    const result = loginSchema.safeParse({ email: "", password: "" });
    expect(result.success).toBe(false);
    expect(fieldErrors(result.error!)).toEqual({ email: "Enter your email address.", password: "Enter your password." });
  });
});

describe("createUserSchema", () => {
  it("defaults the role to STUDENT and trims the name", () => {
    expect(createUserSchema.parse({ email: "s@x.io", name: "  Sam  ", password: "long-enough" })).toEqual({
      email: "s@x.io",
      name: "Sam",
      password: "long-enough",
      role: "STUDENT",
    });
  });

  it("only allows known roles", () => {
    const base = { email: "s@x.io", name: "Sam", password: "long-enough" };
    expect(createUserSchema.parse({ ...base, role: "ADMIN" }).role).toBe("ADMIN");
    expect(createUserSchema.safeParse({ ...base, role: "SUPERUSER" }).success).toBe(false);
  });

  it("requires a name", () => {
    const result = createUserSchema.safeParse({ email: "s@x.io", name: "   ", password: "long-enough" });
    expect(fieldErrors(result.error!)).toEqual({ name: "Enter a name." });
  });
});

describe("setUserActiveSchema / resetPasswordSchema", () => {
  it("turns the active flag into a boolean", () => {
    expect(setUserActiveSchema.parse({ userId: "u1", active: "true" })).toEqual({ userId: "u1", active: true });
    expect(setUserActiveSchema.parse({ userId: "u1", active: "false" })).toEqual({ userId: "u1", active: false });
    expect(setUserActiveSchema.safeParse({ userId: "u1", active: "yes" }).success).toBe(false);
  });

  it("validates the reset password", () => {
    expect(resetPasswordSchema.safeParse({ userId: "u1", password: "short" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ userId: "", password: "long-enough" }).success).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  const valid = { currentPassword: "old-password", newPassword: "new-password", confirmPassword: "new-password" };

  it("accepts a valid change", () => {
    expect(changePasswordSchema.safeParse(valid).success).toBe(true);
  });

  it("requires the confirmation to match", () => {
    const result = changePasswordSchema.safeParse({ ...valid, confirmPassword: "different" });
    expect(fieldErrors(result.error!)).toEqual({ confirmPassword: "The passwords don't match." });
  });

  it("requires a new password different from the current one", () => {
    const result = changePasswordSchema.safeParse({ currentPassword: "same-password", newPassword: "same-password", confirmPassword: "same-password" });
    expect(fieldErrors(result.error!)).toEqual({ newPassword: "Choose a password different from the current one." });
  });

  it("requires the current password", () => {
    const result = changePasswordSchema.safeParse({ ...valid, currentPassword: "" });
    expect(fieldErrors(result.error!).currentPassword).toBe("Enter your current password.");
  });
});

describe("formValues", () => {
  it("keeps string entries and drops files", () => {
    const data = new FormData();
    data.set("email", "a@b.co");
    data.set("upload", new Blob(["x"]), "x.txt");
    expect(formValues(data)).toEqual({ email: "a@b.co" });
  });
});
