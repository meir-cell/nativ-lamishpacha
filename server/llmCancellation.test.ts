import { afterEach, describe, expect, it, vi } from "vitest";
import { invokeLLM } from "./_core/llm";
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("bounded mentor model requests", () => {
  it("does not start a request whose time budget was already cancelled", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-only-key");
    const fetch = vi.fn(); vi.stubGlobal("fetch", fetch);
    const controller = new AbortController(); controller.abort(new Error("test cancellation"));
    await expect(invokeLLM({ messages: [], signal: controller.signal })).rejects.toThrow("test cancellation");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("does not retry a cancelled request", async () => {
    vi.stubEnv("OPENAI_API_KEY", "test-only-key");
    const controller = new AbortController();
    const fetch = vi.fn().mockImplementation(async () => { controller.abort(); throw new Error("cancelled"); });
    vi.stubGlobal("fetch", fetch);
    await expect(invokeLLM({ messages: [], signal: controller.signal })).rejects.toThrow("cancelled");
    expect(fetch).toHaveBeenCalledOnce();
  });
});
