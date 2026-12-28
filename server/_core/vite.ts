import express, { type Express } from "express";
import fs from "fs";
import { type Server } from "http";
import { nanoid } from "nanoid";
import path from "path";
import { createServer as createViteServer } from "vite";
import viteConfig from "../../vite.config";
import { resolvePage, renderSeoHtml } from "./seo";

export async function setupVite(app: Express, server: Server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true as const,
  };

  const vite = await createViteServer({
    ...viteConfig,
    configFile: false,
    server: serverOptions,
    appType: "custom",
  });

  app.use(vite.middlewares);
  app.use("*", async (req, res, next) => {
    const url = req.originalUrl;

    try {
      const clientTemplate = path.resolve(
        import.meta.dirname,
        "../..",
        "client",
        "index.html"
      );

      // always reload the index.html file from disk incase it changes
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e as Error);
      next(e);
    }
  });
}

export function serveStatic(app: Express) {
  const distPath =
    process.env.NODE_ENV === "development"
      ? path.resolve(import.meta.dirname, "../..", "dist", "public")
      : path.resolve(import.meta.dirname, "public");
  if (!fs.existsSync(distPath)) {
    console.error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }

  app.get("/index.html", (req, res) => res.redirect(301, "/" + req.originalUrl.slice(req.path.length)));
  app.use(express.static(distPath, { index: false }));
  app.get("*", async (req, res, next) => {
    // Keep missing API and asset requests from becoming indexable HTML.
    if (/^\/(?:api|assets|icons|manus-storage|\.well-known)(?:\/|$)/.test(req.path) || /\.[a-z0-9]+$/i.test(req.path)) {
      res.status(404).set("X-Robots-Tag", "noindex").type("text/plain").send("Not found");
      return;
    }
    try {
      const normalized = req.path.replace(/\/+$/, "") || "/";
      if (normalized !== req.path) { res.redirect(301, normalized + req.originalUrl.slice(req.path.length)); return; }
      const result = await resolvePage(normalized);
      const template = await fs.promises.readFile(path.join(distPath, "index.html"), "utf8");
      if (!result.meta.index) res.set("X-Robots-Tag", "noindex, follow");
      if (result.status === 503) res.set("Retry-After", "300");
      res.status(result.status).type("html").set("Cache-Control", "no-cache").send(renderSeoHtml(template, result.meta, result.body));
    } catch (error) { next(error); }
  });
}
