import { describe, expect, it } from "vitest";

import { BCRYPT_ROUNDS, hashPassword, verifyAgainstDummy, verifyPassword } from "./password";
import { generateTemporaryPassword } from "./temp-password";

// Low cost factor keeps the tests fast; the algorithm is the same.
const ROUNDS = 4;

describe("hashPassword / verifyPassword", () => {
  it("produces a bcrypt hash that verifies the right password only", async () => {
    const hash = await hashPassword("correct horse battery", ROUNDS);
    expect(hash).toMatch(/^\$2[aby]\$04\$/);
    expect(hash).not.toContain("correct horse battery");
    await expect(verifyPassword("correct horse battery", hash)).resolves.toBe(true);
    await expect(verifyPassword("correct horse batterY", hash)).resolves.toBe(false);
    await expect(verifyPassword("", hash)).resolves.toBe(false);
  });

  it("salts every hash", async () => {
    const [a, b] = await Promise.all([hashPassword("same-password", ROUNDS), hashPassword("same-password", ROUNDS)]);
    expect(a).not.toBe(b);
    await expect(verifyPassword("same-password", a)).resolves.toBe(true);
    await expect(verifyPassword("same-password", b)).resolves.toBe(true);
  });

  it("uses cost 12 by default", async () => {
    expect(BCRYPT_ROUNDS).toBe(12);
    const hash = await hashPassword("default-cost");
    expect(hash).toMatch(/^\$2[aby]\$12\$/);
  });

  it("treats a malformed hash as a mismatch instead of throwing", async () => {
    await expect(verifyPassword("anything", "not-a-bcrypt-hash")).resolves.toBe(false);
  });

  it("verifyAgainstDummy always fails", async () => {
    await expect(verifyAgainstDummy("whatever")).resolves.toBe(false);
  });
});

describe("generateTemporaryPassword", () => {
  it("has the requested length and no look-alike characters", () => {
    for (let i = 0; i < 50; i++) {
      const password = generateTemporaryPassword();
      expect(password).toHaveLength(14);
      expect(password).toMatch(/^[a-zA-Z2-9]+$/);
      expect(password).not.toMatch(/[0O1lI]/);
    }
    expect(generateTemporaryPassword(20)).toHaveLength(20);
  });

  it("is random", () => {
    const seen = new Set(Array.from({ length: 50 }, () => generateTemporaryPassword()));
    expect(seen.size).toBe(50);
  });
});
