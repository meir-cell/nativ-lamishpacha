// Public, reader-facing summaries of the existing service pages.
// Keep descriptions factual, without promises of outcomes or unverified credentials.
export const serviceContent: Record<string, { heading: string; description: string; topics: string[]; steps: string[] }> = {
  "tipul-zugi": {
    heading: "מהו טיפול זוגי?",
    description: "טיפול זוגי הוא מרחב לשיחה מקצועית על דפוסי תקשורת, צרכים, נקודות חוזק וקשיים בקשר. התהליך מותאם למטרות בני הזוג ומעניק מקום לעבודה מעשית על אמון, הקשבה ופתרון מחלוקות.",
    topics: ["שיפור תקשורת והקשבה", "משברי אמון וריחוק רגשי", "הורות משותפת", "מחלוקות כלכליות", "התמודדות עם שינויים בחיי המשפחה"],
    steps: ["פגישת היכרות", "מיפוי הקשר והצרכים", "עבודה מעשית", "בניית כלים להמשך"],
  },
  "gishur": {
    heading: "מהו גישור טיפולי?",
    description: "גישור טיפולי מסייע לבני זוג ולמשפחות לברר את הצרכים והאינטרסים של כל צד, לנהל שיח מכבד ולבחון אפשרויות מוסכמות לפתרון המחלוקת.",
    topics: ["גירושין בהסכמה", "חלוקת רכוש", "מזונות", "הסדרי שהות והורות", "מחלוקות משפחתיות וירושות"],
    steps: ["פגישת מידע ובדיקת התאמה", "מיפוי המחלוקת", "משא ומתן", "גיבוש הסכמות", "בחינת אישור ההסכם"],
  },
  "yiutz-mishpati": {
    heading: "ייעוץ וליווי בענייני בתי הדין הרבניים",
    description: "ליווי מקצועי בצמתי החיים המשפחתיים, תוך בחינת המצב, הצגת האפשרויות והתאמת מסלול הליווי לנסיבות האישיות.",
    topics: ["גירושין וגט", "כתובה", "מזונות וחלוקת רכוש", "הסדרי שהות", "הסכמי גירושין ושלום בית"],
    steps: ["פגישת ייעוץ ראשונית", "בחינת הסוגיות הרלוונטיות", "בניית דרך פעולה", "ליווי לאורך ההליך"],
  },
};
export const readingSlugs = {
  "tipul-zugi": ["shalom-bayit-beshituf-peula", "yeutz-zugi-trom-gerushin", "cbt-yahadut-chassidut", "gishur-keli-tipuli"],
  "gishur": ["shlavey-hagishur", "hasiyon-hagishur", "gishot-produktiviot", "gishur-min-hatorah", "girushin-bhaskhama"],
  "yiutz-mishpati": ["halich-gerushin-brabanut", "girushin-bhaskhama", "mezonot-zmaniyim", "gviyat-ketuba-mugzemet"],
  "faq": ["yeutz-zugi-trom-gerushin", "hasiyon-hagishur", "halich-gerushin-brabanut"],
} as const;
export type ReadingPage = keyof typeof readingSlugs;
export function recommendedReading<T extends { slug: string }>(rows: readonly T[], page: ReadingPage): T[] {
  return readingSlugs[page].flatMap(slug => {
    const article = rows.find(a => a.slug === slug);
    return article ? [article] : [];
  });
}

const articleConnections: Readonly<Record<string, readonly string[]>> = {
  "gishur-min-hatorah": ["gishur-min-hatorah-2", "gesher-hashalom", "shlavey-hagishur"],
  "gishur-min-hatorah-2": ["gishur-min-hatorah", "gesher-hashalom", "shlavey-hagishur"],
  "shlavey-hagishur": ["hasiyon-hagishur", "gishot-produktiviot", "avnei-derech-bagishur"],
  "girushin-bhaskhama": ["halich-gerushin-brabanut", "hasiyon-hagishur", "yeutz-zugi-trom-gerushin"],
  "shalom-bayit-beshituf-peula": ["yeutz-zugi-trom-gerushin", "cbt-yahadut-chassidut"],
  "tipul-moderni-chochmat-yahadut": ["cbt-yahadut-chassidut", "psych-yehudit-mekorot"],
  "psych-yehudit-mekorot": ["cbt-yahadut-chassidut", "gishoot-psych-yehudit"],
};
const chapterNumber = (slug: string) => Number(slug.match(/^perek-(\d+)-tanya$/)?.[1] ?? NaN);

