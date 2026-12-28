import { SEO_ORIGIN } from "../../shared/seo";

// Public ownership key; the matching text file is served from the site root.
export const INDEXNOW_KEY = "8835a2b3d7d1537c92e6720e17d4dd8e";

/** Best-effort notification of changed public URLs, never drafts or private routes.
 * A third-party failure must not prevent an article from being saved. */
export async function notifyIndexNow(publicPaths: string[]) {
  if (process.env.NODE_ENV !== "production" || publicPaths.length === 0) return;
  const paths = Array.from(new Set(publicPaths)).filter(path =>
    path === "/articles" || /^\/articles\/[^/?#]+$/.test(path));
  if (!paths.length) return;
  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SEO_ORIGIN).host,
        key: INDEXNOW_KEY,
        keyLocation: SEO_ORIGIN + "/" + INDEXNOW_KEY + ".txt",
        urlList: paths.map(path => SEO_ORIGIN + path),
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (response.status !== 200 && response.status !== 202) console.warn("[IndexNow] Submission status:", response.status);
  } catch (error) {
    console.warn("[IndexNow] Submission unavailable:", error instanceof Error ? error.message : "Unknown error");
  }
}
