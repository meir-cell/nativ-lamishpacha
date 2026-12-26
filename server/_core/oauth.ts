import type { Express } from "express";
// Old bookmarks return to the site's own login; no external identity service.
export function registerOAuthRoutes(app: Express) {
  app.get("/api/oauth/callback", (_req, res) => res.redirect(302, "/admin"));
}
