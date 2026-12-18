import { beforeEach, describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ current: null as unknown }));
const mocks = vi.hoisted(() => ({ signOut: vi.fn(), pauseAllTimers: vi.fn() }));

vi.mock("next-auth", () => ({ AuthError: class extends Error {} }));
vi.mock("@/auth", () => ({ signIn: vi.fn(), signOut: mocks.signOut, LockedOutError: class extends Error {} }));
vi.mock("@/lib/auth-guard", () => ({ currentUser: vi.fn(async () => user.current) }));
vi.mock("@/lib/timer-store", () => ({ pauseAllTimers: mocks.pauseAllTimers }));

const { logout } = await import("./auth");

beforeEach(() => {
  user.current = { id: "u1", email: "s@x.io", name: "Sam", role: "STUDENT" };
  mocks.signOut.mockReset().mockResolvedValue(undefined);
  mocks.pauseAllTimers.mockReset().mockResolvedValue(1);
});

describe("logout", () => {
  it("pauses the user's running timers, then signs out", async () => {
    await logout();
    expect(mocks.pauseAllTimers).toHaveBeenCalledWith("u1", expect.any(Date));
    expect(mocks.signOut).toHaveBeenCalledWith({ redirectTo: "/login" });
    expect(mocks.pauseAllTimers.mock.invocationCallOrder[0]).toBeLessThan(mocks.signOut.mock.invocationCallOrder[0]);
  });

  it("still signs out when pausing fails", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    mocks.pauseAllTimers.mockRejectedValue(new Error("db down"));
    await logout();
    expect(mocks.signOut).toHaveBeenCalled();
    spy.mockRestore();
  });

  it("just signs out without a session", async () => {
    user.current = null;
    await logout();
    expect(mocks.pauseAllTimers).not.toHaveBeenCalled();
    expect(mocks.signOut).toHaveBeenCalled();
  });
});
