import { normalizeImportedMarkdown } from "../shared/importedMarkdown";
import { and, desc, eq } from "drizzle-orm";
import { TRPCError } from "@trpc/server";
import { articles } from "../drizzle/schema";
import { getDb } from "./db";

// Return published content only. No legacy/static fallback: an empty catalog or
// a hidden/deleted article must stay empty/hidden for readers and link previews.
export async function getPublishedArticles(slug?: string) {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Articles are temporarily unavailable" });
  const rows = await db.select({
    slug: articles.slug, title: articles.title, excerpt: articles.excerpt,
    content: articles.content, img: articles.img, audioSrc: articles.audioSrc,
    category: articles.category, date: articles.date, readTime: articles.readTime,
  }).from(articles).where(slug === undefined
    ? eq(articles.published, 1)
    : and(eq(articles.published, 1), eq(articles.slug, slug)))
    .orderBy(desc(articles.sortOrder), desc(articles.createdAt));
  return rows.map(row => ({
    slug: row.slug, title: row.title, excerpt: row.excerpt ?? "",
    content: row.slug === "perek-23-tanya" ? normalizeImportedMarkdown(row.content ?? "") : row.content ?? "", img: row.img ?? "", audioSrc: row.audioSrc ?? "",
    category: row.category ?? "", date: row.date ?? "", readTime: row.readTime ?? "", href: "",
  }));
}

// Lightweight, published-only listing for navigation and search metadata.
export async function getPublishedArticleCatalog() {
  const db = await getDb();
  if (!db) throw new TRPCError({ code: "SERVICE_UNAVAILABLE", message: "Article catalog unavailable" });
  return db.select({
    slug: articles.slug, title: articles.title, excerpt: articles.excerpt,
    updatedAt: articles.updatedAt, category: articles.category,
  }).from(articles).where(eq(articles.published, 1)).orderBy(desc(articles.sortOrder), desc(articles.createdAt));
}
