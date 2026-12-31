import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Request } from "express";
import express from "express";
import { createRequire } from "node:module";
import { drizzle } from "drizzle-orm/mysql2";
import { getDb } from "./db";
import { canonicalRedirect, registerSeoRoutes, renderSeoHtml, resolvePage } from "./_core/seo";
import { relatedArticles } from "../shared/seoContent";
import { SEO_ORIGIN, SEO_PAGES, pageSeo, detailSeo, canonicalUrl, preferredArticleSlug } from "../shared/seo";

vi.mock("./db", () => ({ getDb: vi.fn() }));
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");
const template = '<html><head><title>Old</title><meta name="description" content="old" /></head><body><div id="root"></div></body></html>';

beforeEach(() => {
  const db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE articles (slug TEXT, title TEXT, excerpt TEXT, content TEXT, img TEXT, audioSrc TEXT, category TEXT, date TEXT, readTime TEXT, published INTEGER, sortOrder INTEGER, createdAt TEXT, updatedAt TEXT);
    INSERT INTO articles VALUES ('public-article','מאמר ציבורי','תקציר','## כותרת\nתוכן המאמר <script>alert(1)</script>',NULL,NULL,'גישור',NULL,NULL,1,0,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('related-article','מאמר קשור','תקציר','תוכן נוסף',NULL,NULL,'גישור',NULL,NULL,1,0,'2026-12-02','2026-12-26');
    INSERT INTO articles VALUES ('hidden-article','PRIVATE','PRIVATE','PRIVATE',NULL,NULL,NULL,NULL,NULL,0,0,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('gishur-min-hatorah','מאמר גישור ראשי','תקציר','תוכן מרכזי',NULL,NULL,'גישור ויישוב סכסוכים',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('gishur-min-hatorah-2','גרסה נוספת','תקציר','תוכן נוסף לקוראים',NULL,NULL,'גישור ויישוב סכסוכים',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('hasiyon-hagishur','חיסיון הגישור','תקציר','סודיות',NULL,NULL,'גישור ויישוב סכסוכים',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('halich-gerushin-brabanut','הליך גירושין','תקציר','הליך רבני',NULL,NULL,'משפטיים',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('cbt-yahadut-chassidut','CBT ויהדות','תקציר','היבטים טיפוליים',NULL,NULL,'פסיכולוגיה יהודית',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('gishot-produktiviot','DRAFT','תקציר','DRAFT',NULL,NULL,'גישור ויישוב סכסוכים',NULL,NULL,0,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('perek-22-tanya','פרק כב','תקציר','תוכן',NULL,NULL,'תניא',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('perek-23-tanya','פרק כג','תקציר','תוכן',NULL,NULL,'תניא',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('perek-24-tanya','פרק כד','תקציר','תוכן',NULL,NULL,'תניא',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    INSERT INTO articles VALUES ('perek-26-tanya','פרק כו','תקציר','תוכן',NULL,NULL,'תניא',NULL,NULL,1,-1,'2026-12-01','2026-12-25');
    CREATE TABLE seo_settings (id INTEGER, pageKey TEXT,pageLabel TEXT,metaTitle TEXT,metaDescription TEXT,ogTitle TEXT,ogDescription TEXT,ogImage TEXT,keywords TEXT,canonical TEXT,updatedAt TEXT);`);
  const mock = { select: (fields?: any) => ({ from: (table: any) => ({ where: (predicate: any) => {
    const query = fields ? drizzle.mock().select(fields).from(table).where(predicate) : drizzle.mock().select().from(table).where(predicate);
    const rows = (q: any) => { const sql = q.toSQL(); return Promise.resolve(db.prepare(sql.sql).all(...sql.params as any[])); };
    return { then: (resolve: any, reject: any) => rows(query).then(resolve, reject), orderBy: (...order: any[]) => rows(query.orderBy(...order)) };
  } }) }) };
  vi.mocked(getDb).mockResolvedValue(mock as any);
});
describe("SEO public endpoints", () => {
  const request = (host: string, path: string, method = "GET", originalUrl = path) => ({ headers: { host }, path, method, originalUrl } as Request);
  it("redirects public aliases without losing URL queries, but never redirects integrations or active sessions", () => {
    for (const host of ["nativ-lamishpacha.com", "www.nativ-lamishpacha.com", "nativ-lamishpacha-production.up.railway.app"]) {
      expect(canonicalRedirect(request(host, "/gishur", "GET", "/gishur?utm_source=old"))).toBe(SEO_ORIGIN + "/gishur?utm_source=old");
      for (const path of ["/api/payment/create", "/payment-success", "/admin", "/nlp/reset-password", "/manus-storage/example.jpg", "/health"]) expect(canonicalRedirect(request(host, path))).toBeNull();
      expect(canonicalRedirect(request(host, "/gishur", "POST"))).toBeNull();
    }
    expect(canonicalRedirect(request("nativ-mishpacha.co.il", "/"))).toBeNull();
    expect(canonicalRedirect(request("nativ-lamishpacha.com", "/", "GET", "/?page_id=1585"))).toBe(SEO_ORIGIN + "/");
    expect(canonicalRedirect(request("nativ-mishpacha.co.il", "/", "GET", "/?page_id=1585&utm_source=old"))).toBe(SEO_ORIGIN + "/?utm_source=old");
  });
  it("clarifies the legacy home title without changing custom metadata for other pages", () => {
    expect(pageSeo("home", { metaTitle: "מאיר שמעון עשור: טיפול זוגי, גישור וייעוץ רבני - חינם" }).title).not.toContain("חינם");
    expect(pageSeo("home", { metaTitle: "כותרת מותאמת" }).title).toBe("כותרת מותאמת");
  });
  it("serves distinct metadata and valid canonical paths for all public pages", async () => {
    const titles = new Set<string>();
    for (const page of SEO_PAGES) {
      const result = await resolvePage(page.path);
      expect(result.status).toBe(200); expect(result.meta.index).toBe(true);
      const html = renderSeoHtml(template, result.meta, result.body);
      expect(html).toContain('href="' + SEO_ORIGIN + page.path + '"');
      expect(html).toContain("<h1>"); expect(html).toContain("application/ld+json");
      expect(html.match(/<title>/g)).toHaveLength(1);
      expect(html).not.toContain("hidden-article");
      titles.add(result.meta.title);
    }
    expect(titles.size).toBe(SEO_PAGES.length);
  });
  it("exposes useful service, homepage and FAQ content before JavaScript", async () => {
    expect((await resolvePage("/")).body).toContain("אודות מאיר שמעון עשור");
    expect((await resolvePage("/")).body).toContain("/articles/public-article");
    expect((await resolvePage("/tipul-zugi")).body).toContain("מיפוי הקשר והצרכים");
    expect((await resolvePage("/gishur")).body).toContain("גיבוש הסכמות");
    expect((await resolvePage("/yiutz-mishpati")).body).toContain("כתובה");
    expect((await resolvePage("/faq")).body).toContain("האם הפגישה הראשונה בתשלום?");
  });
  it("publishes article and book metadata and HTML, without exposing drafts or injecting scripts", async () => {
    const result = await resolvePage("/articles/public-article");
    expect(result.status).toBe(200);
    expect(result.body).toContain("תוכן המאמר");
    expect(result.body).toContain("/articles/related-article");
    expect(result.body).not.toContain("hidden-article");
    expect(result.body).toContain("&lt;script&gt;");
    expect(result.body).not.toContain("<script>");
    expect(result.meta.type).toBe("article");
    expect((await resolvePage("/articles/hidden-article")).status).toBe(404);
    expect((await resolvePage("/books/lihyot-metapel")).meta.type).toBe("book");
    expect((await resolvePage("/books/missing")).status).toBe(404);
    expect((await resolvePage("/does-not-exist")).status).toBe(404);
    expect((await resolvePage("/admin")).meta.index).toBe(false);
    expect(renderSeoHtml(template, detailSeo("article", { slug: "a", title: "</script><script>x", description: "x" }), "")).not.toContain("</script><script>x");
  });
  it("links published recommendations from the service pages and related content", async () => {
    expect((await resolvePage("/gishur")).body).toContain("/articles/hasiyon-hagishur");
    expect((await resolvePage("/gishur")).body).not.toContain("gishot-produktiviot");
    expect((await resolvePage("/tipul-zugi")).body).toContain("/articles/cbt-yahadut-chassidut");
    expect((await resolvePage("/yiutz-mishpati")).body).toContain("/articles/halich-gerushin-brabanut");
    expect((await resolvePage("/faq")).body).toContain("/articles/hasiyon-hagishur");
    expect((await resolvePage("/articles/hasiyon-hagishur")).body).toContain('href="/gishur"');
    const book = await resolvePage("/books/lihyot-metapel");
    expect(book.body).toContain('href="/manus-storage/lihyot-metapel_45f65e02.pdf"');
    expect(book.body).toContain("ספרים נוספים לקריאה");
    expect(book.body).toContain("/books/lalecet-bedarkav");
    const rows = [22, 23, 24, 26].map(n => ({ slug: "perek-" + n + "-tanya" }));
    expect(relatedArticles(rows, rows[1]).map(a => a.slug)).toEqual(["perek-22-tanya", "perek-24-tanya", "perek-26-tanya"]);
    const chapter = await resolvePage("/articles/perek-26-tanya");
    expect(chapter.body).toContain("/articles/perek-24-tanya");
    expect(chapter.body).toContain("/books/bati-legani");
  });
  it("preserves the alternate article, signals the preferred published canonical and safely falls back", async () => {
    const result = await resolvePage("/articles/gishur-min-hatorah-2");
    expect(result.status).toBe(200);
    expect(result.body).toContain("תוכן נוסף לקוראים");
    expect(result.meta.index).toBe(true);
    expect(canonicalUrl(result.meta)).toBe(SEO_ORIGIN + "/articles/gishur-min-hatorah");
    const html = renderSeoHtml(template, result.meta, result.body);
    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain('rel="canonical" href="' + SEO_ORIGIN + '/articles/gishur-min-hatorah"');
    expect(html).toContain('property="og:url" content="' + SEO_ORIGIN + '/articles/gishur-min-hatorah"');
    expect(preferredArticleSlug("gishur-min-hatorah-2", [{ slug: "gishur-min-hatorah-2" }])).toBe("gishur-min-hatorah-2");
    expect(preferredArticleSlug("constructor", [])).toBe("constructor");
  });
  it("returns 503 for unavailable dynamic content, retains static defaults", async () => {
    vi.mocked(getDb).mockResolvedValue(null);
    expect((await resolvePage("/articles/public-article")).status).toBe(503);
    expect((await resolvePage("/articles")).status).toBe(503);
    expect((await resolvePage("/gishur")).status).toBe(200);
  });
  it("serves real robots and XML containing published content only", async () => {
    const app = express(); registerSeoRoutes(app);
    const server = app.listen(0);
    try {
      const address = server.address() as { port: number }; const base = "http://127.0.0.1:" + address.port;
      const robots = await fetch(base + "/robots.txt");
      expect(robots.headers.get("content-type")).toContain("text/plain");
      expect(await robots.text()).toContain("Sitemap: " + SEO_ORIGIN + "/sitemap.xml");
      const sitemap = await fetch(base + "/sitemap.xml");
      expect(sitemap.headers.get("content-type")).toContain("xml");
      const xml = await sitemap.text();
      expect(xml).toContain(SEO_ORIGIN + "/articles/public-article");
      expect(xml).toContain(SEO_ORIGIN + "/articles/gishur-min-hatorah</loc>");
      expect(xml).not.toContain("/articles/gishur-min-hatorah-2");
      expect(xml).not.toContain("gishot-produktiviot");
      expect(xml).not.toContain("hidden-article"); expect(xml).not.toContain("/admin");
      expect(xml).toContain(SEO_ORIGIN + "/books/lihyot-metapel");
      vi.mocked(getDb).mockResolvedValue(null);
      expect((await fetch(base + "/sitemap.xml")).status).toBe(503);
    } finally { server.close(); }
  });
});
