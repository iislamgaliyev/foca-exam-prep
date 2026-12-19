// @vitest-environment node
/**
 * Railway deployment config (M13): railway.json, the production start script
 * and package.json must agree. The start script is run for real, with stub
 * `tsx`, `prisma` and `next` binaries that record how they were called.
 */
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterAll, describe, expect, it } from "vitest";

import { isPublicPath } from "@/lib/session-cookie";

const root = path.resolve(__dirname, "..");
const read = (file: string) => readFileSync(path.join(root, file), "utf8");

const railway = JSON.parse(read("railway.json")) as {
  build: { builder: string; buildCommand: string };
  deploy: { startCommand: string; healthcheckPath: string; healthcheckTimeout: number };
};
const pkg = JSON.parse(read("package.json")) as {
  scripts: Record<string, string>;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  engines: { node: string };
};

describe("railway.json", () => {
  it("starts with npm run start:prod, which runs the production start script", () => {
    expect(railway.deploy.startCommand).toBe("npm run start:prod");
    expect(pkg.scripts["start:prod"]).toBe("sh scripts/start-production.sh");
  });

  it("health-checks the public /api/health route", () => {
    expect(railway.deploy.healthcheckPath).toBe("/api/health");
    expect(isPublicPath(railway.deploy.healthcheckPath)).toBe(true);
    expect(existsSync(path.join(root, "app/api/health/route.ts"))).toBe(true);
    // Migrations and the seed run before Next.js listens, so allow them time.
    expect(railway.deploy.healthcheckTimeout).toBeGreaterThanOrEqual(120);
  });

  it("generates the Prisma client and builds with npm run build", () => {
    expect(railway.build.buildCommand).toBe("npx prisma generate && npm run build");
    expect(pkg.scripts.build).toBe("next build");
  });
});

describe("package.json", () => {
  it("ships the CLIs the start command, seed and user:create need at runtime", () => {
    for (const name of ["prisma", "tsx", "@prisma/client", "next", "dotenv"]) {
      expect(pkg.dependencies[name], name).toBeDefined();
      expect(pkg.devDependencies[name], name).toBeUndefined();
    }
  });

  it("pins the Node major version, matching .nvmrc", () => {
    expect(pkg.engines.node).toMatch(/^\d+\.x$/);
    expect(read(".nvmrc").trim()).toBe(pkg.engines.node.split(".")[0]);
  });
});

describe("scripts/start-production.sh", () => {
  const bin = mkdtempSync(path.join(tmpdir(), "foca-start-"));
  const log = path.join(bin, "calls.log");
  for (const name of ["tsx", "prisma", "next"]) {
    const file = path.join(bin, name);
    // `tsx` fails when FAIL_ENV_CHECK is set, like a bad production config.
    const fail = name === "tsx" ? '[ -n "${FAIL_ENV_CHECK:-}" ] && exit 1\n' : "";
    writeFileSync(file, `#!/bin/sh\necho "${name} $*" >> "${log}"\n${fail}exit 0\n`);
    chmodSync(file, 0o755);
  }
  afterAll(() => rmSync(bin, { recursive: true, force: true }));

  function start(env: Record<string, string>) {
    rmSync(log, { force: true });
    const result = spawnSync("sh", ["scripts/start-production.sh"], {
      cwd: root,
      env: { NODE_ENV: "production", PATH: `${bin}:${process.env.PATH}`, ...env },
      encoding: "utf8",
    });
    const calls = existsSync(log) ? readFileSync(log, "utf8").trim().split("\n") : [];
    return { status: result.status, calls };
  }

  it("checks the env, migrates, seeds, then starts Next.js on $PORT", () => {
    expect(start({ PORT: "8080" })).toEqual({
      status: 0,
      calls: [
        "tsx scripts/check-production-env.ts",
        "prisma migrate deploy",
        "prisma db seed",
        "next start --hostname 0.0.0.0 --port 8080",
      ],
    });
  });

  it("defaults to port 3000 without $PORT", () => {
    expect(start({}).calls.at(-1)).toBe("next start --hostname 0.0.0.0 --port 3000");
  });

  it("skips the seed with SEED_ON_DEPLOY=false", () => {
    expect(start({ SEED_ON_DEPLOY: "false" }).calls).toEqual([
      "tsx scripts/check-production-env.ts",
      "prisma migrate deploy",
      "next start --hostname 0.0.0.0 --port 3000",
    ]);
  });

  it("stops before migrating when the environment check fails", () => {
    expect(start({ FAIL_ENV_CHECK: "1" })).toEqual({
      status: 1,
      calls: ["tsx scripts/check-production-env.ts"],
    });
  });
});
