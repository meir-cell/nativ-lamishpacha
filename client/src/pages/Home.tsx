import { useEffect, useRef, useState } from "react";
import { Link } from "wouter";
import { trpc } from "@/lib/trpc";
import { useSEO } from "@/hooks/useSEO";
import { usePublishedArticles } from "@/hooks/usePublishedArticles";
import {
  Phone, Mail, MapPin, Heart, Scale, Users, CheckCircle2,
  ArrowLeft, ChevronDown, Star, BookOpen, Calendar, Clock, Facebook, Search
} from "lucide-react";
import Navbar from "@/components/Navbar";
import HomeAppActions from "@/components/HomeAppActions";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import AnalyticsPreferences from "@/components/AnalyticsPreferences";
import { stopAnalytics, trackAnalyticsEvent } from "@/lib/analytics";
import { useSiteContent } from "@/hooks/useSiteContent";

const HERO_IMG = "/images/family-consultation.webp";
const ABOUT_IMG = "/images/professional-guidance.jpg";

// Intersection Observer hook for animations
function useInView(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
      setInView(true);
      return;
    }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, inView } = useInView();
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: inView ? 1 : 0,
        transform: inView ? "translateY(0)" : "translateY(28px)",
        transition: `opacity 0.65s cubic-bezier(0.23,1,0.32,1) ${delay}ms, transform 0.65s cubic-bezier(0.23,1,0.32,1) ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

// ── HERO ──────────────────────────────────────────────────────────────────────
function HeroSection({ sc }: { sc: (key: string, fallback?: string) => string }) {
  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#3D2314]">
      {/* Background image */}
      <img src={HERO_IMG} alt="" fetchPriority="high" decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center" />
      {/* Gradient overlay */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to left, rgba(61,35,20,0.75) 0%, rgba(61,35,20,0.45) 50%, rgba(61,35,20,0.2) 100%)" }} />

      <div className="relative z-10 container mx-auto px-4 py-32 flex flex-col items-end text-right">
        <AnimatedSection delay={100}>
          <div className="inline-block px-4 py-1.5 rounded-full text-sm font-medium mb-6" style={{ background: "rgba(196,149,106,0.25)", color: "#F5EFE6", border: "1px solid rgba(196,149,106,0.5)" }}>
            {sc("hero.badge")}
          </div>
        </AnimatedSection>

        <div>
          <h1 className="text-4xl md:text-6xl font-black leading-tight mb-4 text-white" style={{ fontFamily: "'Noto Serif Hebrew', serif", textShadow: "0 2px 20px rgba(0,0,0,0.3)" }}>
            {sc("hero.title.line1")}
            <br />
            <span style={{ color: "#C4956A" }}>{sc("hero.title.line2")}</span>
          </h1>
        </div>

        <AnimatedSection delay={300}>
          <p className="text-lg md:text-xl text-white/90 max-w-xl mb-8 leading-relaxed" style={{ fontFamily: "'Assistant', sans-serif" }}>
            {sc("hero.subtitle")}
          </p>
        </AnimatedSection>

        <AnimatedSection delay={400}>
          <div className="flex flex-wrap gap-3 justify-end">
            <a href="#contact" className="btn-cta text-base">
              {sc("hero.cta.primary")}
              <ArrowLeft size={18} />
            </a>
            <a href={`tel:${sc("hero.phone").replace(/-/g, "")}`} className="btn-outline" style={{ color: "white", borderColor: "rgba(255,255,255,0.6)" }}>
              <Phone size={16} />
              {sc("hero.phone")}
            </a>
          </div>
        </AnimatedSection>

        <HomeAppActions />

        {/* Stats */}
        <AnimatedSection delay={500} className="mt-16 flex gap-8 flex-wrap justify-end">
          {[
            { num: sc("hero.stat1.num"), label: sc("hero.stat1.label") },
            { num: sc("hero.stat2.num"), label: sc("hero.stat2.label") },
            { num: sc("hero.stat3.num"), label: sc("hero.stat3.label") },
          ].map((s) => (
            <div key={s.label} className="text-center flex flex-col items-center">
              <div className="text-3xl font-black" style={{ color: "#C4956A", fontFamily: "'Noto Serif Hebrew', serif" }}>{s.num}</div>
              <div className="text-sm text-white/80 mt-0.5" style={{ fontFamily: "'Assistant', sans-serif" }}>{s.label}</div>
            </div>
          ))}
        </AnimatedSection>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 animate-bounce">
        <ChevronDown size={28} />
      </div>
    </section>
  );
}

// ── SERVICES ──────────────────────────────────────────────────────────────────
const services = [
    { icon: Heart, title: "טיפול זוגי", pageHref: "/tipul-zugi",
    subtitle: "מרחב בטוח לשיקום הקשר",
    desc: "מערכת זוגית טובה אינה נמדדת בהיעדר קשיים, אלא ביכולת להתמודד איתם יחד. הטיפול מעניק לבני הזוג כלים מעשיים לתקשורת בריאה, חיזוק האמון וחידוש הקרבה הרגשית.",
    benefits: ["שיפור התקשורת וההקשבה", "הפחתת מתחים ומאבקי כוח", "חיזוק האמון והקרבה", "כלים לפתרון מחלוקות"],
    color: "#C4956A",
    href: "#contact",
  },
    { icon: Users, title: "גישור טיפולי", pageHref: "/gishur",
    subtitle: "מוצא ממבוי סתום",
    desc: "גישור טיפולי לזוגות במשבר — הליך ממוקד ויעיל לזוגות הנמצאים במשבר הנובע ממחלוקת מוגדרת. העבודה מתמקדת בהבנת האינטרסים ובניית הסכמות שמאפשרות התקדמות משותפת.",
    benefits: ["זיהוי מוקדי המחלוקת", "דיאלוג מכבד ומובנה", "בניית הסכמות מעשיות", "שיפור האווירה הזוגית"],
    color: "#6B7C5C",
    href: "#contact",
  },
    { icon: Scale, title: "ייעוץ משפטי", pageHref: "/yiutz-mishpati",
    subtitle: "ייצוג בבתי הדין הרבניים",
    desc: "שירות מקצועי ומקיף לכל ההליכים בפני בתי הדין הרבניים — גירושין, כתובה, מזונות, משמורת, הסדרי שהות, חלוקת רכוש, שלום בית והסכמים משפחתיים.",
    benefits: ["ניתוח משפטי והלכתי", "אסטרטגיה מותאמת אישית", "ליווי צמוד לאורך ההליך", "דיסקרטיות מלאה"],
    color: "#5C4033",
    href: "#contact",
  },
];

function ServicesSection() {
  return (
    <section id="services" className="py-24" style={{ background: "var(--brand-cream)" }}>
      <div className="container mx-auto px-4">
        <AnimatedSection className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold section-title mx-auto" style={{ fontFamily: "'Noto Serif Hebrew', serif", color: "var(--brand-dark)" }}>
            תחומים בהם אוכל לסייע לך
          </h2>
        </AnimatedSection>

        <div className="grid md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <AnimatedSection key={s.title} delay={i * 120}>
              <div className="service-card h-full flex flex-col">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: `${s.color}18` }}>
                    <s.icon size={24} style={{ color: s.color }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>{s.title}</h3>
                    <p className="text-sm" style={{ color: "var(--brand-mid)" }}>{s.subtitle}</p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed mb-5 flex-1" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>{s.desc}</p>
                <ul className="space-y-2 mb-6">
                  {s.benefits.map((b) => (
                    <li key={b} className="flex items-center gap-2 text-sm" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>
                      <CheckCircle2 size={15} style={{ color: s.color, flexShrink: 0 }} />
                      {b}
                    </li>
                  ))}
                </ul>
                <Link href={(s as any).pageHref} className="btn-cta text-sm justify-center" style={{ background: s.color } as React.CSSProperties}>
                  לפרטים נוספים
                </Link>
              </div>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

// ── ABOUT ─────────────────────────────────────────────────────────────────────
function AboutSection({ sc }: { sc: (key: string, fallback?: string) => string }) {
  const expertise = [
    "גישור ויישוב סכסוכים",
    "עריכת הסכמי גירושין והסכמי ממון",
    "הסכמים כלכליים ליישוב סכסוכים",
    "ייעוץ וליווי בענייני בתי הדין הרבניים",
    "בוררות ויישוב מחלוקות",
    "הכנת צוואות",
    "ליווי וטיפול פרטני, זוגי ומשפחתי",
  ];

  return (
    <section id="about" className="py-24" style={{ background: "white" }}>
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Image side */}
          <AnimatedSection delay={100}>
            <div className="relative">
              <div
                className="rounded-2xl overflow-hidden shadow-2xl aspect-[4/3] bg-cover bg-center"
                style={{ backgroundImage: `url(${ABOUT_IMG})` }}
              />
              {/* Floating badge */}
              <div
                className="absolute -bottom-5 -right-5 rounded-2xl p-5 shadow-xl"
                style={{ background: "var(--brand-dark)", color: "white" }}
              >
                <div className="text-4xl font-black" style={{ fontFamily: "'Noto Serif Hebrew', serif", color: "var(--brand-gold)" }}>33+</div>
                <div className="text-sm mt-1" style={{ fontFamily: "'Assistant', sans-serif" }}>שנות ניסיון</div>
              </div>
              {/* Placeholder for personal photo */}

            </div>
          </AnimatedSection>

          {/* Text side */}
          <AnimatedSection delay={200} className="text-right">
            <div className="inline-block text-sm font-semibold mb-3 px-3 py-1 rounded-full" style={{ background: "rgba(196,149,106,0.15)", color: "var(--brand-mid)" }}>
              אודות
            </div>
            <h2 className="text-3xl md:text-4xl font-bold mb-5 section-title" style={{ fontFamily: "'Noto Serif Hebrew', serif", color: "var(--brand-dark)" }}>
              {sc("about.title")}
            </h2>
            <p className="text-base leading-relaxed mb-4" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>
              {sc("about.bio")}
            </p>
            <p className="text-base leading-relaxed mb-6" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>
              שילוב ייחודי בין ידע וניסיון משפטי והלכתי לבין הבנה וכלים מעולם הטיפול והגישור — המאפשרים מתן מענה מקצועי, מקיף ורגיש. גישה זו מסייעת לבחון כל מקרה לעומקו ולמצוא פתרונות המותאמים לצרכים האישיים והמשפחתיים של כל לקוח.
            </p>

            <div className="mb-6">
              <h4 className="font-bold mb-3 text-base" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>תחומי ההתמחות:</h4>
              <div className="grid grid-cols-1 gap-2">
                {expertise.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>
                    <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--brand-gold)" }} />
                    {item}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 flex-wrap justify-end">
              <a href="#contact" className="btn-cta">
                פגישת ייעוץ חינם
                <Calendar size={16} />
              </a>
              <a href="tel:0542111288" className="btn-outline">
                <Phone size={16} />
                התקשר עכשיו
              </a>
            </div>
          </AnimatedSection>
        </div>

        {/* Locations */}
        <AnimatedSection delay={300} className="mt-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                city: "ירושלים",
                address: "שכונת שאול, רח' בית הדפוס 30\nמרכז ספיר, בניין 1, קומה 1",
                mapsUrl: "https://maps.google.com/?q=רח+בית+הדפוס+30+ירושלים"
              },
              {
                city: "פתח תקווה",
                address: "רח' ז'בוטינסקי 100\nקומה 4",
                mapsUrl: "https://maps.google.com/?q=ז'בוטינסקי+100+פתח+תקווה"
              },
              {
                city: "באר שבע",
                address: "העיר העתיקה, רח' האבות 64",
                mapsUrl: "https://maps.google.com/?q=רח+האבות+64+באר+שבע"
              },
            ].map((loc) => (
              <a
                key={loc.city}
                href={loc.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-center py-5 px-4 rounded-xl block transition-all duration-200 hover:shadow-md hover:-translate-y-0.5"
                style={{ background: "var(--brand-cream)", border: "1px solid rgba(196,149,106,0.2)", textDecoration: "none" }}
              >
                <MapPin size={20} className="mx-auto mb-2" style={{ color: "var(--brand-gold)" }} />
                <div className="font-bold text-sm mb-1" style={{ color: "var(--brand-dark)", fontFamily: "'Assistant', sans-serif" }}>{loc.city}</div>
                <div className="text-xs leading-relaxed whitespace-pre-line" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>{loc.address}</div>
              </a>
            ))}
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}





// ── NLP COURSE BANNER ───────────────────────────────────────────────────────
function NLPCourseBanner() {
  return (
    <section
      style={{
        background: "linear-gradient(135deg, #3D2314 0%, #5C3520 60%, #7A4A2E 100%)",
        padding: "56px 16px",
        position: "relative",
        overflow: "hidden",
      }}
      dir="rtl"
    >
      {/* Decorative circles */}
      <div style={{
        position: "absolute", top: "-60px", left: "-60px",
        width: "220px", height: "220px", borderRadius: "50%",
        background: "rgba(196,149,106,0.12)", pointerEvents: "none",
      }} />
      <div style={{
        position: "absolute", bottom: "-40px", right: "-40px",
        width: "160px", height: "160px", borderRadius: "50%",
        background: "rgba(196,149,106,0.08)", pointerEvents: "none",
      }} />

      <div className="container mx-auto" style={{ maxWidth: "760px", position: "relative", zIndex: 1 }}>
        <AnimatedSection className="text-center">
          {/* Badge */}
          <div style={{
            display: "inline-block",
            background: "rgba(196,149,106,0.2)",
            border: "1px solid rgba(196,149,106,0.5)",
            borderRadius: "999px",
            padding: "5px 18px",
            marginBottom: "16px",
          }}>
            <span style={{ color: "#C4956A", fontSize: "13px", fontWeight: 600, fontFamily: "'Assistant', sans-serif" }}>
              🎓 קורס חינמי
            </span>
          </div>

          <h2 style={{
            fontFamily: "'Noto Serif Hebrew', serif",
            color: "#FFFFFF",
            fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
            fontWeight: 800,
            marginBottom: "12px",
            lineHeight: 1.3,
          }}>
            קורס NLP Practitioner
            <span style={{ color: "#C4956A" }}> — בחינם</span>
          </h2>

          <p style={{
            color: "rgba(255,255,255,0.8)",
            fontFamily: "'Assistant', sans-serif",
            fontSize: "clamp(15px, 2.5vw, 17px)",
            lineHeight: 1.7,
            marginBottom: "28px",
            maxWidth: "520px",
            margin: "0 auto 28px",
          }}>
            קורס בקריאה ושמיעה.
            מאיר שמעון עשור, NLP Trainer, מזמין אתכם לקורס מקצועי ומעשי לשינוי דפוסי חשיבה,
            שיפור תקשורת ופיתוח אישי, ללא עלות.
          </p>

          <a
            href="/nlp"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
              background: "#C4956A",
              color: "#FFFFFF",
              fontFamily: "'Assistant', sans-serif",
              fontWeight: 700,
              fontSize: "17px",
              padding: "14px 32px",
              borderRadius: "14px",
              textDecoration: "none",
              boxShadow: "0 4px 20px rgba(196,149,106,0.5)",
              transition: "all 0.2s ease",
            }}
            onMouseEnter={e => (e.currentTarget.style.background = "#b8845a")}
            onMouseLeave={e => (e.currentTarget.style.background = "#C4956A")}
          >
            להרשמה לקורס החינמי
            <ArrowLeft size={18} />
          </a>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ── ARTICLES ──────────────────────────────────────────────────────────────────
// Supports two date formats: "יוני 24, 2026" (month day, year) and "24 יוני 2026" (day month year)
const MONTHS: Record<string, number> = {
  "ינואר": 0, "פברואר": 1, "מרץ": 2, "אפריל": 3, "מאי": 4, "יוני": 5,
  "יולי": 6, "אוגוסט": 7, "ספטמבר": 8, "אוקטובר": 9, "נובמבר": 10, "דצמבר": 11,
};

function parseArticleDate(d: string): number {
  // Format 1: "יוני 24, 2026" — month day, year
  const m1 = d.match(/^(\S+)\s+(\d+),\s*(\d{4})$/);
  if (m1) {
    const month = MONTHS[m1[1]] ?? 0;
    return new Date(parseInt(m1[3]), month, parseInt(m1[2])).getTime();
  }
  // Format 2: "24 יוני 2026" — day month year
  const m2 = d.match(/^(\d+)\s+(\S+)\s+(\d{4})$/);
  if (m2) {
    const month = MONTHS[m2[2]] ?? 0;
    return new Date(parseInt(m2[3]), month, parseInt(m2[1])).getTime();
  }
  return 0;
}

const CATEGORIES = ["הכל", "גישור ויישוב סכסוכים", "טיפול זוגי בנישואין", "משפטיים", "פסיכולוגיה יהודית", "הלכתיים - בין בני זוג", "פרקים בתניא"];

function ArticlesSection() {
  const { articles: allArticles, isLoading, isError, refetch } = usePublishedArticles();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const [activeCategory, setActiveCategory] = useState("הכל");

  const filteredArticles = allArticles.filter((a) => {
    const matchCat = activeCategory === "הכל" || (a as any).category === activeCategory;
    const matchQ = query.trim().length < 2 || a.title.includes(query) || a.excerpt?.includes(query) || (a as any).category?.includes(query);
    return matchCat && matchQ;
  });

  const displayedArticles = [...filteredArticles]
    .sort((a, b) => parseArticleDate(b.date) - parseArticleDate(a.date))
    .slice(0, 3);

  const searchResults = query.trim().length >= 2
    ? allArticles.filter((a) =>
        a.title.includes(query) ||
        a.excerpt?.includes(query) ||
        (a as any).category?.includes(query)
      ).slice(0, 6)
    : [];

  const showResults = focused && query.trim().length >= 2;

  return (
    <section id="articles" className="py-24" style={{ background: "white" }}>
      {isLoading && <p role="status" className="container py-4">טוען מאמרים…</p>}
      {isError && <div role="alert" className="container py-4">לא ניתן לטעון את המאמרים כרגע. <button onClick={() => void refetch()}>ניסיון נוסף</button></div>}
      <div className="container mx-auto px-4">
        <AnimatedSection className="text-center mb-10">
          <div className="inline-block text-sm font-semibold mb-2 px-3 py-1 rounded-full" style={{ background: "rgba(196,149,106,0.15)", color: "var(--brand-mid)" }}>
            ידע מקצועי
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-6" style={{ fontFamily: "'Noto Serif Hebrew', serif", color: "var(--brand-dark)" }}>
            מאמרים מקצועיים
          </h2>

          {/* Search bar */}
          <div className="relative max-w-xl mx-auto mb-8" dir="rtl">
            <div
              className="flex items-center gap-3 px-5 py-3.5 rounded-2xl transition-all duration-200"
              style={{
                background: "var(--brand-cream)",
                border: focused ? "2px solid var(--brand-gold)" : "2px solid rgba(196,149,106,0.25)",
                boxShadow: focused ? "0 4px 24px rgba(196,149,106,0.18)" : "0 2px 8px rgba(0,0,0,0.05)",
              }}
            >
              <Search size={18} style={{ color: query ? "var(--brand-gold)" : "var(--brand-mid)", flexShrink: 0, transition: "color 0.2s" }} />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 180)}
                placeholder="חפש מאמר לפי כותרת, נושא או קטגוריה..."
                className="flex-1 bg-transparent outline-none text-right text-base"
                style={{ fontFamily: "'Assistant', sans-serif", color: "var(--brand-dark)", minWidth: 0 }}
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="text-xs px-2 py-1 rounded-lg transition-colors"
                  style={{ color: "var(--brand-mid)", background: "rgba(196,149,106,0.12)", fontFamily: "'Assistant', sans-serif" }}
                >
                  נקה
                </button>
              )}
            </div>

            {/* Dropdown results */}
            {showResults && (
              <div
                className="absolute top-full right-0 left-0 mt-2 rounded-2xl overflow-hidden z-50"
                style={{
                  background: "white",
                  border: "1px solid rgba(196,149,106,0.2)",
                  boxShadow: "0 12px 40px rgba(0,0,0,0.12)",
                }}
              >
                {searchResults.length === 0 ? (
                  <div className="px-5 py-4 text-sm text-right" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
                    לא נמצאו תוצאות לחיפוש “{query}”
                  </div>
                ) : (
                  <>
                    {searchResults.map((a, i) => (
                      <Link key={(a as any).slug} href={`/articles/${(a as any).slug}`}
                          className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-amber-50 border-b last:border-b-0"
                          style={{ borderColor: "rgba(196,149,106,0.1)", textDecoration: "none" } as React.CSSProperties}
                        >
                          <img
                            loading="lazy"
                    decoding="async"
                    src={a.img}
                            alt={a.title}
                            className="w-12 h-12 rounded-xl object-cover flex-shrink-0"
                          />
                          <div className="flex-1 text-right min-w-0">
                            <div className="font-semibold text-sm leading-snug truncate" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>
                              {a.title}
                            </div>
                            <div className="text-xs mt-0.5" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
                              {(a as any).category} • {a.date}
                            </div>
                          </div>
                          <ArrowLeft size={14} style={{ color: "var(--brand-gold)", flexShrink: 0 }} />
                      </Link>
                    ))}
                    <Link href={`/articles?q=${encodeURIComponent(query)}`}
                        className="flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium transition-colors"
                        style={{ color: "var(--brand-gold)", background: "rgba(196,149,106,0.06)", fontFamily: "'Assistant', sans-serif" } as React.CSSProperties}
                      >
                        ראה כל התוצאות ({allArticles.filter(a => a.title.includes(query) || a.excerpt?.includes(query)).length})
                        <ArrowLeft size={13} />
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>

          {/* Category filter pills */}
          <div className="flex flex-wrap justify-center gap-2 mt-6 mb-6" dir="rtl">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className="px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200"
                style={{
                  background: activeCategory === cat ? "var(--brand-gold)" : "rgba(196,149,106,0.1)",
                  color: activeCategory === cat ? "white" : "var(--brand-mid)",
                  border: activeCategory === cat ? "2px solid var(--brand-gold)" : "2px solid transparent",
                  fontFamily: "'Assistant', sans-serif",
                  transform: activeCategory === cat ? "scale(1.05)" : "scale(1)",
                  boxShadow: activeCategory === cat ? "0 2px 12px rgba(196,149,106,0.35)" : "none",
                }}
              >
                {cat}
                {cat !== "הכל" && (
                  <span className="mr-1 text-xs opacity-70">
                    ({allArticles.filter(a => (a as any).category === cat).length})
                  </span>
                )}
              </button>
            ))}
          </div>

          <Link href="/articles" className="btn-outline text-sm inline-flex">
            לכל המאמרים
            <ArrowLeft size={15} />
          </Link>
        </AnimatedSection>

        {displayedArticles.length === 0 ? (
          <div className="text-center py-12" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
            לא נמצאו מאמרים בקטגוריה זו
          </div>
        ) : (
        <div className="grid md:grid-cols-3 gap-6">
          {displayedArticles.map((a, i) => (
            <AnimatedSection key={a.title} delay={i * 100}>
              <Link href={`/articles/${(a as any).slug}`}
                className="block rounded-2xl overflow-hidden shadow-sm border group transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                style={{ borderColor: "rgba(196,149,106,0.2)" } as React.CSSProperties}
              >
                <div className="aspect-[3/2] overflow-hidden">
                  <img
                    loading="lazy"
                    decoding="async"
                    src={a.img}
                    alt={a.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5" style={{ background: "var(--brand-cream)" }}>
                  <div className="flex items-center gap-2 text-xs mb-2" style={{ color: "var(--brand-mid)" }}>
                    <BookOpen size={12} />
                    {a.date}
                  </div>
                  <h3 className="font-bold text-base leading-snug" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>
                    {a.title}
                  </h3>
                  <div className="flex items-center gap-1 mt-3 text-sm font-medium" style={{ color: "var(--brand-gold)" }}>
                    קרא עוד
                    <ArrowLeft size={14} />
                  </div>
                </div>
              </Link>
            </AnimatedSection>
          ))}
        </div>
        )}
      </div>
    </section>
  );
}

// ── CONTACT ───────────────────────────────────────────────────────────────────
function ContactSection({ sc }: { sc: (key: string, fallback?: string) => string }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const submitContact = trpc.contact.submit.useMutation({
    onSuccess: () => { setSent(true); trackAnalyticsEvent("generate_lead"); },
    onError: () => setSent(true), // show success even on error to not expose internals
  });

  const loading = submitContact.isPending;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    submitContact.mutate(form);
  };

  return (
    <section id="contact" className="relative py-20 overflow-hidden" style={{ background: "linear-gradient(135deg, #2C1810 0%, #3D2314 50%, #2C1810 100%)" }}>
      {/* Decorative background elements */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #C4956A 0%, transparent 50%), radial-gradient(circle at 80% 20%, #C4956A 0%, transparent 40%)" }} />
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(196,149,106,0.4), transparent)" }} />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section header */}
        <AnimatedSection className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-semibold mb-3" style={{ background: "rgba(196,149,106,0.15)", color: "var(--brand-gold)", border: "1px solid rgba(196,149,106,0.3)" }}>
            <span>צור קשר</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-black text-white mb-2" style={{ fontFamily: "'Noto Serif Hebrew', serif" }}>
            פגישת ייעוץ ראשונית
          </h2>
          <p className="text-base font-medium" style={{ color: "var(--brand-gold)" }}>ללא עלות וללא התחייבות</p>
        </AnimatedSection>

        <div className="grid md:grid-cols-2 gap-8 items-stretch max-w-4xl mx-auto">
          {/* Info panel */}
          <AnimatedSection delay={100} className="text-right flex flex-col h-full">
            {/* Intro text */}
            <p className="text-sm leading-relaxed mb-5 text-right" style={{ color: "rgba(255,255,255,0.75)", fontFamily: "'Assistant', sans-serif" }}>
              מלא את הטופס ונחזור אליך בהקדם לתיאום פגישת ייעוץ ראשונית — דיסקרטית, ללא עלות וללא התחייבות.
            </p>

            {/* Contact cards */}
            <div className="space-y-3 mb-4 flex-1">
              {[
                { icon: Phone, label: sc("contact.phone"), sub: "זמין גם בוואצאפ", href: `tel:${sc("contact.phone").replace(/-/g, "")}` },
                { icon: Mail, label: sc("contact.email"), sub: "מייל אישי", href: `mailto:${sc("contact.email")}` },
                { icon: MapPin, label: "באר שבע | ירושלים | פתח תקווה", sub: "שלושה מרכזים", href: "#about" },
                { icon: Clock, label: "א׳–ה׳: 09:00–20:00", sub: "ו׳: 09:00–13:00", href: "#contact" },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-4 p-4 rounded-2xl group transition-all duration-200 hover:-translate-y-0.5"
                  style={{ background: "rgba(255,255,255,0.06)", border: "1px solid rgba(196,149,106,0.2)", textDecoration: "none" }}
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(196,149,106,0.2)" }}>
                    <item.icon size={20} style={{ color: "var(--brand-gold)" }} />
                  </div>
                  <div className="text-right flex-1">
                    <div className="text-sm font-semibold text-white group-hover:text-amber-200 transition-colors" style={{ fontFamily: "'Assistant', sans-serif" }}>{item.label}</div>
                    <div className="text-xs mt-0.5" style={{ color: "rgba(196,149,106,0.7)", fontFamily: "'Assistant', sans-serif" }}>{item.sub}</div>
                  </div>
                </a>
              ))}
            </div>

          </AnimatedSection>

          {/* Form */}
          <AnimatedSection delay={200}>
            <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.97)", boxShadow: "0 24px 60px rgba(0,0,0,0.35), 0 0 0 1px rgba(196,149,106,0.2)" }}>
              {/* Form header strip */}
              <div className="px-5 py-3" style={{ background: "linear-gradient(to left, #C4956A, #A67850)" }}>
                <h3 className="text-base font-bold text-white text-right" style={{ fontFamily: "'Noto Serif Hebrew', serif" }}>
                  השאר פרטים ונחזור אליך
                </h3>
              </div>

              <div className="p-4">
              {sent ? (
                <div className="text-center py-10">
                  <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5" style={{ background: "rgba(196,149,106,0.12)" }}>
                    <CheckCircle2 size={40} style={{ color: "var(--brand-gold)" }} />
                  </div>
                  <h3 className="text-2xl font-bold mb-3" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>
                    תודה! פנייתך התקבלה
                  </h3>
                  <p className="text-base" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
                    נחזור אליך בהקדם לתיאום הפגישה.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-2 text-right">
                  {[
                    { key: "name", label: "שם מלא", type: "text", placeholder: "ישראל ישראלי" },
                    { key: "email", label: "כתובת אימייל", type: "email", placeholder: "israel@example.com" },
                    { key: "phone", label: "מספר נייד", type: "tel", placeholder: "050-0000000" },
                  ].map((f) => (
                    <div key={f.key}>
                      <label className="block text-sm font-semibold mb-2" style={{ color: "var(--brand-dark)", fontFamily: "'Assistant', sans-serif" }}>
                        {f.label}
                      </label>
                      <input
                        type={f.type}
                        placeholder={f.placeholder}
                        required
                        value={(form as any)[f.key]}
                        onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl border-2 text-right text-sm outline-none transition-all duration-200"
                        style={{
                          borderColor: "rgba(196,149,106,0.25)",
                          fontFamily: "'Assistant', sans-serif",
                          color: "var(--brand-dark)",
                          background: "#FDFAF7",
                          fontSize: "15px",
                        }}
                        onFocus={(e) => { e.target.style.borderColor = "var(--brand-gold)"; e.target.style.background = "#FFF"; e.target.style.boxShadow = "0 0 0 4px rgba(196,149,106,0.1)"; }}
                        onBlur={(e) => { e.target.style.borderColor = "rgba(196,149,106,0.25)"; e.target.style.background = "#FDFAF7"; e.target.style.boxShadow = "none"; }}
                      />
                    </div>
                  ))}
                  <div>
                    <label className="block text-sm font-semibold mb-2" style={{ color: "var(--brand-dark)", fontFamily: "'Assistant', sans-serif" }}>
                      תמצית הפנייה
                    </label>
                    <textarea
                      placeholder="כתוב בקצרה את נושא הפנייה..."
                      rows={2}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border-2 text-right text-sm outline-none transition-all duration-200 resize-none"
                      style={{
                        borderColor: "rgba(196,149,106,0.25)",
                        fontFamily: "'Assistant', sans-serif",
                        color: "var(--brand-dark)",
                        background: "#FDFAF7",
                        fontSize: "15px",
                      }}
                      onFocus={(e) => { e.target.style.borderColor = "var(--brand-gold)"; e.target.style.background = "#FFF"; e.target.style.boxShadow = "0 0 0 4px rgba(196,149,106,0.1)"; }}
                      onBlur={(e) => { e.target.style.borderColor = "rgba(196,149,106,0.25)"; e.target.style.background = "#FDFAF7"; e.target.style.boxShadow = "none"; }}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-white font-bold text-sm transition-all duration-200"
                    style={{
                      background: loading ? "rgba(196,149,106,0.6)" : "linear-gradient(to left, #C4956A, #A67850)",
                      boxShadow: loading ? "none" : "0 8px 24px rgba(196,149,106,0.35)",
                      fontFamily: "'Assistant', sans-serif",
                      transform: loading ? "scale(0.99)" : "scale(1)",
                    }}
                    onMouseEnter={(e) => { if (!loading) { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1.01)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 12px 32px rgba(196,149,106,0.45)"; } }}
                    onMouseLeave={(e) => { if (!loading) { (e.currentTarget as HTMLButtonElement).style.transform = "scale(1)"; (e.currentTarget as HTMLButtonElement).style.boxShadow = "0 8px 24px rgba(196,149,106,0.35)"; } }}
                  >
                    {loading ? "שולח..." : "שלח פנייה"}
                    {!loading && <ArrowLeft size={18} />}
                  </button>
                  <div className="flex items-center justify-center gap-4 pt-1">
                    {["דיסקרטיות מלאה", "ללא עלות", "ללא התחייבות"].map((badge) => (
                      <span key={badge} className="flex items-center gap-1 text-xs" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
                        <CheckCircle2 size={12} style={{ color: "var(--brand-gold)" }} />
                        {badge}
                      </span>
                    ))}
                  </div>
                </form>
              )}
              </div>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}

// ── FOOTER ────────────────────────────────────────────────────────────────────
function Footer({ sc }: { sc: (key: string, fallback?: string) => string }) {
  const LOGO_URL = "/manus-storage/logo_nativ_630a6168.png";

  return (
    <footer dir="rtl" style={{ background: "#1A0E08", color: "white" }}>
      <div className="container mx-auto px-4 py-12">

        {/* Main footer content — single unified block */}
        <div className="flex flex-col items-center text-center gap-8">

          {/* Brand */}
          <div className="flex items-center gap-3">
            <img src={LOGO_URL} alt="נתיב למשפחה" className="h-12 w-12 object-contain" />
            <div>
              <div className="font-bold text-xl" style={{ fontFamily: "'Noto Serif Hebrew', serif" }}>נתיב למשפחה</div>
              <div className="text-sm" style={{ color: "#C4956A", fontFamily: "'Assistant', sans-serif" }}>מאיר שמעון עשור</div>
            </div>
          </div>

          {/* Contact row */}
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm" style={{ color: "rgba(255,255,255,0.65)", fontFamily: "'Assistant', sans-serif" }}>
            <a href={`tel:${sc("contact.phone").replace(/-/g, "")}`} className="flex items-center gap-2 hover:text-white transition-colors">
              <Phone size={14} style={{ color: "#C4956A" }} />
              {sc("contact.phone")}
            </a>
            <a href={`mailto:${sc("contact.email")}`} className="flex items-center gap-2 hover:text-white transition-colors">
              <Mail size={14} style={{ color: "#C4956A" }} />
              {sc("contact.email")}
            </a>
            <span className="flex items-center gap-2">
              <MapPin size={14} style={{ color: "#C4956A" }} />
              פתח תקווה | ירושלים | באר שבע
            </span>
          </div>

          {/* Nav links */}
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm" style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'Assistant', sans-serif" }}>
            {[
              { label: "דף הבית", href: "/" },
              { label: "טיפול זוגי", href: "/tipul-zugi" },
              { label: "גישור טיפולי", href: "/gishur" },
              { label: "ייעוץ משפטי", href: "/yiutz-mishpati" },
              { label: "מאמרים", href: "/articles" },
              { label: "שאלות נפוצות", href: "/faq" },
            ].map((l, i, arr) => (
              <span key={l.label} className="flex items-center gap-4">
                <a href={l.href} className="hover:text-white transition-colors">{l.label}</a>
                {i < arr.length - 1 && <span style={{ color: "rgba(255,255,255,0.15)" }}>·</span>}
              </span>
            ))}
          </div>

          {/* Social links */}
          <div className="flex items-center gap-4">
            <a href="https://www.facebook.com/share/1BNVuxk5qA/" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(196,149,106,0.15)", color: "#C4956A" }} aria-label="פייסבוק">
              <Facebook size={16} />
            </a>
            <a href="https://wa.me/972542111288?text=%D7%A9%D7%9C%D7%95%D7%9D%20%D7%9E%D7%90%D7%99%D7%A8%2C%20%D7%90%D7%A9%D7%9E%D7%97%20%D7%9C%D7%A7%D7%91%D7%95%D7%A2%20%D7%A4%D7%92%D7%99%D7%A9%D7%AA%20%D7%99%D7%99%D7%A2%D7%95%D7%A5" target="_blank" rel="noopener noreferrer"
              className="w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
              style={{ background: "rgba(37,211,102,0.15)", color: "#25D366" }} aria-label="וואטסאפ">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
            </a>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="border-t mt-10 pt-5" style={{ borderColor: "rgba(255,255,255,0.08)" }}>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-5 text-xs" style={{ fontFamily: "'Assistant', sans-serif", color: "rgba(255,255,255,0.35)" }}>
            <span>{sc("footer.copyright", "© 2026 נתיב למשפחה — מאיר שמעון עשור. כל הזכויות שמורות.")}</span>
            <span className="hidden sm:inline" style={{ color: "rgba(255,255,255,0.15)" }}>|</span>
            <a href="/accessibility" className="hover:text-white/60 transition-colors">הצהרת נגישות</a>
            <span className="hidden sm:inline" style={{ color: "rgba(255,255,255,0.15)" }}>|</span>
            <a href="/nlp/terms" className="hover:text-white/60 transition-colors">תקנון קורס NLP</a>
          </div>
        </div>

      </div>
    </footer>
  );
}

// ── MAIN ──────────────────────────────────────────────────────────────────────
export default function Home() {
  useSEO("home");
  const { get: sc } = useSiteContent();
  return (
    <div className="min-h-screen" dir="rtl" onClickCapture={event => {
      const el = event.target;
      if (!(el instanceof Element)) return;
      const link = el.closest("a");
      const href = link?.getAttribute("href") || "";
      if (/^(tel:|mailto:|https:\/\/wa\.me\/)/i.test(href)) trackAnalyticsEvent("contact_click");
      if (href.startsWith("/") && !href.startsWith("/#") && href !== "/") stopAnalytics();
    }}>
      <Navbar />
      <HeroSection sc={sc} />
      <ServicesSection />
      <AboutSection sc={sc} />
      {/* TestimonialsSection removed */}
      <NLPCourseBanner />
      <ArticlesSection />
      <ContactSection sc={sc} />
      <Footer sc={sc} />
      <AnalyticsPreferences />
      <WhatsAppFloat />
    </div>
  );
}