export function relatedArticles<T extends { slug: string; category?: string | null }>(rows: readonly T[], article: { slug: string; category?: string | null }, limit = 3): T[] {
  const candidates = rows.filter(a => a.slug !== article.slug);
  const chapter = chapterNumber(article.slug);
  if (Number.isFinite(chapter)) {
    return candidates.filter(a => Number.isFinite(chapterNumber(a.slug)))
      .sort((a, b) => Math.abs(chapterNumber(a.slug) - chapter) - Math.abs(chapterNumber(b.slug) - chapter) || chapterNumber(a.slug) - chapterNumber(b.slug))
      .slice(0, limit);
  }
  const chosen = (Object.hasOwn(articleConnections, article.slug) ? articleConnections[article.slug] : []).flatMap(slug => {
    const candidate = candidates.find(a => a.slug === slug);
    return candidate ? [candidate] : [];
  });
  const remaining = article.category?.trim()
    ? candidates.filter(a => a.category === article.category && !chosen.some(c => c.slug === a.slug))
    : [];
  return [...chosen, ...remaining].slice(0, limit);
}

export function articleFurtherReading(article: { slug: string; category?: string | null }): { path: string; label: string }[] {
  if (Number.isFinite(chapterNumber(article.slug))) return [{ path: "/books/bati-legani", label: "מאמר באתי לגני — לימוד חסידות" }, { path: "/books", label: "ספרים ומחקרים נוספים" }];
  switch (article.category?.trim()) {
    case "גישור ויישוב סכסוכים": return [{ path: "/gishur", label: "מידע על שירות הגישור הטיפולי" }, { path: "/faq", label: "שאלות נפוצות על גישור" }];
    case "טיפול זוגי בנישואין": return [{ path: "/tipul-zugi", label: "מידע על טיפול זוגי" }, { path: "/faq", label: "שאלות נפוצות על טיפול זוגי" }];
    case "משפטיים":
    case "הלכתיים - בין בני זוג": return [{ path: "/yiutz-mishpati", label: "ייעוץ בענייני בתי הדין הרבניים" }, { path: "/faq", label: "שאלות נפוצות על השירות" }];
    case "פסיכולוגיה יהודית": return [{ path: "/books", label: "ספרים ומחקרים בפסיכולוגיה יהודית" }];
    default: return [];
  }
}

