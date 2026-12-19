// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  PLACEHOLDER_AUTH_SECRET,
  checkProductionEnv,
  secureCookies,
  type ProductionEnv,
} from "./production-env";

const GOOD: ProductionEnv = {
  DATABASE_URL: "postgresql://postgres:pw@postgres.railway.internal:5432/railway",
  AUTH_SECRET: "k3x9P2mQ7vR1sT8wY4zA6bC0dE5fG2hJ9kL3nM7pQ1r=",
  AUTH_URL: "https://foca-exam.up.railway.app",
  AUTH_TRUST_HOST: "true",
};

describe("secureCookies", () => {
  it("uses secure cookies when the public URL is https", () => {
    expect(secureCookies({ AUTH_URL: "https://foca-exam.up.railway.app" })).toBe(true);
  });

  it("doesn't when the public URL is plain http", () => {
    expect(secureCookies({ AUTH_URL: "http://localhost:3000" })).toBe(false);
  });

  it("leaves it to Auth.js (per-request protocol) without a valid AUTH_URL", () => {
    expect(secureCookies({})).toBeUndefined();
    expect(secureCookies({ AUTH_URL: "" })).toBeUndefined();
    expect(secureCookies({ AUTH_URL: "not a url" })).toBeUndefined();
  });
});

describe("checkProductionEnv", () => {
  it("accepts the Railway configuration from deployment.md", () => {
    expect(checkProductionEnv(GOOD)).toEqual({ errors: [], warnings: [] });
  });

  it("accepts postgres:// and AUTH_TRUST_HOST=1", () => {
    const env = { ...GOOD, DATABASE_URL: "postgres://u:p@h:5432/db", AUTH_TRUST_HOST: "1" };
    expect(checkProductionEnv(env).errors).toEqual([]);
  });

  it("requires a postgres DATABASE_URL", () => {
    expect(checkProductionEnv({ ...GOOD, DATABASE_URL: undefined }).errors).toEqual([
      expect.stringContaining("DATABASE_URL is not set"),
    ]);
    expect(checkProductionEnv({ ...GOOD, DATABASE_URL: "file:./dev.db" }).errors).toEqual([
      expect.stringContaining("postgresql://"),
    ]);
    expect(checkProductionEnv({ ...GOOD, DATABASE_URL: "nonsense" }).errors).toHaveLength(1);
  });

  it("rejects a missing, placeholder or short AUTH_SECRET", () => {
    for (const AUTH_SECRET of [undefined, "", PLACEHOLDER_AUTH_SECRET, "too-short-secret"]) {
      const { errors } = checkProductionEnv({ ...GOOD, AUTH_SECRET });
      expect(errors).toHaveLength(1);
      expect(errors[0]).toContain("AUTH_SECRET");
    }
    expect(checkProductionEnv({ ...GOOD, AUTH_SECRET: "x".repeat(32) }).errors).toEqual([]);
  });

  it("rejects an AUTH_URL that isn't an http(s) URL", () => {
    for (const AUTH_URL of ["foca-exam.up.railway.app", "ftp://example.com"]) {
      expect(checkProductionEnv({ ...GOOD, AUTH_URL }).errors).toEqual([expect.stringContaining("AUTH_URL")]);
    }
  });

  it("warns (but starts) when AUTH_URL is http or missing", () => {
    expect(checkProductionEnv({ ...GOOD, AUTH_URL: "http://localhost:3000" })).toEqual({
      errors: [],
      warnings: [expect.stringContaining("not marked Secure")],
    });
    expect(checkProductionEnv({ ...GOOD, AUTH_URL: undefined })).toEqual({
      errors: [],
      warnings: [expect.stringContaining("AUTH_URL is not set")],
    });
  });

  it("needs AUTH_TRUST_HOST unless AUTH_URL is set", () => {
    expect(checkProductionEnv({ ...GOOD, AUTH_TRUST_HOST: undefined })).toEqual({
      errors: [],
      warnings: [expect.stringContaining("AUTH_TRUST_HOST")],
    });
    const { errors } = checkProductionEnv({ ...GOOD, AUTH_URL: undefined, AUTH_TRUST_HOST: "false" });
    expect(errors).toEqual([expect.stringContaining("UntrustedHost")]);
  });

  it("refuses to start with the dev clock override enabled", () => {
    expect(checkProductionEnv({ ...GOOD, DEV_NOW_ENABLED: "true" }).errors).toEqual([
      expect.stringContaining("DEV_NOW_ENABLED"),
    ]);
    expect(checkProductionEnv({ ...GOOD, DEV_NOW_ENABLED: "false" }).errors).toEqual([]);
  });

  it("reports every problem at once", () => {
    const { errors } = checkProductionEnv({ DEV_NOW_ENABLED: "1" });
    expect(errors).toHaveLength(4); // DATABASE_URL, AUTH_SECRET, AUTH_TRUST_HOST, DEV_NOW_ENABLED
  });
});
