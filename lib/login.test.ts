import { beforeAll, describe, expect, it } from "vitest";

import { attemptLogin, safeCallbackUrl, type LoginStore, type LoginUser } from "./login";
import { hashPassword } from "./password";

const NOW = new Date("2026-12-18T12:00:00Z");

type Attempt = { email: string; ip: string; success: boolean; createdAt: Date };

/** In-memory LoginStore that behaves like the Prisma one. */
function memoryStore(users: LoginUser[]) {
  const attempts: Attempt[] = [];
  const logins: { userId: string; at: Date }[] = [];
  const store: LoginStore = {
    async findUserByEmail(email) {
      return users.find((u) => u.email === email) ?? null;
    },
    async recentAttempts(email, ip, since) {
      const recent = attempts.filter((a) => a.createdAt > since);
      return {
        byEmail: recent.filter((a) => a.email === email),
        byIp: recent.filter((a) => a.ip === ip),
      };
    },
    async recordAttempt(attempt) {
      attempts.push(attempt);
    },
    async markLoggedIn(userId, at) {
      logins.push({ userId, at });
    },
  };
  return { store, attempts, logins };
}

let student: LoginUser;
let inactive: LoginUser;

beforeAll(async () => {
  student = {
    id: "u1",
    email: "ada@example.com",
    name: "Ada",
    role: "STUDENT",
    active: true,
    passwordHash: await hashPassword("right-password", 4),
  };
  inactive = { ...student, id: "u2", email: "gone@example.com", active: false };
});

const input = (email: string, password: string, ip = "203.0.113.1") => ({ email, password, ip });
const later = (seconds: number) => new Date(NOW.getTime() + seconds * 1000);

describe("attemptLogin", () => {
  it("accepts the right password, records success and sets lastLoginAt", async () => {
    const { store, attempts, logins } = memoryStore([student]);
    const result = await attemptLogin(input(student.email, "right-password"), store, NOW);
    expect(result).toEqual({ ok: true, user: { id: "u1", email: student.email, name: "Ada", role: "STUDENT" } });
    expect(attempts).toEqual([{ email: student.email, ip: "203.0.113.1", success: true, createdAt: NOW }]);
    expect(logins).toEqual([{ userId: "u1", at: NOW }]);
  });

  it("never returns the password hash", async () => {
    const { store } = memoryStore([student]);
    const result = await attemptLogin(input(student.email, "right-password"), store, NOW);
    expect(JSON.stringify(result)).not.toContain("$2");
  });

  it("gives the same 'invalid' result for a wrong password, unknown email and deactivated user", async () => {
    const { store, attempts, logins } = memoryStore([student, inactive]);
    const results = [
      await attemptLogin(input(student.email, "wrong"), store, NOW),
      await attemptLogin(input("nobody@example.com", "right-password"), store, NOW),
      await attemptLogin(input(inactive.email, "right-password"), store, NOW),
    ];
    for (const result of results) expect(result).toEqual({ ok: false, reason: "invalid" });
    expect(attempts.map((a) => a.success)).toEqual([false, false, false]);
    expect(logins).toEqual([]);
  });

  it("locks the email after 5 failures, even for the right password, without recording more attempts", async () => {
    const { store, attempts } = memoryStore([student]);
    for (let i = 0; i < 5; i++) {
      expect((await attemptLogin(input(student.email, `bad-${i}`), store, later(i))).ok).toBe(false);
    }
    const locked = await attemptLogin(input(student.email, "right-password"), store, later(10));
    expect(locked).toEqual({ ok: false, reason: "locked", retryAt: new Date(NOW.getTime() + 15 * 60_000) });
    expect(attempts).toHaveLength(5);
  });

  it("locks by email across different IPs", async () => {
    const { store } = memoryStore([student]);
    for (let i = 0; i < 5; i++) await attemptLogin(input(student.email, "bad", `10.0.0.${i}`), store, later(i));
    const result = await attemptLogin(input(student.email, "right-password", "10.0.0.99"), store, later(10));
    expect(result).toMatchObject({ ok: false, reason: "locked" });
  });

  it("locks by IP across different emails", async () => {
    const { store } = memoryStore([student]);
    for (let i = 0; i < 5; i++) await attemptLogin(input(`guess${i}@example.com`, "bad"), store, later(i));
    const result = await attemptLogin(input(student.email, "right-password"), store, later(10));
    expect(result).toMatchObject({ ok: false, reason: "locked" });
  });

  it("lets the user in again once the lockout is over", async () => {
    const { store } = memoryStore([student]);
    for (let i = 0; i < 5; i++) await attemptLogin(input(student.email, "bad"), store, NOW);
    expect(await attemptLogin(input(student.email, "right-password"), store, later(15 * 60 - 1))).toMatchObject({ reason: "locked" });
    expect(await attemptLogin(input(student.email, "right-password"), store, later(15 * 60))).toMatchObject({ ok: true });
  });

  it("a successful login resets the failure count", async () => {
    const { store } = memoryStore([student]);
    for (let i = 0; i < 4; i++) await attemptLogin(input(student.email, "bad"), store, later(i));
    await attemptLogin(input(student.email, "right-password"), store, later(5));
    for (let i = 0; i < 4; i++) await attemptLogin(input(student.email, "bad"), store, later(10 + i));
    expect(await attemptLogin(input(student.email, "right-password"), store, later(20))).toMatchObject({ ok: true });
  });
});

describe("safeCallbackUrl", () => {
  it("keeps same-site paths", () => {
    expect(safeCallbackUrl("/topics")).toBe("/topics");
    expect(safeCallbackUrl("/topics/relational-model?tab=quiz")).toBe("/topics/relational-model?tab=quiz");
  });

  it("rejects absolute and protocol-relative URLs and non-strings", () => {
    for (const value of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", undefined, null, 42]) {
      expect(safeCallbackUrl(value)).toBe("/");
    }
  });

  it("doesn't send the user back to the login page or the auth API", () => {
    expect(safeCallbackUrl("/login")).toBe("/");
    expect(safeCallbackUrl("/login?callbackUrl=/x")).toBe("/");
    expect(safeCallbackUrl("/api/auth/signout")).toBe("/");
  });

  it("uses the given fallback", () => {
    expect(safeCallbackUrl("//evil", "/topics")).toBe("/topics");
  });
});
