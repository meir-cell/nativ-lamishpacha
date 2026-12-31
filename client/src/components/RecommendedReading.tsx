import { trpc } from "@/lib/trpc";
import type { ReadingPage } from "@shared/seoContent";

export function RecommendedReading({ page }: { page: ReadingPage }) {
  const { data } = trpc.publicArticles.reading.useQuery({ page }, { staleTime: 5 * 60 * 1000 });
  if (!data?.length) return null;
  return (
    <section className="py-12" style={{ background: "var(--brand-cream)" }} dir="rtl">
      <div className="container mx-auto px-4 max-w-4xl">
        <h2 className="text-2xl font-bold mb-5" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>מאמרים מומלצים לקריאה</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.map(article => (
            <li key={article.slug} className="rounded-xl border bg-white p-4">
              <a href={`/articles/${encodeURIComponent(article.slug)}`} className="font-semibold underline underline-offset-4" style={{ color: "var(--brand-dark)" }}>{article.title}</a>
              {article.excerpt && <p className="text-sm leading-relaxed mt-2" style={{ color: "#4A3728" }}>{article.excerpt}</p>}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
