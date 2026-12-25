import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite");
import { drizzle } from "drizzle-orm/mysql2";
import { getDb } from "./db";
import { getPublishedArticles } from "./publicArticles";

vi.mock("./db", () => ({ getDb: vi.fn() }));

let database: any;
beforeEach(() => {
  database = new DatabaseSync(":memory:");
  database.exec(`CREATE TABLE articles (id INTEGER, slug TEXT, title TEXT, excerpt TEXT,
    content TEXT, img TEXT, audioSrc TEXT, category TEXT, date TEXT, readTime TEXT,
    published INTEGER, sortOrder INTEGER, createdAt TEXT)`);
  const insert = database.prepare("INSERT INTO articles VALUES (?, ?, ?, NULL, ?, NULL, NULL, 'פרקים בתניא', '25 בדצמבר 2026', NULL, ?, 0, ?)");
  insert.run(1, "perek-22-tanya", "פרק כב", "older chapter", 1, "2026-06-29");
  insert.run(2, "perek-23-tanya", "פרק כג", "new chapter", 1, "2026-12-25");
  insert.run(3, "private-draft", "Hidden title", "Private content", 0, "2026-12-25");
  // Execute the real Drizzle-generated SELECT/WHERE in an isolated SQL database.
  const db = {
    select: (fields: any) => ({ from: (table: any) => ({ where: (predicate: any) => ({
      orderBy: (...order: any[]) => {
        const query = drizzle.mock().select(fields).from(table).where(predicate).orderBy(...order).toSQL();
        return Promise.resolve(database.prepare(query.sql).all(...query.params as any[]));
      },
    }) }) }),
  };
  vi.mocked(getDb).mockResolvedValue(db as any);
});

describe("published article catalog", () => {
  it("includes a newly published chapter without editing a static array", async () => {
    const rows = await getPublishedArticles();
    expect(rows.map(r => r.slug)).toEqual(["perek-23-tanya", "perek-22-tanya"]);
  });
  it("does not return draft titles or content", async () => {
    expect(JSON.stringify(await getPublishedArticles())).not.toContain("Private");
    expect(await getPublishedArticles("private-draft")).toEqual([]);
  });
  it("uses the requested slug and handles unknown articles", async () => {
    expect((await getPublishedArticles("perek-23-tanya"))[0].content).toBe("new chapter");
    expect(await getPublishedArticles("unknown")).toEqual([]);
    expect(await getPublishedArticles("' OR 1=1 --")).toEqual([]);
  });
  it("honors edits, hiding and deletion without restoring static records", async () => {
    database.exec("UPDATE articles SET title='Updated title' WHERE id=2");
    expect((await getPublishedArticles("perek-23-tanya"))[0].title).toBe("Updated title");
    database.exec("UPDATE articles SET published=0 WHERE id=2");
    expect(await getPublishedArticles("perek-23-tanya")).toEqual([]);
    database.exec("DELETE FROM articles");
    expect(await getPublishedArticles()).toEqual([]);
  });
  it("normalizes nullable presentation fields and omits internal metadata", async () => {
    const [row] = await getPublishedArticles();
    expect(row.excerpt).toBe("");
    expect(row).not.toHaveProperty("id");
    expect(row).not.toHaveProperty("published");
  });
  it("fails closed when the database is unavailable", async () => {
    vi.mocked(getDb).mockResolvedValue(null);
    await expect(getPublishedArticles()).rejects.toMatchObject({ code: "SERVICE_UNAVAILABLE" });
  });
});
