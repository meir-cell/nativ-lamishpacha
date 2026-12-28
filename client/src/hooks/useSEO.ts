import { useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { SEO_ORIGIN, pageSeo, structuredData, type SeoMeta } from "@shared/seo";

export function applySeo(meta: SeoMeta) {
  const setMeta = (name: string, content: string, property = false) => {
    const attr = property ? "property" : "name";
    let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
    if (!el) { el = document.createElement("meta"); el.setAttribute(attr, name); document.head.appendChild(el); }
    el.content = content;
  };
  document.title = meta.title;
  setMeta("description", meta.description);
  setMeta("robots", meta.index ? "index, follow, max-image-preview:large" : "noindex, follow");
  document.head.querySelector('meta[name="keywords"]')?.remove();
  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  let schema = document.head.querySelector<HTMLScriptElement>('script[type="application/ld+json"]');
  if (!meta.index) {
    canonical?.remove(); schema?.remove();
    document.head.querySelectorAll('meta[property^="og:"], meta[name^="twitter:"]').forEach(el => el.remove());
    return;
  }
  if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
  canonical.href = SEO_ORIGIN + meta.path;
  for (const [key, value] of Object.entries({ title: meta.ogTitle, description: meta.ogDescription, image: meta.image, url: canonical.href, type: meta.type, locale: "he_IL", site_name: "נתיב למשפחה" })) setMeta("og:" + key, value, true);
  for (const [key, value] of Object.entries({ card: "summary_large_image", title: meta.ogTitle, description: meta.ogDescription, image: meta.image })) setMeta("twitter:" + key, value);
  if (!schema) { schema = document.createElement("script"); schema.type = "application/ld+json"; document.head.appendChild(schema); }
  schema.textContent = JSON.stringify(structuredData(meta));
}

/** Same canonical metadata as the server. Pending detail pages keep their server
 * metadata rather than briefly replacing it with the article catalog metadata. */
export function useSEO(pageKey: string, detail?: SeoMeta | null, pending = false) {
  const { data: page } = trpc.adminSeo.getByPage.useQuery({ pageKey }, { staleTime: 5 * 60 * 1000, enabled: !detail && !pending });
  useEffect(() => {
    if (pending) return;
    applySeo(detail || pageSeo(pageKey, page));
  }, [page, pageKey, detail, pending]);
}
