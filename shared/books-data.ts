export type BookOGData = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  pages: number;
  category: string;
  pdfUrl: string;
  color: string;
  icon: string;
  img: string;
  imageStorageKey: string;
};

export const BOOKS: BookOGData[] = [
  {
    id: 1,
    slug: "lihyot-metapel",
    title: "להיות מטפל",
    subtitle: "מחקר בתחום הייעוץ הנישואין והמשפחה",
    description: "תזה מחקרית מאת מאיר שמעון עשור M.A — עוסקת בהשפעת ההכשרה לייעוץ נישואין ומשפחה על איכות חיי המשפחה של היועץ עצמו. מחקר מעמיק המשלב פסיכולוגיה יהודית עם גישות טיפוליות מודרניות.",
    pages: 127,
    category: "מחקר אקדמי",
    pdfUrl: "/manus-storage/lihyot-metapel_45f65e02.pdf",
    img: "/manus-storage/book_lihyot_metapel_13cbbfc0.jpg",
    imageStorageKey: "book_lihyot_metapel_13cbbfc0.jpg",
    color: "#C4956A",
    icon: "📚",
  },
  {
    id: 2,
    slug: "lalecet-bedarkav",
    title: "ללכת בדרכיו ולדבוק בו",
    subtitle: "הליכה בדרכי ה' ודבקות",
    description: "ספר עיון המתמקד במצוות הליכה בדרכי ה' — מצווה אמצעית למטרה גדולה יותר. הספר מציג את הדרך לדבקות בהשם דרך לימוד, מעשה ואמונה, תוך שילוב מקורות מהתורה, הגמרא וספרי המוסר.",
    pages: 223,
    category: "פסיכולוגיה יהודית",
    pdfUrl: "/manus-storage/lalecet-bedarkav_8babebd3.pdf",
    img: "/manus-storage/book_lalecet_bedarkav_375f6007.jpg",
    imageStorageKey: "book_lalecet_bedarkav_375f6007.jpg",
    color: "#6B7C5C",
    icon: "✡️",
  },
  {
    id: 3,
    slug: "mitzvas-haemuna",
    title: "מצוות האמונה בה'",
    subtitle: "יסודות האמונה היהודית",
    description: "ספר מקיף העוסק במצוות האמונה בה' — הבסיס לכל התורה כולה. הספר מקבץ ידע מספרים ומאמרים שונים העוסקים באמונה לאורך ההיסטוריה היהודית, ומציג אותו בצורה נגישה ומעמיקה.",
    pages: 177,
    category: "פסיכולוגיה יהודית",
    pdfUrl: "/manus-storage/mitzvas-haemuna_1bc4bfce.pdf",
    img: "/manus-storage/book_mitzvas_haemuna_6c447e51.jpg",
    imageStorageKey: "book_mitzvas_haemuna_6c447e51.jpg",
    color: "#5C4033",
    icon: "🕍",
  },
  {
    id: 4,
    slug: "sulam-aliya",
    title: "סולם עליה",
    subtitle: "לדבקות בה'",
    description: "קונטרס 'סולם עליה לדבקות בה'' — נערך ונכתב בסיעתא דשמיא על ידי מאיר שמעון עשור. הספר מציג מדרגות ושלבים בעבודת ה' ובדרך לדבקות, ומהווה מדריך מעשי לצמיחה רוחנית.",
    pages: 140,
    category: "פסיכולוגיה יהודית",
    pdfUrl: "/manus-storage/sulam-aliya_15e93018.pdf",
    img: "/manus-storage/book_sulam_aliya_1be44157.jpg",
    imageStorageKey: "book_sulam_aliya_1be44157.jpg",
    color: "#8B6914",
    icon: "🌿",
  },
  {
    id: 5,
    slug: "rabi-rafael-ashor",
    title: "קורות חייו של רבי רפאל יחיאל עשור זצ\"ל",
    subtitle: "זיכרון ועדות",
    description: "ספרון לזכרו של רבי רפאל יחיאל עשור זצוק\"ל (1939–1974), שנפטר בדמי ימיו. הספר יוצא כמהדורה ראשונה לעורר זיכרונות בקרב משפחתו ומכריו, ומציג את דמותו כאדם גדול בענקים, ירא שמים ואוהב תורה.",
    pages: 85,
    category: "הספרים שלי",
    pdfUrl: "/manus-storage/rabi-rafael-ashor_47aeace8.pdf",
    img: "/manus-storage/book_rabi_rafael_7f7765f2.jpg",
    imageStorageKey: "book_rabi_rafael_7f7765f2.jpg",
    color: "#4A3728",
    icon: "📖",
  },
  {
    id: 7,
    slug: "bati-legani",
    title: "מאמר באתי לגני",
    subtitle: "מהדורה מבוארת — האדמו\"ר הריי\"צ",
    description: "מאמר חסידי עמוק מאת רבי יוסף יצחק שניאורסון (האדמו\"ר הריי\"צ), בעריכה והוספת ביאורים מאת מאיר שמעון עשור. המאמר עוסק בפסוק \"באתי לגני אחותי כלה\" ומבאר את ירידת השכינה לתחתונים ואת עבודת ה' בעולם הגשמי. מהדורה מבוארת עם מילות קישור, הסברים ומקורות — להנגשת המאמר ללומד בן זמננו.",
    pages: 64,
    category: "חסידות",
    pdfUrl: "/manus-storage/bati_legani_1ab6e75d.pdf",
    img: "/manus-storage/bati_legani_garden_3d7cdee1.jpg",
    imageStorageKey: "bati_legani_garden_3d7cdee1.jpg",
    color: "#2E7D32",
    icon: "🌿",
  },
  {
    id: 6,
    slug: "shaar-hayira",
    title: "שער היראה והאהבה להשם",
    subtitle: "יסודות יראת שמים ואהבת ה'",
    description: "ספר יסוד לכל אדם המבקש להעמיק את אמונתו. מטרת הספר להקנות ידע בסיסי ומקיף ברכישת יראת שמים ואהבה להשם ולתורתו. הידע נאסף ממקורות מקובלים ומומלצים מהספרייה התורנית.",
    pages: 163,
    category: "פסיכולוגיה יהודית",
    pdfUrl: "/manus-storage/shaar-hayira-veahava_f2c91665.pdf",
    img: "/manus-storage/book_shaar_hayira_cecfeaf8.jpg",
    imageStorageKey: "book_shaar_hayira_cecfeaf8.jpg",
    color: "#2C5F8A",
    icon: "🕯️",
  },
];

export const BOOKS_BY_SLUG: Record<string, BookOGData> = Object.fromEntries(BOOKS.map(b => [b.slug, b]));

export function relatedBooks(book: BookOGData): BookOGData[] {
  const priority = ["lalecet-bedarkav", "mitzvas-haemuna", "sulam-aliya", "shaar-hayira", "bati-legani", "lihyot-metapel", "rabi-rafael-ashor"];
  return priority.flatMap(slug => BOOKS.filter(b => b.slug === slug && b.slug !== book.slug))
    .sort((a, b) => Number(b.category === book.category) - Number(a.category === book.category)).slice(0, 3);
}
