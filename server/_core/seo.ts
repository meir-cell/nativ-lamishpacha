import type { Express, Request } from "express";
import { eq } from "drizzle-orm";
import { seoSettings } from "../../drizzle/schema";
import { getDb } from "../db";
import { getPublishedArticles, getPublishedArticleCatalog as catalog } from "../publicArticles";
import { BOOKS, relatedBooks, type BookOGData } from "../../shared/books-data";
import { faqSections, relatedArticles, serviceContent, readingSlugs, recommendedReading, articleFurtherReading, type ReadingPage } from "../../shared/seoContent";
import { SEO_ORIGIN, SEO_PAGES, pageSeo, detailSeo, canonicalUrl, preferredArticleSlug, isPrivatePage, structuredData, type SeoMeta } from "../../shared/seo";

export const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
const link = (url: string, label: string) => `<a href="${escapeHtml(url)}">${escapeHtml(label)}</a>`;
const pathFor = (kind: "articles" | "books", slug: string) => `/${kind}/${encodeURIComponent(slug)}`;
const navigation = () => `<nav aria-label="ניווט באתר"><ul>${SEO_PAGES.map(p => `<li>${link(p.path, p.label)}</li>`).join("")}</ul></nav>`;
const contact = '<p>ליצירת קשר: <a href="tel:0542111288">054-211-1288</a> · <a href="/#contact">טופס פנייה</a></p>';
type CatalogArticle = Awaited<ReturnType<typeof catalog>>[number];
const articleList = (rows: CatalogArticle[]) => `<ul>${rows.map(a => `<li>${link(pathFor("articles", a.slug), a.title)}${a.excerpt ? `<p>${escapeHtml(a.excerpt)}</p>` : ""}</li>`).join("")}</ul>`;
const bookList = (books: readonly BookOGData[] = BOOKS) => `<ul>${books.map(b => `<li>${link(pathFor("books", b.slug), b.title)}<p>${escapeHtml(b.subtitle)} · ${escapeHtml(b.category)} · ${b.pages} עמודים</p></li>`).join("")}</ul>`;
// Plain, escaped content from the same published article shown in the interactive client.
// Never render arbitrary author HTML or execute embedded scripts.
const articleText = (content: string) => content.split(/\r?\n/).filter(line => line.trim()).map(line => {
  const heading = line.match(/^#{1,6}\s+(.+)/);
  const text = (heading?.[1] || line).replace(/\*\*|__/g, "");
  return heading ? `<h2>${escapeHtml(text)}</h2>` : `<p>${escapeHtml(text)}</p>`;
}).join("");

export function canonicalRedirect(req: Request): string | null {
  const host = (req.headers.host || "").split(":")[0].toLowerCase();
  const aliases = ["nativ-lamishpacha.com", "www.nativ-lamishpacha.com", "www.nativ-mishpacha.co.il", "nativ-lamishpacha-production.up.railway.app"];
  if (!["GET", "HEAD"].includes(req.method)) return null;
  // An indexed legacy WordPress homepage was /?page_id=1585. Redirect precisely
  // that known homepage in one hop; preserve attribution parameters.
  if ((host === new URL(SEO_ORIGIN).hostname || aliases.includes(host)) && req.path === "/") {
    const old = new URL(req.originalUrl, SEO_ORIGIN);
    if (old.searchParams.get("page_id") === "1585") {
      if (old.searchParams.size === 1) return SEO_ORIGIN + "/";
      old.searchParams.delete("page_id");
      return SEO_ORIGIN + "/" + old.search;
    }
  }
  if (!aliases.includes(host)) return null;
  // Do not migrate active sessions, payment callbacks, health checks or integrations.
  if (isPrivatePage(req.path) || /^\/(?:api|\.well-known|health|healthz|manus-storage|assets|icons)(?:\/|$)/.test(req.path)) return null;
  if (req.path !== "/" && /\.[a-z0-9]+$/i.test(req.path) && !["/sitemap.xml", "/robots.txt"].includes(req.path)) return null;
  return SEO_ORIGIN + (req.originalUrl.startsWith("/") ? req.originalUrl : "/");
}

export function registerSeoRoutes(app: Express) {
  app.get("/robots.txt", (_req, res) => {
    res.type("text/plain").set("Cache-Control", "public, max-age=3600").send(`User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SEO_ORIGIN}/sitemap.xml\n`);
  });
  app.get("/sitemap.xml", async (_req, res) => {
    try {
      const rows = await catalog();
      const entries = [
        ...SEO_PAGES.map(p => ({ path: p.path as string, modified: "" })),
        ...BOOKS.map(b => ({ path: pathFor("books", b.slug), modified: "" })),
        ...rows.filter(a => preferredArticleSlug(a.slug, rows) === a.slug).map(a => ({ path: pathFor("articles", a.slug), modified: a.updatedAt instanceof Date && Number.isFinite(a.updatedAt.getTime()) ? a.updatedAt.toISOString() : "" })),
      ];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.map(e => `  <url><loc>${escapeHtml(SEO_ORIGIN + e.path)}</loc>${e.modified ? `<lastmod>${e.modified}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>`;
      res.type("application/xml").set("Cache-Control", "public, max-age=300").send(xml);
    } catch { res.status(503).type("text/plain").set("Retry-After", "300").send("Sitemap temporarily unavailable"); }
  });
}

export function renderSeoHtml(template: string, meta: SeoMeta, body: string) {
  const tag = (name: string, value: string, property = false) => `<meta ${property ? "property" : "name"}="${name}" content="${escapeHtml(value)}" />`;
  const tags = [
    `<title>${escapeHtml(meta.title)}</title>`, tag("description", meta.description),
    tag("robots", meta.index ? "index, follow, max-image-preview:large" : "noindex, follow"),
    ...(meta.index ? [
      `<link rel="canonical" href="${escapeHtml(canonicalUrl(meta))}" />`,
      tag("og:title", meta.ogTitle, true), tag("og:description", meta.ogDescription, true),
      tag("og:type", meta.type, true), tag("og:url", canonicalUrl(meta), true), tag("og:image", meta.image, true),
      tag("og:locale", "he_IL", true), tag("og:site_name", "נתיב למשפחה", true),
      tag("twitter:card", "summary_large_image"), tag("twitter:title", meta.ogTitle), tag("twitter:description", meta.ogDescription), tag("twitter:image", meta.image),
      '<script type="application/ld+json">' + JSON.stringify(structuredData(meta)).replace(/</g, "\\u003c") + "</script>",
    ] : []),
  ];
  if (meta.path === "/") tags.push('<link rel="preload" as="image" href="/images/family-consultation.webp" fetchpriority="high" />');
  return template.replace(/<title>[\s\S]*?<\/title>/i, "")
    .replace(/<meta\s+(?:name|property)="(?:description|keywords|robots|og:[^"]+|twitter:[^"]+)"[^>]*>/gi, "")
    .replace(/<\/head>/i, () => tags.join("\n") + "\n</head>")
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}

export async function resolvePage(path: string): Promise<{ meta: SeoMeta; status: number; body: string }> {
  let status = 200;
  let meta = pageSeo("");
  let extra = "";
  const page = SEO_PAGES.find(p => p.path === path);
  try {
    if (page) {
      let override;
      try {
        const db = await getDb();
        if (db) [override] = await db.select().from(seoSettings).where(eq(seoSettings.pageKey, page.key));
      } catch { /* Published defaults keep static pages available if settings fail. */ }
      meta = pageSeo(page.key, override);
      if (page.key === "articles") extra = articleList(await catalog());
      if (page.key === "books") extra = bookList();
      if (page.key === "faq") extra = faqSections.map(section => `<section><h2>${escapeHtml(section.title)}</h2>${section.items.map(faq => `<h3>${escapeHtml(faq.q)}</h3><p>${escapeHtml(faq.a)}</p>`).join("")}</section>`).join("");
      const service = serviceContent[page.key];
      if (service) {
        const list = (items: string[]) => `<ul>${items.map(item => `<li>${escapeHtml(item)}</li>`).join("")}</ul>`;
        extra = `<section><h2>${escapeHtml(service.heading)}</h2><p>${escapeHtml(service.description)}</p><h2>נושאים שבהם ניתן לסייע</h2>${list(service.topics)}<h2>שלבי התהליך</h2>${list(service.steps)}<p>${link("/faq", "שאלות נפוצות")} · ${link("/#contact", "פגישת ייעוץ ראשונית ללא עלות")}</p></section>`;
      }
      if (Object.hasOwn(readingSlugs, page.key)) {
        try {
          const reading = recommendedReading(await catalog(), page.key as ReadingPage);
          if (reading.length) extra += `<section><h2>מאמרים מומלצים לקריאה</h2>${articleList(reading)}</section>`;
        } catch { /* A temporary catalog outage must not take service pages offline. */ }
      }
      if (page.key === "home") { extra = '<section><h2>השירותים שלנו</h2><ul>' + SEO_PAGES.filter(p => ["tipul-zugi", "gishur", "yiutz-mishpati"].includes(p.key)).map(p => '<li>' + link(p.path, p.label) + '<p>' + escapeHtml(p.description) + '</p></li>').join("") + '</ul><h2>מרכזי פגישות</h2><ul><li>ירושלים — רחוב בית הדפוס 30</li><li>פתח תקווה — רחוב ז׳בוטינסקי 100</li><li>באר שבע — רחוב האבות 64</li></ul></section>';
        // Match the homepage's public about and article sections.
        extra += '<section><h2>אודות מאיר שמעון עשור</h2><p>ליווי יחידים, זוגות ומשפחות בהתמודדות עם סכסוכים ואתגרי חיים מורכבים, בשילוב ידע משפטי והלכתי וכלים מעולם הטיפול והגישור.</p><p>' + link("/#contact", "פגישת ייעוץ ראשונית ללא עלות וללא התחייבות") + '</p></section>';
        try {
          const recent = (await catalog()).slice(0, 6);
          if (recent.length) extra += '<section><h2>מאמרים מקצועיים</h2>' + articleList(recent) + '<p>' + link("/articles", "לכל המאמרים") + '</p></section>';
        } catch { /* Keep the homepage available during a catalog outage. */ }
      }
    } else if (/^\/articles\/[^/]+$/.test(path)) {
      const slug = decodeURIComponent(path.slice("/articles/".length));
      const [article] = await getPublishedArticles(slug);
      if (article) {
        meta = detailSeo("article", { slug, title: article.title, description: article.excerpt || article.content.replace(/\s+/g, " ").slice(0, 150), image: article.img });
        extra = `<article>${articleText(article.content)}</article><p>${link("/articles", "כל המאמרים")}</p>`;
        try {
          const rows = await catalog();
          const canonicalSlug = preferredArticleSlug(slug, rows);
          if (canonicalSlug !== slug) meta.canonicalPath = pathFor("articles", canonicalSlug);
          const related = relatedArticles(rows, article);
          if (related.length) extra += `<section><h2>מאמרים נוספים בנושא</h2>${articleList(related)}</section>`;
        } catch { /* Related links are optional; the article itself remains available. */ }
        const further = articleFurtherReading(article);
        if (further.length) extra += `<section><h2>מידע נוסף</h2><ul>${further.map(item => `<li>${link(item.path, item.label)}</li>`).join("")}</ul></section>`;
      } else status = 404;
    } else if (/^\/books\/[^/]+$/.test(path)) {
      const book = BOOKS.find(b => b.slug === decodeURIComponent(path.slice("/books/".length)));
      if (book) {
        meta = detailSeo("book", { slug: book.slug, title: book.title, description: book.description, image: "/og-book-image/" + book.slug + ".jpg" });
        extra = `<section><h2>${escapeHtml(book.subtitle)}</h2><p>${escapeHtml(book.category)} · ${book.pages} עמודים</p><p>${link(book.pdfUrl, "הורדת הספר בקובץ PDF")}</p></section><section><h2>ספרים נוספים לקריאה</h2>${bookList(relatedBooks(book))}</section><p>${link("/books", "כל הספרים")}</p>`;
      } else status = 404;
    } else if (isPrivatePage(path)) {
      return { meta, status: 200, body: "" };
    } else status = 404;
  } catch (error) {
    status = error instanceof URIError ? 404 : 503;
  }
  if (status !== 200) {
    meta = { ...pageSeo(""), title: status === 404 ? "העמוד לא נמצא | נתיב למשפחה" : "העמוד אינו זמין כעת | נתיב למשפחה" };
    return { meta, status, body: `<main><h1>${escapeHtml(meta.title)}</h1><p>${link("/", "חזרה לדף הבית")}</p></main>` };
  }
  const body = `<main style="max-width:60rem;margin:2rem auto;padding:1rem"><h1>${escapeHtml(meta.label)}</h1><p>${escapeHtml(meta.description)}</p>${extra}${navigation()}${contact}</main>`;
  return { meta, status, body };
}
