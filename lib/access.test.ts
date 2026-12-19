import { describe, expect, it } from "vitest";

import { canChangeOwnAccess, checkAccess, isAdmin, isStudent, type SessionUser } from "./access";

const student: SessionUser = { id: "s", email: "s@x.io", name: "Sam", role: "STUDENT" };
const admin: SessionUser = { id: "a", email: "a@x.io", name: "Ada", role: "ADMIN" };

describe("checkAccess", () => {
  it("rejects signed-out visitors everywhere", () => {
    expect(checkAccess(null, "user")).toBe("unauthenticated");
    expect(checkAccess(undefined, "admin")).toBe("unauthenticated");
  });

  it("lets any signed-in user into user pages", () => {
    expect(checkAccess(student, "user")).toBe("allow");
    expect(checkAccess(admin, "user")).toBe("allow");
  });

  it("lets only admins into admin pages", () => {
    expect(checkAccess(admin, "admin")).toBe("allow");
    expect(checkAccess(student, "admin")).toBe("forbidden");
  });

  it("lets only students into student pages (the guide)", () => {
    expect(checkAccess(student, "student")).toBe("allow");
    expect(checkAccess(admin, "student")).toBe("forbidden");
    expect(checkAccess(null, "student")).toBe("unauthenticated");
  });
});

describe("isStudent", () => {
  it("identifies students", () => {
    expect(isStudent(student)).toBe(true);
    expect(isStudent(admin)).toBe(false);
    expect(isStudent(null)).toBe(false);
  });
});

describe("isAdmin / canChangeOwnAccess", () => {
  it("identifies admins", () => {
    expect(isAdmin(admin)).toBe(true);
    expect(isAdmin(student)).toBe(false);
    expect(isAdmin(null)).toBe(false);
  });

  it("stops admins deactivating themselves", () => {
    expect(canChangeOwnAccess(admin, admin.id)).toBe(false);
    expect(canChangeOwnAccess(admin, student.id)).toBe(true);
  });
});
