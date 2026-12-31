// The canonical public origin is independent of the incoming Host header.
export const SEO_ORIGIN = "https://nativ-mishpacha.co.il";
export const SEO_IMAGE = SEO_ORIGIN + "/icons/nativ-512.png";
export const SEO_PAGES = [
  { key: "home", path: "/", label: "נתיב למשפחה", title: "נתיב למשפחה | מאיר שמעון עשור – טיפול זוגי וגישור", description: "טיפול זוגי, גישור טיפולי וייעוץ משפטי בבתי הדין הרבניים עם מאיר שמעון עשור. ליווי בצמתי החיים המשפחתיים בירושלים, פתח תקווה ובאר שבע." },
  { key: "tipul-zugi", path: "/tipul-zugi", label: "טיפול זוגי", title: "טיפול זוגי וייעוץ זוגי | מאיר שמעון עשור – נתיב למשפחה", description: "טיפול זוגי לשיפור התקשורת, חיזוק האמון והתמודדות עם משברים בזוגיות. מרחב לשיח מכבד ולבניית כלים מעשיים לחיי המשפחה." },
  { key: "gishur", path: "/gishur", label: "גישור טיפולי", title: "גישור זוגי ומשפחתי | גישור טיפולי – נתיב למשפחה", description: "גישור טיפולי לזוגות ולמשפחות במחלוקת. זיהוי האינטרסים, שיח מכבד ובניית הסכמות מעשיות עם מאיר שמעון עשור." },
  { key: "yiutz-mishpati", path: "/yiutz-mishpati", label: "ייעוץ משפטי בבתי הדין הרבניים", title: "ייעוץ וייצוג בבתי הדין הרבניים | מאיר שמעון עשור", description: "ליווי בנושאי גירושין, כתובה, מזונות, הסדרי שהות, חלוקת רכוש ושלום בית בבתי הדין הרבניים. מידע על השירותים ויצירת קשר." },
  { key: "articles", path: "/articles", label: "מאמרים מקצועיים", title: "מאמרים על זוגיות, גישור וגירושין | נתיב למשפחה", description: "מאמרים מקצועיים מאת מאיר שמעון עשור על חיי משפחה, זוגיות, גישור, בתי הדין הרבניים ופסיכולוגיה יהודית. לקריאה באתר." },
  { key: "books", path: "/books", label: "ספרים ומחקרים", title: "ספרים ומחקרים להורדה | מאיר שמעון עשור", description: "ספרים ומחקרים בנושאי ייעוץ משפחתי, פסיכולוגיה יהודית ואמונה, בעריכת ובכתיבת מאיר שמעון עשור. לקריאה ולהורדה ללא תשלום." },
  { key: "faq", path: "/faq", label: "שאלות נפוצות", title: "שאלות נפוצות על טיפול זוגי וגישור | נתיב למשפחה", description: "תשובות לשאלות על טיפול זוגי, גישור טיפולי וייעוץ משפטי בבתי הדין הרבניים. מידע שיעזור להכיר את השירותים ודרכי הפנייה." },
  { key: "nlp", path: "/nlp", label: "קורס NLP Practitioner", title: "קורס NLP Practitioner | נתיב למשפחה", description: "מידע על קורס NLP Practitioner: כלים לתקשורת, שינוי דפוסי חשיבה ופיתוח אישי. פרטי הקורס והרשמה באתר נתיב למשפחה." },
  { key: "accessibility", path: "/accessibility", label: "הצהרת נגישות", title: "הצהרת נגישות | נתיב למשפחה", description: "הצהרת הנגישות של אתר נתיב למשפחה ודרכי יצירת קשר בנושא נגישות." },
] as const;

