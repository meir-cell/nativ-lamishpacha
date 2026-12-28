import { afterEach, describe, expect, it, vi } from "vitest";
import { notifyIndexNow, INDEXNOW_KEY } from "./_core/indexNow";
import { SEO_ORIGIN } from "../shared/seo";
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe("IndexNow notifications", () => {
  it("sends unique public article URLs only in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const fetch = vi.fn().mockResolvedValue({ status: 202 });
    vi.stubGlobal("fetch", fetch);
    await notifyIndexNow(["/articles", "/articles/a", "/articles/a", "/admin", "/articles/a?draft=true", "//elsewhere"]);
    expect(fetch).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({ host: new URL(SEO_ORIGIN).host, key: INDEXNOW_KEY, keyLocation: SEO_ORIGIN + "/" + INDEXNOW_KEY + ".txt", urlList: [SEO_ORIGIN + "/articles", SEO_ORIGIN + "/articles/a"] });
  });
  it("does not send in development or without a public path", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    vi.stubEnv("NODE_ENV", "development");
    await notifyIndexNow(["/articles"]);
    vi.stubEnv("NODE_ENV", "production");
    await notifyIndexNow(["/admin"]);
    expect(fetch).not.toHaveBeenCalled();
  });
});
