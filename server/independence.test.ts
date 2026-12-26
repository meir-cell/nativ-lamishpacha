import { afterEach, describe, expect, it, vi } from "vitest";
import { SignJWT } from "jose";
import { COOKIE_NAME } from "../shared/const";
const mocks = vi.hoisted(() => ({ getDb: vi.fn(), getUserByOpenId: vi.fn(), sendEmail: vi.fn() }));
vi.mock("./db", () => ({ getDb: mocks.getDb, getUserByOpenId: mocks.getUserByOpenId }));
vi.mock("./_core/email", () => ({ sendEmail: mocks.sendEmail }));
import { authenticateLocalRequest } from "./_core/localAuth";
import { invokeLLM } from "./_core/llm";
import { normalizeStorageKey } from "./independentStorage";
import { registerStorageMigration } from "./storageMigration";

afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); vi.clearAllMocks(); });
async function signed(payload: Record<string, unknown>) {
  return new SignJWT(payload).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1h").sign(new TextEncoder().encode("test-secret-only"));
}
describe("independent authentication", () => {
  it("does not accept a course JWT as an administrator session", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret-only");
    const token = await signed({ id: 1, email: "test@example.invalid" });
    expect(await authenticateLocalRequest({ headers: { cookie: `admin_session=${token}` } } as any)).toBeNull();
  });
  it("authenticates the existing local admin without network calls", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret-only"); vi.stubEnv("ADMIN_USERNAME", "local-test");
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const token = await signed({ role: "admin", username: "local-test" });
    expect((await authenticateLocalRequest({ headers: { cookie: `admin_session=${token}` } } as any))?.role).toBe("admin");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not synchronize unknown legacy identities with an external service", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret-only"); const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    mocks.getUserByOpenId.mockResolvedValue(undefined);
    const token = await signed({ openId: "legacy-test" });
    expect(await authenticateLocalRequest({ headers: { cookie: `${COOKIE_NAME}=${token}` } } as any)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
  it("keeps ordinary registered students in the user role", async () => {
    vi.stubEnv("JWT_SECRET", "test-secret-only");
    const chain = { from: vi.fn().mockReturnThis(), where: vi.fn().mockReturnThis(), limit: vi.fn().mockResolvedValue([{ id: 7, email: "test@example.invalid", fullName: "Test", createdAt: new Date() }]) };
    mocks.getDb.mockResolvedValue({ select: () => chain });
    const token = await signed({ id: 7, email: "test@example.invalid" });
    expect((await authenticateLocalRequest({ headers: { "x-course-token": token } } as any))?.role).toBe("user");
  });
});
describe("provider independence", () => {
  it("uses OpenAI directly with the established response format", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-key-only");
    const fetch = vi.fn().mockResolvedValue(new Response(JSON.stringify({ choices: [{ message: { content: "ok" } }] }), { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    await invokeLLM({ messages: [{ role: "user", content: "test" }], maxTokens: 20, responseFormat: { type: "json_object" } });
    const [url, request] = fetch.mock.calls[0]; const body = JSON.parse(request.body);
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect(body).toMatchObject({ model: "gpt-4o-mini", store: false, max_tokens: 20, response_format: { type: "json_object" } });
    expect(request.headers.authorization).toBe("Bearer test-key-only");
  });
  it("refuses LLM calls without the site's own API key", async () => {
    vi.stubEnv("OPENAI_API_KEY", ""); const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    await expect(invokeLLM({ messages: [] })).rejects.toThrow("OPENAI_API_KEY"); expect(fetch).not.toHaveBeenCalled();
  });
});
describe("storage transfer safety", () => {
  it("rejects traversal and malformed keys", () => {
    for (const key of ["../secret", "a/../secret", "a\\secret", "", "a\u0000b"]) expect(() => normalizeStorageKey(key)).toThrow();
    expect(normalizeStorageKey("/folder/image.jpg")).toBe("folder/image.jpg");
  });
  it("requires administrator authentication before a migration starts", async () => {
    const handlers: Record<string, any> = {};
    registerStorageMigration({ get: () => {}, post: (path: string, handler: any) => { handlers[path] = handler; } } as any, async () => null);
    const res = { status: vi.fn().mockReturnThis(), json: vi.fn() };
    await handlers["/api/admin/storage-transfer"]({ headers: {}, body: { keys: ["a.jpg"] } }, res);
    expect(res.status).toHaveBeenCalledWith(401); expect(mocks.getDb).not.toHaveBeenCalled();
  });
});
