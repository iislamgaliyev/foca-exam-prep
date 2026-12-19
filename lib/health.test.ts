// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";

import { HEALTH_TIMEOUT_MS, checkHealth } from "./health";

afterEach(() => {
  vi.useRealTimers();
});

describe("checkHealth", () => {
  it("is healthy when the database answers", async () => {
    const ping = vi.fn().mockResolvedValue([{ "?column?": 1 }]);
    await expect(checkHealth(ping)).resolves.toEqual({ status: 200, body: { status: "ok", database: "ok" } });
    expect(ping).toHaveBeenCalledOnce();
  });

  it("is unhealthy (503) when the database query fails, without leaking the error", async () => {
    const ping = vi.fn().mockRejectedValue(new Error("connect ECONNREFUSED postgresql://user:secret@db:5432"));
    const result = await checkHealth(ping);
    expect(result).toEqual({ status: 503, body: { status: "error", database: "unreachable" } });
    expect(JSON.stringify(result)).not.toContain("secret");
  });

  it("is unhealthy (503) when the database doesn't answer in time", async () => {
    vi.useFakeTimers();
    const pending = checkHealth(() => new Promise(() => {}), 1_000);
    await vi.advanceTimersByTimeAsync(1_000);
    await expect(pending).resolves.toEqual({ status: 503, body: { status: "error", database: "timeout" } });
  });

  it("waits up to the default timeout of 5 seconds", async () => {
    vi.useFakeTimers();
    let answer!: () => void;
    const pending = checkHealth(() => new Promise<void>((resolve) => (answer = resolve)));
    await vi.advanceTimersByTimeAsync(HEALTH_TIMEOUT_MS - 1);
    answer();
    await expect(pending).resolves.toMatchObject({ status: 200 });
    expect(HEALTH_TIMEOUT_MS).toBe(5_000);
  });

  it("clears its timer once the database answers", async () => {
    vi.useFakeTimers();
    await checkHealth(() => Promise.resolve(1));
    expect(vi.getTimerCount()).toBe(0);
  });
});
