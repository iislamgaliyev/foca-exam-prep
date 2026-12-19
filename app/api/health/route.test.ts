// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const queryRaw = vi.fn();
vi.mock("@/lib/db", () => ({ prisma: { $queryRaw: queryRaw } }));

const route = await import("./route");

beforeEach(() => {
  queryRaw.mockReset();
});

describe("GET /api/health", () => {
  it("returns 200 when the database answers SELECT 1", async () => {
    queryRaw.mockResolvedValue([{ "?column?": 1 }]);
    const res = await route.GET();
    expect(res.status).toBe(200);
    await expect(res.json()).resolves.toEqual({ status: "ok", database: "ok" });
    expect(res.headers.get("cache-control")).toBe("no-store");

    const [sql] = queryRaw.mock.calls[0] as [TemplateStringsArray];
    expect(sql.join("").trim()).toBe("SELECT 1");
  });

  it("returns 503 when the database is down", async () => {
    queryRaw.mockRejectedValue(new Error("Can't reach database server"));
    const res = await route.GET();
    expect(res.status).toBe(503);
    await expect(res.json()).resolves.toEqual({ status: "error", database: "unreachable" });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });

  it("is never statically cached and runs on Node.js (Prisma)", () => {
    expect(route.dynamic).toBe("force-dynamic");
    expect(route.runtime).toBe("nodejs");
  });
});