export type SeoOverride = { metaTitle?: string | null; metaDescription?: string | null; ogTitle?: string | null; ogDescription?: string | null; ogImage?: string | null };
export type SeoMeta = { path: string; canonicalPath?: string; label: string; title: string; description: string; image: string; ogTitle: string; ogDescription: string; index: boolean; type: "website" | "article" | "book" };
export const absoluteImage = (value?: string | null) => {
  try {
    const url = new URL(value || SEO_IMAGE, SEO_ORIGIN);
    if (["nativ-lamishpacha.com", "www.nativ-lamishpacha.com"].includes(url.hostname)) return SEO_ORIGIN + url.pathname + url.search;
    return url.protocol === "https:" ? url.href : SEO_IMAGE;
  } catch { return SEO_IMAGE; }
};
export function pageSeo(key: string, override?: SeoOverride | null): SeoMeta {
  const page = SEO_PAGES.find(p => p.key === key);
  // A stored legacy title advertised the services themselves as free; the
  // published page offers only a free initial consultation. Preserve other custom titles.
  const storedTitle = override?.metaTitle?.trim();
  const title = key === "home" && storedTitle === "מאיר שמעון עשור: טיפול זוגי, גישור וייעוץ רבני - חינם"
    ? "מאיר שמעון עשור | טיפול זוגי, גישור וייעוץ רבני"
    : storedTitle || page?.title || "נתיב למשפחה";
  const description = override?.metaDescription?.trim() || page?.description || "";
  return { path: page?.path || "", label: page?.label || "נתיב למשפחה", title, description, image: absoluteImage(override?.ogImage), ogTitle: override?.ogTitle?.trim() || title, ogDescription: override?.ogDescription?.trim() || description, index: !!page, type: "website" };
}
// Keep the author's alternate edition accessible, while consolidating search
// signals on the fuller article Google already selected. Do not canonicalize
// to an unpublished or removed target.
const preferredArticles: Readonly<Record<string, string>> = {
  "gishur-min-hatorah-2": "gishur-min-hatorah",
};
export function preferredArticleSlug(slug: string, published: readonly { slug: string }[]): string {
  const primary = Object.hasOwn(preferredArticles, slug) ? preferredArticles[slug] : undefined;
  return primary && published.some(article => article.slug === primary) ? primary : slug;
}
export function canonicalUrl(meta: SeoMeta): string {
  return SEO_ORIGIN + (meta.canonicalPath || meta.path);
}
export function detailSeo(kind: "article" | "book", data: { slug: string; title: string; description: string; image?: string; canonicalSlug?: string }): SeoMeta {
  const title = data.title + " | נתיב למשפחה";
  return { path: "/" + (kind === "article" ? "articles" : "books") + "/" + encodeURIComponent(data.slug), ...(kind === "article" && data.canonicalSlug && data.canonicalSlug !== data.slug ? { canonicalPath: "/articles/" + encodeURIComponent(data.canonicalSlug) } : {}), label: data.title, title, description: data.description, image: absoluteImage(data.image), ogTitle: title, ogDescription: data.description, index: true, type: kind };
}
export const isPrivatePage = (path: string) => /^\/(?:admin(?:\/|$)|payment(?:[-/]|$)|nlp\/(?:admin(?:\/|$)|chat(?:\/|$)|forgot-password(?:\/|$)|reset-password(?:\/|$)|unsubscribe(?:\/|$)|terms(?:\/|$)|accessibility(?:\/|$)))/.test(path);

export function structuredData(meta: SeoMeta) {
  const url = SEO_ORIGIN + meta.path;
  const person = SEO_ORIGIN + "/#person", site = SEO_ORIGIN + "/#website", org = SEO_ORIGIN + "/#organization";
  const graph: Record<string, unknown>[] = [
    { "@type": "Person", "@id": person, name: "מאיר שמעון עשור", url: SEO_ORIGIN + "/", jobTitle: "מטפל זוגי, מגשר טיפולי ויועץ משפטי בבתי הדין הרבניים" },
    { "@type": "Organization", "@id": org, name: "נתיב למשפחה", url: SEO_ORIGIN + "/", telephone: "+972-54-211-1288", logo: SEO_ORIGIN + "/icons/nativ-512.png", areaServed: ["ירושלים", "פתח תקווה", "באר שבע"].map(name => ({ "@type": "City", name })),
      location: [
        { city: "ירושלים", street: "בית הדפוס 30" },
        { city: "פתח תקווה", street: "ז׳בוטינסקי 100" },
        { city: "באר שבע", street: "האבות 64" },
      ].map(({ city, street }) => ({ "@type": "Place", name: "מרכז נתיב למשפחה – " + city, address: { "@type": "PostalAddress", streetAddress: street, addressLocality: city, addressCountry: "IL" } })) },
    { "@type": "WebSite", "@id": site, name: "נתיב למשפחה", url: SEO_ORIGIN + "/", inLanguage: "he", publisher: { "@id": org } },
    { "@type": "WebPage", "@id": url + "#webpage", url, name: meta.title, description: meta.description, inLanguage: "he", isPartOf: { "@id": site } },
  ];
  if (meta.path !== "/") {
    const items = [{ name: "דף הבית", item: SEO_ORIGIN + "/" }];
    if (meta.type === "article") items.push({ name: "מאמרים", item: SEO_ORIGIN + "/articles" });
    if (meta.type === "book") items.push({ name: "ספרים", item: SEO_ORIGIN + "/books" });
    items.push({ name: meta.label, item: url });
    graph.push({ "@type": "BreadcrumbList", itemListElement: items.map((item, i) => ({ "@type": "ListItem", position: i + 1, ...item })) });
  }
  if (["/tipul-zugi", "/gishur", "/yiutz-mishpati"].includes(meta.path)) graph.push({ "@type": "Service", name: meta.label, serviceType: meta.label, description: meta.description, url, provider: { "@id": org } });
  if (meta.type === "article") graph.push({ "@type": "Article", headline: meta.label, description: meta.description, image: meta.image, mainEntityOfPage: { "@id": url + "#webpage" }, publisher: { "@id": org }, inLanguage: "he" });
  if (meta.type === "book") graph.push({ "@type": "Book", name: meta.label, description: meta.description, image: meta.image, url, inLanguage: "he" });
  return { "@context": "https://schema.org", "@graph": graph };
}

