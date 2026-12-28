import { afterEach, describe, expect, it, vi } from "vitest";

describe("privacy-first homepage analytics", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });
  it("requires permission, only counts safe homepage actions, strips data, supports opt-out", async () => {
    const scripts: unknown[] = [];
    const cookies: string[] = [];
    const listeners: Record<string, () => void> = {};
    const storage = new Map<string, string>();
    const loc = { origin: "https://nativ-mishpacha.co.il", pathname: "/", search: "", hash: "" };
    const win: any = {
      location: loc,
      localStorage: { getItem: (k: string) => storage.get(k) ?? null, setItem: (k: string, v: string) => storage.set(k, v) },
      addEventListener: (key: string, cb: () => void) => { listeners[key] = cb; },
    };
    vi.stubGlobal("window", win);
    vi.stubGlobal("document", {
      referrer: "https://www.google.com/search?q=private-example",
      createElement: () => ({}),
      head: { appendChild: (script: unknown) => scripts.push(script) },
      set cookie(value: string) { cookies.push(value); },
    });
    const a = await import("../client/src/lib/analytics");
    expect(a.getAnalyticsChoice()).toBeNull();
    a.trackAnalyticsEvent("generate_lead");
    a.startAnalytics("deny");
    expect(scripts).toHaveLength(0);
    for (const route of ["/admin", "/payment", "/nlp/chat", "/tipul-zugi"]) {
      loc.pathname = route; a.startAnalytics("allow"); expect(scripts).toHaveLength(0);
    }
    loc.pathname = "/";
    loc.search = "?email=private@example.com";
    a.startAnalytics("allow");
    expect(scripts).toHaveLength(0);
    loc.search = ""; loc.hash = "#private-example";
    a.startAnalytics("allow");
    expect(scripts).toHaveLength(0);
    loc.hash = "";
    a.saveAnalyticsChoice("allow");
    a.startAnalytics("allow");
    a.startAnalytics("allow");
    expect(scripts).toHaveLength(1);
    a.trackAnalyticsEvent("contact_click");
    a.trackAnalyticsEvent("generate_lead");
    const arr = win.dataLayer.map((x: IArguments) => Array.from(x));
    expect(arr.filter((x: any[]) => x[0] === "event").map((x: any[]) => x[1])).toEqual(["page_view", "contact_click", "generate_lead"]);
    expect(JSON.stringify(arr)).not.toContain("private-example");
    expect(JSON.stringify(arr)).not.toContain("private@example.com");
    expect(arr.find((x: any[]) => x[0] === "config")[2].allow_google_signals).toBe(false);
    loc.pathname = "/payment";
    a.trackAnalyticsEvent("generate_lead");
    listeners.popstate();
    expect(win["ga-disable-" + a.MEASUREMENT_ID]).toBe(true);
    loc.pathname = "/";
    a.saveAnalyticsChoice("deny");
    a.trackAnalyticsEvent("contact_click");
    expect(win.dataLayer).toHaveLength(arr.length);
    expect(a.getAnalyticsChoice()).toBe("deny");
    expect(cookies).toHaveLength(4);
  });
});
