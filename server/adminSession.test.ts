import { afterEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { verifyAdmin } from "./routers_admin/_adminAuth";

afterEach(() => vi.unstubAllEnvs());
describe("content-management session identity", () => {
  const secret = "test-only-session-key-not-a-production-secret";
  async function context(payload: Record<string, unknown>) {
    const token = await new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(new TextEncoder().encode(secret));
    return { req: { cookies: { admin_session: token } } };
  }
  it("accepts the configured administrator", async () => {
    vi.stubEnv("JWT_SECRET", secret); vi.stubEnv("ADMIN_USERNAME", "test-admin");
    await expect(verifyAdmin(await context({ role: "admin", username: "test-admin" }))).resolves.toBeUndefined();
  });
  it("rejects a student session and an unrelated administrator", async () => {
    vi.stubEnv("JWT_SECRET", secret); vi.stubEnv("ADMIN_USERNAME", "test-admin");
    for (const payload of [{ id: 1, email: "student@example.test" }, { role: "admin", username: "other-admin" }]) {
      await expect(verifyAdmin(await context(payload))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    }
  });
  it("fails closed without a configured secret or cookie", async () => {
    vi.stubEnv("JWT_SECRET", "");
    await expect(verifyAdmin({ req: { cookies: {} } })).rejects.toMatchObject({ code: "UNAUTHORIZED" });
    await expect(verifyAdmin(await context({ role: "admin", username: "test-admin" }))).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });
});
