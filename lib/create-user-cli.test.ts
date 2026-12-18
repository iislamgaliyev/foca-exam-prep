import { describe, expect, it } from "vitest";

import { parseCreateUserArgs } from "./create-user-cli";

describe("parseCreateUserArgs", () => {
  it("creates a student by default and normalises the email", () => {
    expect(parseCreateUserArgs(["--email", " Sam@X.io ", "--name", "Sam"])).toEqual({
      kind: "create",
      email: "sam@x.io",
      name: "Sam",
      role: "STUDENT",
      password: null,
    });
  });

  it("creates an admin with --admin", () => {
    expect(parseCreateUserArgs(["--email", "a@x.io", "--name", "Ada", "--admin"])).toMatchObject({ role: "ADMIN" });
  });

  it("takes the password from --password, then USER_PASSWORD", () => {
    const args = ["--email", "a@x.io", "--name", "Ada"];
    expect(parseCreateUserArgs([...args, "--password", "from-flag-1"], { USER_PASSWORD: "from-env-1" })).toMatchObject({
      password: "from-flag-1",
    });
    expect(parseCreateUserArgs(args, { USER_PASSWORD: "from-env-1" })).toMatchObject({ password: "from-env-1" });
  });

  it("validates the password policy", () => {
    const result = parseCreateUserArgs(["--email", "a@x.io", "--name", "Ada", "--password", "short"]);
    expect(result).toEqual({ kind: "error", message: "password: Use at least 8 characters." });
  });

  it("reports missing or invalid arguments", () => {
    expect(parseCreateUserArgs(["--name", "Ada"])).toEqual({ kind: "error", message: "--email is required." });
    expect(parseCreateUserArgs(["--email", "a@x.io"])).toEqual({ kind: "error", message: "--name is required." });
    expect(parseCreateUserArgs(["--email", "nope", "--name", "Ada"])).toMatchObject({ kind: "error" });
    expect(parseCreateUserArgs(["--email", "a@x.io", "--name", "Ada", "--role", "x"])).toMatchObject({ kind: "error" });
    expect(parseCreateUserArgs(["stray"])).toMatchObject({ kind: "error" });
  });

  it("shows help", () => {
    expect(parseCreateUserArgs(["--help"])).toEqual({ kind: "help" });
    expect(parseCreateUserArgs(["-h"])).toEqual({ kind: "help" });
  });
});