export const faqSections = [
  {
    title: "כללי",
    color: "var(--brand-gold)",
    items: [
      { q: "מה ההבדל בין טיפול זוגי, גישור וייעוץ משפטי?", a: "טיפול זוגי מתמקד בריפוי הקשר הרגשי ושיפור התקשורת — מתאים לזוגות שרוצים להמשיך יחד. גישור טיפולי מתמקד בפתרון מחלוקת ספציפית (כמו חלוקת רכוש, מזונות או משמורת) בדרך מוסכמת — מתאים גם לזוגות שהחליטו להיפרד. ייעוץ משפטי מספק ייצוג וליווי מקצועי בהליכים פורמליים בפני בית הדין הרבני." },
      { q: "האם הפגישה הראשונה בתשלום?", a: "לא. פגישת הייעוץ הראשונית היא ללא עלות וללא התחייבות. במהלכה נבין את המצב, נציג את האפשרויות ונדון בהמשך הדרך. רק לאחר שתחליטו להמשיך יחד נסדיר את התשלום." },
      { q: "האם הפגישות דיסקרטיות?", a: "בהחלט. כל המידע שמועבר בפגישות חסוי לחלוטין. אנחנו מחויבים לסודיות מקצועית מלאה ולא מעבירים מידע לאף גורם ללא הסכמתכם המפורשת." },
      { q: "האם ניתן לקבל שירות גם מרחוק (זום/טלפון)?", a: "כן. אנחנו מציעים פגישות גם בפלטפורמות וידאו (זום, וואטסאפ) וגם בטלפון — לנוחותכם ולפי הצורך. פגישות מרחוק יעילות לא פחות מפגישות פנים אל פנים." },
    ],
  },
  {
    title: "טיפול זוגי",
    color: "#C4956A",
    items: [
      { q: "כמה פגישות טיפול זוגי נדרשות בממוצע?", a: "בממוצע, תהליך טיפול זוגי נמשך בין 8 ל-16 פגישות. הפגישות מתקיימות אחת לשבוע או אחת לשבועיים, בהתאם לצורך ולקצב ההתקדמות. חלק מהזוגות מרגישים שיפור משמעותי כבר לאחר 4–5 פגישות." },
      { q: "האם שני בני הזוג חייבים להגיע יחד?", a: "ברוב המקרים כן — הטיפול הזוגי מתמקד בדינמיקה בין שני בני הזוג. עם זאת, לעיתים נתחיל עם פגישות אישיות לכל אחד בנפרד, ולאחר מכן נעבור לפגישות משותפות. אנחנו מתאימים את הפורמט לצורך הספציפי." },
      { q: "האם טיפול זוגי מתאים גם לזוגות שחושבים על גירושין?", a: "כן. טיפול זוגי יכול לעזור גם לזוגות שנמצאים בשלב של שקילת פרידה — לפעמים הטיפול מחדש את הקשר, ולפעמים הוא עוזר להיפרד בצורה בריאה ומכבדת יותר. בכל מקרה, הטיפול נותן כלים שמועילים לשני הצדדים." },
    ],
  },
  {
    title: "גישור",
    color: "#6B7C5C",
    items: [
      { q: "האם שני הצדדים חייבים להסכים לגישור?", a: "כן. גישור הוא הליך וולונטרי לחלוטין. שני הצדדים חייבים להסכים להשתתף. עם זאת, ניתן לשכנע צד מהסס על ידי הסבר היתרונות — חיסכון בזמן, כסף ועוגמת נפש." },
      { q: "כמה עולה גישור לעומת הליך בבית הדין?", a: "עלות הגישור נמוכה משמעותית מהוצאות הליך בבית הדין. הליך בבית הדין עלול לעלות עשרות אלפי שקלים ולהימשך שנים. גישור מתנהל בחודשים ספורים ועולה שבריר מהעלות. נדון בעלויות הספציפיות בפגישת הייעוץ הראשונית." },
      { q: "האם הסכם הגישור מחייב משפטית?", a: "כן. הסכם גישור שנחתם על ידי שני הצדדים ניתן להגשה לאישור בית הדין הרבני, ולאחר האישור הוא מקבל תוקף של פסק דין מחייב." },
    ],
  },
  {
    title: "ייעוץ משפטי",
    color: "#5C6490",
    items: [
      { q: "מה ההבדל בין עורך דין לבין יועץ בבית הדין הרבני?", a: "בבתי הדין הרבניים, הצדדים יכולים להיות מיוצגים על ידי 'טוען רבני' — מי שמוסמך לייצג בפני בית הדין. מאיר שמעון עשור הוא יועץ ומלווה מקצועי בעל ידע נרחב בדיני משפחה הלכתיים ומשפטיים, ומסייע ללקוחות לנווט את ההליכים בצורה מיטבית." },
      { q: "האם ניתן לקבל ייעוץ גם אם אני לא דתי?", a: "בהחלט. בית הדין הרבני הוא הגוף המוסמך לענייני נישואין וגירושין בישראל לכלל היהודים — דתיים וחילוניים כאחד. הייעוץ מותאם לכל לקוח ולמצבו הספציפי." },
      { q: "מה עושים כשהצד השני מסרב לגט?", a: "סרבנות גט היא אחת הסוגיות הקשות ביותר בדיני משפחה יהודיים. ישנם מספר כלים הלכתיים ומשפטיים להתמודד עם סרבנות — החל מלחץ בית דין ועד צווים שונים. נבחן את האפשרויות הרלוונטיות לתיק הספציפי שלך." },
      { q: "כמה זמן לוקח הליך גירושין בבית הדין הרבני?", a: "משך ההליך תלוי במורכבות התיק ובשיתוף הפעולה בין הצדדים. גירושין בהסכמה יכולים להסתיים תוך מספר חודשים. הליכים שנויים במחלוקת עלולים להימשך שנים. גישור יכול לקצר משמעותית את ההליך." },
    ],
  },
];
