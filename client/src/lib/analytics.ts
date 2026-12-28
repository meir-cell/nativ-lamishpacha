// Measure only the canonical public home page after explicit permission.
// Do not pass form fields, URL queries, link URLs, article/service names or user identifiers.
export const MEASUREMENT_ID = "G-ZX6DEWJSMY";
const HOME = "https://nativ-mishpacha.co.il/";
const KEY = "nativ-analytics-choice-v1";
const DISABLE = "ga-disable-" + MEASUREMENT_ID;
export type AnalyticsChoice = "allow" | "deny";
type Command = (...args: unknown[]) => void;
type TrackingWindow = Window & { dataLayer?: unknown[]; gtag?: Command } & Record<string, unknown>;
let active = false;
let initialized = false;
let viewed = false;
function trackingWindow() { return window as unknown as TrackingWindow; }
export function isPublicHome() {
  return typeof window !== "undefined" && window.location.origin + window.location.pathname === HOME && !window.location.search && ["", "#about", "#contact", "#services", "#articles"].includes(window.location.hash);
}
export function getAnalyticsChoice(): AnalyticsChoice | null {
  try {
    const value = window.localStorage.getItem(KEY);
    return value === "allow" || value === "deny" ? value : null;
  } catch { return null; }
}
export function saveAnalyticsChoice(choice: AnalyticsChoice) {
  try { window.localStorage.setItem(KEY, choice); } catch { /* session-only choice */ }
  if (choice === "deny") {
    stopAnalytics();
    // Only remove Analytics cookies belonging to this site's tag, not functional cookies.
    for (const name of ["_ga", "_ga_" + MEASUREMENT_ID.slice(2)]) {
      document.cookie = name + "=; Max-Age=0; path=/; Secure; SameSite=Lax";
      document.cookie = name + "=; Max-Age=0; path=/; domain=nativ-mishpacha.co.il; Secure; SameSite=Lax";
    }
  }
}
function safeReferrer() {
  try {
    const u = new URL(document.referrer);
    if (/^(www\.)?(google\.(com|co\.il)|bing\.com|duckduckgo\.com|search\.yahoo\.com)$/.test(u.hostname)) return u.origin + "/";
  } catch { /* no referrer */ }
  return "";
}
export function startAnalytics(choice: AnalyticsChoice) {
  if (choice !== "allow" || !isPublicHome() || active) return;
  const w = trackingWindow();
  w[DISABLE] = false;
  if (!initialized) {
    // Do not download the external tag before explicit consent.
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer!.push(arguments); };
    w.gtag("consent", "default", { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    w.gtag("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
    w.gtag("js", new Date());
    const safe = { page_location: HOME, page_title: "נתיב למשפחה", page_referrer: safeReferrer(), allow_google_signals: false, allow_ad_personalization_signals: false, send_page_view: false };
    w.gtag("set", safe);
    w.gtag("config", MEASUREMENT_ID, { ...safe, cookie_expires: 60 * 60 * 24 * 90, cookie_update: false });
    const script = document.createElement("script");
    script.async = true;
    script.referrerPolicy = "no-referrer";
    script.src = "https://www.googletagmanager.com/gtag/js?id=" + MEASUREMENT_ID;
    script.id = "nativ-analytics-tag";
    document.head.appendChild(script);
    window.addEventListener("popstate", () => { if (!isPublicHome()) stopAnalytics(); });
    window.addEventListener("hashchange", () => { if (!isPublicHome()) stopAnalytics(); });
    window.addEventListener("pagehide", stopAnalytics);
    initialized = true;
  } else {
    w.gtag?.("consent", "update", { analytics_storage: "granted", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" });
  }
  active = true;
  if (!viewed) {
    viewed = true;
    w.gtag?.("event", "page_view", { page_location: HOME, page_title: "נתיב למשפחה", page_referrer: safeReferrer() });
  }
}
export function stopAnalytics() {
  if (typeof window === "undefined") return;
  active = false;
  trackingWindow()[DISABLE] = true;
}
export function trackAnalyticsEvent(event: "contact_click" | "generate_lead") {
  if (!active || !isPublicHome() || (event !== "contact_click" && event !== "generate_lead")) return;
  trackingWindow().gtag?.("event", event, { page_location: HOME, page_title: "נתיב למשפחה", page_referrer: safeReferrer() });
}
