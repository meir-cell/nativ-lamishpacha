import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import bcrypt from "bcryptjs";
const mocks = vi.hoisted(() => ({ execute: vi.fn(), begin: vi.fn(), commit: vi.fn(), rollback: vi.fn(), release: vi.fn(), getConnection: vi.fn() }));
vi.mock("./db", () => ({ getDb: async () => ({ $client: { promise: () => ({ execute: mocks.execute, getConnection: mocks.getConnection }) } }) }));
import { verifyAdminPassword, resetAdminPassword } from "./adminCredentials";
beforeEach(() => {
  vi.resetAllMocks();
  mocks.getConnection.mockResolvedValue({ execute: mocks.execute, beginTransaction: mocks.begin, commit: mocks.commit, rollback: mocks.rollback, release: mocks.release });
});
afterEach(() => vi.unstubAllEnvs());
describe("persistent administrator password reset", () => {
  it("uses the stored hash after reset instead of the old environment password", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "old-test-password");
    mocks.execute.mockResolvedValue([[{ passwordHash: await bcrypt.hash("new-test-password", 4) }]]);
    expect(await verifyAdminPassword("test-admin", "new-test-password")).toBe(true);
    expect(await verifyAdminPassword("test-admin", "old-test-password")).toBe(false);
  });
  it("uses the configured password before any reset", async () => {
    vi.stubEnv("ADMIN_PASSWORD", "test-password"); mocks.execute.mockResolvedValue([[]]);
    expect(await verifyAdminPassword("test-admin", "test-password")).toBe(true);
    expect(await verifyAdminPassword("test-admin", "wrong-password")).toBe(false);
  });
  it("saves only a password hash and consumes the token in a single transaction", async () => {
    mocks.execute.mockResolvedValueOnce([[{ id: 12 }]]).mockResolvedValue([{}]);
    expect(await resetAdminPassword("test-token", "test-admin", "new-test-password")).toBe(true);
    const stored = mocks.execute.mock.calls[1][1][1];
    expect(stored).not.toBe("new-test-password");
    expect(await bcrypt.compare("new-test-password", stored)).toBe(true);
    expect(mocks.commit).toHaveBeenCalledOnce(); expect(mocks.rollback).not.toHaveBeenCalled(); expect(mocks.release).toHaveBeenCalledOnce();
  });
  it("does not change credentials for an expired or used token", async () => {
    mocks.execute.mockResolvedValue([[]]);
    expect(await resetAdminPassword("expired-test-token", "test-admin", "new-test-password")).toBe(false);
    expect(mocks.execute).toHaveBeenCalledOnce(); expect(mocks.rollback).toHaveBeenCalledOnce(); expect(mocks.commit).not.toHaveBeenCalled();
  });
});
