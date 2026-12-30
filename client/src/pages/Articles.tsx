import { parseArticleQuiz } from "@shared/articleQuiz";
import { usePublishedArticles, type PublicArticle } from "@/hooks/usePublishedArticles";
import { useSEO } from "@/hooks/useSEO";
import { detailSeo, pageSeo } from "@shared/seo";
import { relatedArticles } from "@shared/seoContent";
import { useEffect, useRef, useState, useMemo } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Streamdown } from 'streamdown';

// Custom renderer that detects quiz sections and renders them with styled UI
function ArticleContent({ content }: { content: string }) {
  const quiz = parseArticleQuiz(content);
  if (!quiz) return <Streamdown>{content}</Streamdown>;
  const { preQuiz, questions, postQuiz } = quiz;

  return (
    <>
      <Streamdown>{preQuiz}</Streamdown>
      {questions.length > 0 && (
        <div className="quiz-section" style={{ marginTop: '1.5rem' }}>
          <h3 style={{ fontFamily: "'Noto Serif Hebrew', serif", color: 'var(--brand-dark)', fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.2rem', borderBottom: '2px solid var(--brand-mid)', paddingBottom: '0.5rem' }}>
            שאלות רב-בררתיות
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {questions.map((q) => (
              <div key={q.num} style={{ background: 'rgba(196,149,106,0.06)', borderRadius: '0.75rem', padding: '1rem 1.2rem', border: '1px solid rgba(196,149,106,0.15)' }}>
                {/* Question header with circled number */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem', marginBottom: '0.75rem' }}>
                  <span style={{
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                    minWidth: '2rem', height: '2rem', borderRadius: '50%',
                    background: 'var(--brand-dark)', color: 'white',
                    fontSize: '0.85rem', fontWeight: 700, flexShrink: 0
                  }}>{q.num}</span>
                  <span style={{ fontFamily: "'Assistant', sans-serif", fontSize: '1.05rem', fontWeight: 700, color: 'var(--brand-dark)', lineHeight: 1.6 }}>{q.text}</span>
                </div>
                {/* Answers */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', paddingRight: '2.75rem' }}>
                  {q.answers.map((ans) => (
                    <div key={ans.letter} style={{
                      display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
                      padding: '0.35rem 0.6rem', borderRadius: '0.4rem',
                      background: ans.correct ? 'rgba(34,197,94,0.12)' : 'transparent',
                      border: ans.correct ? '1px solid rgba(34,197,94,0.4)' : '1px solid transparent',
                    }}>
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                        minWidth: '1.5rem', height: '1.5rem', borderRadius: '50%',
                        background: ans.correct ? 'rgba(34,197,94,0.85)' : 'rgba(196,149,106,0.2)',
                        color: ans.correct ? 'white' : 'var(--brand-dark)',
                        fontSize: '0.75rem', fontWeight: 700, flexShrink: 0
                      }}>{ans.letter}</span>
                      <span style={{
                        fontFamily: "'Assistant', sans-serif",
                        fontSize: '0.95rem',
                        color: ans.correct ? 'oklch(0.35 0.12 145)' : '#4A3728',
                        fontWeight: ans.correct ? 600 : 400,
                        lineHeight: 1.6
                      }}>{ans.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {postQuiz && (
        <div style={{ marginTop: '2rem', padding: '1.2rem 1.4rem', background: 'rgba(196,149,106,0.06)', borderRadius: '0.75rem', borderRight: '4px solid var(--brand-mid)' }}>
          {(() => {
            const lines = postQuiz.split('\n');
            const elements: React.ReactNode[] = [];
            let key = 0;
            for (const line of lines) {
              const trimmed = line.trim();
              if (!trimmed) continue;
              // Check if line starts with a quoted saying (opening ")
              const quoteMatch = trimmed.match(/^"(.+)"[.!]?\s*(.*)$/);
              if (quoteMatch) {
                const saying = quoteMatch[1];
                const source = quoteMatch[2].trim();
                elements.push(
                  <div key={key++} style={{ marginBottom: '1rem' }}>
                    <div style={{
                      fontFamily: "'Noto Serif Hebrew', serif",
                      fontSize: '1.05rem',
                      fontWeight: 700,
                      color: 'var(--brand-dark)',
                      lineHeight: 1.7,
                      marginBottom: source ? '0.2rem' : 0,
                    }}>
                      &ldquo;{saying}&rdquo;
                    </div>
                    {source && (
                      <div style={{
                        fontFamily: "'Assistant', sans-serif",
                        fontSize: '0.8rem',
                        color: 'rgba(74,55,40,0.65)',
                        lineHeight: 1.5,
                      }}>
                        ({source})
                      </div>
                    )}
                  </div>
                );
              } else if (trimmed.endsWith(':') || trimmed === 'משפטי סיום:') {
                // Section header
                elements.push(
                  <h4 key={key++} style={{
                    fontFamily: "'Noto Serif Hebrew', serif",
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: 'var(--brand-mid)',
                    marginBottom: '0.8rem',
                    borderBottom: '1px solid rgba(196,149,106,0.3)',
                    paddingBottom: '0.3rem',
                  }}>{trimmed}</h4>
                );
              } else {
                elements.push(
                  <p key={key++} style={{ fontFamily: "'Assistant', sans-serif", fontSize: '0.9rem', color: '#4A3728', marginBottom: '0.5rem' }}>{trimmed}</p>
                );
              }
            }
            return <>{elements}</>;
          })()}
        </div>
      )}
    </>
  );
}
import { BookOpen, ArrowLeft, Search, Tag, Share2, Copy, Check, Facebook, Volume2, VolumeX, Pause, Play, Heart } from "lucide-react";
import Navbar from "@/components/Navbar";
import WhatsAppFloat from "@/components/WhatsAppFloat";
import { Link, useParams, useLocation } from "wouter";

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const { ref, inView } = useInView();
  return (
    <div ref={ref} className={className} style={{
      opacity: inView ? 1 : 0,
      transform: inView ? "translateY(0)" : "translateY(24px)",
      transition: `opacity 0.6s cubic-bezier(0.23,1,0.32,1) ${delay}ms, transform 0.6s cubic-bezier(0.23,1,0.32,1) ${delay}ms`,
    }}>
      {children}
    </div>
  );
}

const categories = ["הכל", "גישור ויישוב סכסוכים", "הלכתיים - בין בני זוג", "טיפול זוגי בנישואין", "משפטיים", "פסיכולוגיה יהודית", "פרקים בתניא"];

// Mini copy button for article cards
// ── FAVORITES ──────────────────────────────────────────────────────────────
function useFavorites() {
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('article-favorites') || '[]');
      return Array.isArray(saved) ? saved.filter((value): value is string => typeof value === 'string') : [];
    } catch { return []; }
  });

  const toggle = (slug: string) => {
    setFavorites(prev => {
      const next = prev.includes(slug) ? prev.filter(s => s !== slug) : [...prev, slug];
      try { localStorage.setItem('article-favorites', JSON.stringify(next)); } catch { /* Favorites still work for this visit. */ }
      return next;
    });
  };

  const isFav = (slug: string) => favorites.includes(slug);
  return { favorites, toggle, isFav };
}

function FavoriteButton({ slug, title, onToggle, isFav }: { slug: string; title: string; onToggle: (slug: string) => void; isFav: boolean }) {
  const [animate, setAnimate] = useState(false);

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setAnimate(true);
    setTimeout(() => setAnimate(false), 400);
    onToggle(slug);
  };

  return (
    <button
      onClick={handleClick}
      title={isFav ? 'הסר ממועדפים' : 'שמור למועדפים'}
      className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      style={{
        background: isFav ? 'rgba(220,38,38,0.12)' : 'rgba(196,149,106,0.12)',
        color: isFav ? '#dc2626' : 'var(--brand-mid)',
        transform: animate ? 'scale(1.3)' : 'scale(1)',
        transition: 'transform 0.2s cubic-bezier(0.23,1,0.32,1), background 0.2s, color 0.2s',
      }}
    >
      <Heart size={12} fill={isFav ? '#dc2626' : 'none'} />
    </button>
  );
}

function CardCopyButton({ title, slug }: { title: string; slug: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = new URL(`/articles/${encodeURIComponent(slug)}`, window.location.origin).href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      title={copied ? 'הועתק!' : 'העתק קישור'}
      className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
      style={{ background: copied ? '#6B7C5C' : 'var(--brand-gold)', color: 'white' }}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />}
    </button>
  );
}

// Share buttons component
function ShareButtons({ title, url }: { title: string; url?: string }) {
  const [copied, setCopied] = useState(false);
  const pageUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const encodedUrl = encodeURIComponent(pageUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(pageUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const el = document.createElement("textarea");
      el.value = pageUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div className="flex items-center gap-2" dir="rtl">
      <span className="text-xs font-medium flex items-center gap-1" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
        <Share2 size={13} />
        שתף:
      </span>
      {/* WhatsApp */}
      <a
        href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        title="שתף בוואטסאפ"
        className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        style={{ background: "#25D366", color: "white" }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
      {/* Facebook */}
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        title="שתף בפייסבוק"
        className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        style={{ background: "#1877F2", color: "white" }}
      >
        <Facebook size={15} />
      </a>
      {/* Copy link */}
      <button
        onClick={handleCopy}
        title={copied ? "הועתק!" : "העתק קישור"}
        className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
        style={{ background: copied ? "#6B7C5C" : "var(--brand-gold)", color: "white" }}
      >
        {copied ? <Check size={14} /> : <Copy size={14} />}
      </button>
    </div>
  );
}

// Article modal component
// TTS hook — uses server-side Google Translate TTS proxy
// Works on all devices including iOS Safari and Android Chrome
function useTTS(text: string, audioSrc?: string) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const requestRef = useRef<AbortController | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const generationRef = useRef(0);

  const release = () => {
    generationRef.current++;
    requestRef.current?.abort();
    requestRef.current = null;
    const audio = audioRef.current;
    if (audio) {
      audio.onended = audio.onerror = audio.oncanplay = null;
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
      audioRef.current = null;
    }
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    objectUrlRef.current = null;
  };
  const stop = () => {
    release();
    setIsPlaying(false); setIsPaused(false); setIsLoading(false);
  };
  const play = async () => {
    stop();
    const generation = generationRef.current;
    const current = () => generation === generationRef.current;
    setIsLoading(true);
    try {
      let source = audioSrc;
      if (!source) {
        const plainText = text.replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1')
          .replace(/#{1,6}\s/g, '').replace(/---+/g, '').replace(/\n{2,}/g, '. ').replace(/\n/g, ' ').trim();
        const controller = new AbortController();
        requestRef.current = controller;
        const res = await fetch('/api/tts', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: plainText }), signal: controller.signal,
        });
        if (!res.ok) throw new Error('TTS request failed');
        const data = await res.json() as { audio: string; mimeType: string };
        if (!current()) return;
        const binary = atob(data.audio);
        const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
        source = URL.createObjectURL(new Blob([bytes], { type: data.mimeType }));
        objectUrlRef.current = source;
      }
      if (!current()) return;
      const audio = new Audio(source);
      audioRef.current = audio;
      audio.onended = stop;
      audio.onerror = stop;
      audio.oncanplay = () => { if (current()) setIsLoading(false); };
      await audio.play();
      if (current()) { setIsPlaying(true); setIsLoading(false); }
    } catch {
      if (current()) stop();
    }
  };
  const pause = () => {
    if (audioRef.current && isPlaying) { audioRef.current.pause(); setIsPaused(true); }
  };
  const resume = async () => {
    const audio = audioRef.current;
    if (!audio || !isPaused) return;
    try { await audio.play(); if (audioRef.current === audio) setIsPaused(false); }
    catch { stop(); }
  };
  useEffect(() => { stop(); return release; }, [text, audioSrc]);
  return { isPlaying, isPaused, isLoading, play, pause, resume, stop };
}

function ArticleModal({ article, articles, onClose }: { article: PublicArticle | null; articles: PublicArticle[]; onClose: () => void }) {
  const returnFocusRef = useRef<HTMLElement | null>(null);

  // TTS hook — must be called unconditionally
  const tts = useTTS(article?.content || article?.excerpt || '', (article as any)?.audioSrc);

  // Stop TTS when modal closes
  const handleClose = () => { tts.stop(); onClose(); };

  if (!article) return null;

  // Build the canonical article URL for sharing
  const slug = (article as any).slug;
  const articleUrl = slug
    ? `${window.location.origin}/articles/${slug}`
    : window.location.href;

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) handleClose(); }}>
    <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/70" />
    <Dialog.Content aria-describedby={undefined}
      onOpenAutoFocus={() => { returnFocusRef.current = document.activeElement as HTMLElement; }}
      onCloseAutoFocus={(event) => { event.preventDefault(); returnFocusRef.current?.focus(); }}
      className="fixed inset-0 z-[60] flex items-start justify-center p-3 sm:p-4 pt-4 sm:pt-16 overflow-y-auto"
      onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}
    >
      <div
        className="relative w-full max-w-3xl rounded-2xl overflow-hidden shadow-2xl"
        style={{ background: "white" }}
      >
        {/* Close button */}
        <button
          onClick={handleClose}
          className="absolute top-4 left-4 z-10 w-9 h-9 rounded-full flex items-center justify-center transition-all hover:scale-110"
          style={{ background: "rgba(0,0,0,0.3)", color: "white" }}
          aria-label="סגור"
        >
          ✕
        </button>

        {/* Image */}
        {article.img && (
          <div className="aspect-[16/7] overflow-hidden">
            <img src={article.img} alt={article.title} className="w-full h-full object-cover" />
          </div>
        )}

        {/* Content */}
        <div className="p-4 sm:p-8 text-right" dir="rtl">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-xs px-3 py-1 rounded-full" style={{ background: "rgba(196,149,106,0.15)", color: "var(--brand-gold)", fontFamily: "'Assistant', sans-serif" }}>
              {article.category}
            </span>
            <span className="text-xs" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>{article.date}</span>
          </div>
          <div className="flex flex-col sm:flex-row items-start justify-between mb-6 gap-3">
            <Dialog.Title asChild><h2 className="text-2xl md:text-3xl font-bold flex-1 min-w-0 break-words" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>
              {article.title}
            </h2></Dialog.Title>
            {/* TTS Button — server-side, works on all devices */}
            <div className="flex items-center gap-2 flex-shrink-0 mt-1">
              {tts.isLoading ? (
                <button
                  disabled
                  className="flex items-center gap-2 rounded-full font-medium"
                  style={{
                    background: "rgba(196,149,106,0.1)",
                    color: "rgba(196,149,106,0.5)",
                    border: "1px solid rgba(196,149,106,0.2)",
                    padding: "10px 16px",
                    fontSize: "15px",
                    minWidth: "90px",
                    minHeight: "44px",
                    cursor: "wait",
                  }}
                >
                  <svg className="animate-spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                  </svg>
                  <span style={{ fontFamily: "'Assistant', sans-serif" }}>טוען...</span>
                </button>
              ) : !tts.isPlaying ? (
                <button
                  onClick={tts.play}
                  className="flex items-center gap-2 rounded-full font-medium transition-all active:scale-95"
                  style={{
                    background: "rgba(196,149,106,0.15)",
                    color: "var(--brand-gold)",
                    border: "1px solid rgba(196,149,106,0.3)",
                    padding: "10px 16px",
                    fontSize: "15px",
                    minWidth: "80px",
                    minHeight: "44px",
                    touchAction: "manipulation",
                    WebkitTapHighlightColor: "transparent",
                    cursor: "pointer",
                  }}
                  aria-label="האזן למאמר"
                >
                  <Volume2 size={18} />
                  <span style={{ fontFamily: "'Assistant', sans-serif" }}>האזן</span>
                </button>
              ) : (
                <div className="flex items-center gap-1">
                  <button
                    onClick={tts.isPaused ? tts.resume : tts.pause}
                    className="flex items-center gap-1 rounded-full font-medium transition-all active:scale-95"
                    style={{
                      background: "rgba(196,149,106,0.2)",
                      color: "var(--brand-gold)",
                      border: "1px solid rgba(196,149,106,0.4)",
                      padding: "10px 14px",
                      fontSize: "14px",
                      minHeight: "44px",
                      touchAction: "manipulation",
                      WebkitTapHighlightColor: "transparent",
                      cursor: "pointer",
                    }}
                    aria-label={tts.isPaused ? "המשך הקראה" : "השהה הקראה"}
                  >
                    {tts.isPaused ? <Play size={16} /> : <Pause size={16} />}
                    <span style={{ fontFamily: "'Assistant', sans-serif" }}>{tts.isPaused ? "המשך" : "השהה"}</span>
                  </button>
                  <button
                    onClick={tts.stop}
                    className="rounded-full flex items-center justify-center transition-all active:scale-95"
                    style={{
                      background: "rgba(196,149,106,0.1)",
                      color: "var(--brand-mid)",
                      width: "44px",
                      height: "44px",
                      touchAction: "manipulation",
                      WebkitTapHighlightColor: "transparent",
                      cursor: "pointer",
                    }}
                    aria-label="עצור הקראה"
                  >
                    <VolumeX size={16} />
                  </button>
                </div>
              )}
            </div>
          </div>
          <div
            className="text-base leading-loose prose prose-sm max-w-none text-justify article-content"
            style={{ color: "#3A2A1E", fontFamily: "'Assistant', sans-serif", textAlignLast: "right" }}
          >
            <ArticleContent content={article.content || article.excerpt} />
          </div>
          {relatedArticles(articles, article).length > 0 && (
            <section className="mt-6 pt-5 border-t" aria-label="מאמרים באותו נושא">
              <h3 className="font-bold text-lg mb-3">מאמרים נוספים בנושא</h3>
              <ul className="space-y-2">
                {relatedArticles(articles, article).map(related => (
                  <li key={related.slug}><a className="underline underline-offset-4" href={"/articles/" + encodeURIComponent(related.slug)}>{related.title}</a></li>
                ))}
              </ul>
            </section>
          )}
          {/* Share buttons */}
          <div className="mt-6 pt-5 border-t" style={{ borderColor: "rgba(196,149,106,0.15)" }}>
            <ShareButtons title={article.title} url={articleUrl} />
          </div>

          <div className="mt-5 pt-5 border-t flex flex-wrap gap-4 items-center justify-between" style={{ borderColor: "rgba(196,149,106,0.2)" }}>
            <a
              href="/#contact"
              className="btn-cta"
              onClick={onClose}
            >
              לפגישת ייעוץ חינם
              <ArrowLeft size={16} />
            </a>
            <span className="text-sm" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>
              מאיר שמעון עשור
            </span>
          </div>
        </div>
      </div>
    </Dialog.Content>
    </Dialog.Portal>
    </Dialog.Root>
  );
}

export default function ArticlesPage() {
  const { articles, isLoading, isError, refetch } = usePublishedArticles();
  const [activeCategory, setActiveCategory] = useState("הכל");
  const [search, setSearch] = useState("");
  const [showFavOnly, setShowFavOnly] = useState(false);
  const { favorites, toggle: toggleFav, isFav } = useFavorites();
  const params = useParams<{ slug?: string }>();

  const [, navigate] = useLocation();
  const selectedArticle = articles.find(a => a.slug === params.slug) ?? null;
  const detail = useMemo(() => selectedArticle ? detailSeo("article", {
    slug: selectedArticle.slug, title: selectedArticle.title,
    description: selectedArticle.excerpt || selectedArticle.content.replace(/\s+/g, " ").slice(0, 150),
    image: selectedArticle.img,
  }) : params.slug && !isLoading && !isError ? { ...pageSeo(""), title: "המאמר אינו זמין | נתיב למשפחה" } : null, [selectedArticle, params.slug, isLoading, isError]);
  useSEO("articles", detail, !!params.slug && (isLoading || isError));

  const parseDate = (d: string): number => {
    const MONTHS: Record<string, number> = {
      "ינואר": 0, "פברואר": 1, "מרץ": 2, "אפריל": 3, "מאי": 4, "יוני": 5,
      "יולי": 6, "אוגוסט": 7, "ספטמבר": 8, "אוקטובר": 9, "נובמבר": 10, "דצמבר": 11,
    };
    // Format 1: "יוני 24, 2026"
    const m1 = d.match(/^(\S+)\s+(\d+),\s*(\d{4})$/);
    if (m1) return new Date(parseInt(m1[3]), MONTHS[m1[1]] ?? 0, parseInt(m1[2])).getTime();
    // Format 2: "24 יוני 2026"
    const m2 = d.match(/^(\d+)\s+(\S+)\s+(\d{4})$/);
    if (m2) return new Date(parseInt(m2[3]), MONTHS[m2[2]] ?? 0, parseInt(m2[1])).getTime();
    return 0;
  };

  const filtered = articles
    .filter((a) => {
      const matchCat = activeCategory === "הכל" || a.category === activeCategory;
      const matchSearch = a.title.includes(search) || a.excerpt.includes(search);
      const matchFav = !showFavOnly || isFav((a as any).slug);
      return matchCat && matchSearch && matchFav;
    })
    .sort((a, b) => parseDate(b.date) - parseDate(a.date));

  return (
    <div className="min-h-screen" dir="rtl" style={{ background: "var(--brand-cream)" }}>
      <Navbar />

      {isLoading && <p role="status" className="container py-4">טוען מאמרים…</p>}
      {isError && <div role="alert" className="container py-4">לא ניתן לטעון את המאמרים כרגע. <button onClick={() => void refetch()}>ניסיון נוסף</button></div>}
      {!isLoading && !isError && params.slug && !articles.some(a => a.slug === params.slug) && <p role="status" className="container py-4">המאמר אינו זמין לפרסום.</p>}
      {/* Hero */}
      <section
        className="relative overflow-hidden"
        style={{ minHeight: "520px", background: "#1a0f08" }}
      >
        {/* Background image with parallax feel */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(/manus-storage/gisor_824a9e3f.png)`,
            backgroundSize: "cover",
            backgroundPosition: "center 30%",
            filter: "brightness(0.45) saturate(0.8)",
          }}
        />
        {/* Rich gradient overlay — dark on right (text side), lighter on left */}
        <div
          className="absolute inset-0"
          style={{
            background: "linear-gradient(105deg, rgba(10,5,2,0.15) 0%, rgba(30,16,8,0.55) 35%, rgba(42,22,10,0.93) 65%, rgba(42,22,10,0.98) 100%)",
          }}
        />
        {/* Decorative gold vertical line */}
        <div
          className="absolute top-0 bottom-0"
          style={{ right: "calc(50% + 80px)", width: "1px", background: "linear-gradient(to bottom, transparent, rgba(196,149,106,0.4) 30%, rgba(196,149,106,0.4) 70%, transparent)", display: "none" }}
        />
        {/* Subtle radial glow behind text */}
        <div
          className="absolute"
          style={{
            top: "50%", right: 0, transform: "translateY(-50%)",
            width: "60%", height: "120%",
            background: "radial-gradient(ellipse at right center, rgba(196,149,106,0.08) 0%, transparent 70%)",
            pointerEvents: "none",
          }}
        />

        <div className="relative z-10 container mx-auto px-4" style={{ paddingTop: "140px", paddingBottom: "72px" }}>
          <div className="flex flex-col items-end text-right max-w-2xl mr-0 ml-auto">
            {/* Breadcrumb */}
            <AnimatedSection delay={80}>
              <Link href="/">
                <a
                  className="inline-flex items-center gap-2 text-sm mb-7 group"
                  style={{ color: "rgba(196,149,106,0.75)", fontFamily: "'Assistant', sans-serif", letterSpacing: "0.02em" }}
                >
                  <span className="group-hover:opacity-100 opacity-80 transition-opacity">חזרה לדף הבית</span>
                  <ArrowLeft size={13} style={{ transform: "rotate(180deg)", transition: "transform 0.2s" }} className="group-hover:-translate-x-1" />
                </a>
              </Link>
            </AnimatedSection>

            {/* Badge */}
            <AnimatedSection delay={140}>
              <div
                className="inline-flex items-center gap-2.5 px-5 py-2 rounded-full text-sm font-semibold mb-6"
                style={{
                  background: "rgba(196,149,106,0.15)",
                  color: "#e8c48a",
                  border: "1px solid rgba(196,149,106,0.35)",
                  fontFamily: "'Assistant', sans-serif",
                  backdropFilter: "blur(8px)",
                  letterSpacing: "0.03em",
                }}
              >
                <BookOpen size={14} />
                מאמרים מקצועיים
              </div>
            </AnimatedSection>

            {/* Headline */}
            <AnimatedSection delay={200}>
              <h1
                className="font-black text-white mb-2 leading-tight"
                style={{
                  fontFamily: "'Noto Serif Hebrew', serif",
                  fontSize: "clamp(2.6rem, 6vw, 4.2rem)",
                  textShadow: "0 4px 32px rgba(0,0,0,0.5)",
                  lineHeight: 1.15,
                }}
              >
                ידע שמחזק אתכם
              </h1>
            </AnimatedSection>

            {/* Gold underline accent */}
            <AnimatedSection delay={260}>
              <div
                style={{
                  height: "3px",
                  width: "72px",
                  background: "linear-gradient(to left, #C4956A, #e8c48a)",
                  borderRadius: "2px",
                  marginBottom: "20px",
                  marginRight: "2px",
                }}
              />
            </AnimatedSection>

            {/* Subtitle */}
            <AnimatedSection delay={320}>
              <p
                className="leading-relaxed mb-10"
                style={{
                  fontFamily: "'Assistant', sans-serif",
                  fontSize: "1.1rem",
                  color: "rgba(255,255,255,0.78)",
                  maxWidth: "520px",
                  lineHeight: 1.75,
                }}
              >
                {filtered.length} מאמרים מקצועיים בנושאי גישור, טיפול זוגי, ייעוץ משפטי, הלכה ופסיכולוגיה יהודית — מאת מאיר שמעון עשור.
              </p>
            </AnimatedSection>

            {/* Stats row */}
            <AnimatedSection delay={400}>
              <div className="flex gap-8 flex-wrap justify-end">
                {[
                  { num: `${articles.length}`, label: "מאמרים" },
                  { num: "5", label: "תחומי עיסוק" },
                  { num: "28+", label: "שנות ניסיון" },
                ].map((s) => (
                  <div key={s.label} className="text-right">
                    <div
                      className="font-black leading-none mb-1"
                      style={{ fontFamily: "'Noto Serif Hebrew', serif", fontSize: "1.9rem", color: "#C4956A" }}
                    >
                      {s.num}
                    </div>
                    <div
                      style={{ fontFamily: "'Assistant', sans-serif", fontSize: "0.8rem", color: "rgba(255,255,255,0.55)", letterSpacing: "0.04em" }}
                    >
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            </AnimatedSection>
          </div>
        </div>

        {/* Bottom fade to cream */}
        <div
          className="absolute bottom-0 left-0 right-0"
          style={{ height: "64px", background: "linear-gradient(to bottom, transparent, var(--brand-cream))" }}
        />
      </section>

      {/* Filters */}
      <section className="py-6 sticky top-16 z-30 shadow-sm" style={{ background: "white", borderBottom: "1px solid rgba(196,149,106,0.15)" }}>
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative w-full md:w-72">
              <Search size={16} className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color: "var(--brand-mid)" }} />
              <input
                type="text"
                placeholder="חיפוש מאמרים..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pr-9 pl-4 py-2.5 rounded-xl text-sm outline-none"
                style={{
                  border: "1px solid rgba(196,149,106,0.3)",
                  fontFamily: "'Assistant', sans-serif",
                  color: "var(--brand-dark)",
                  background: "var(--brand-cream)",
                }}
              />
            </div>
            {/* Favorites toggle */}
            <div className="flex items-center justify-end mb-3">
              <button
                onClick={() => setShowFavOnly(f => !f)}
                className="flex items-center gap-2 px-4 py-1.5 rounded-full text-sm font-medium transition-all"
                style={{
                  background: showFavOnly ? 'rgba(220,38,38,0.1)' : 'var(--brand-cream)',
                  color: showFavOnly ? '#dc2626' : 'var(--brand-dark)',
                  border: showFavOnly ? '1px solid rgba(220,38,38,0.3)' : '1px solid rgba(196,149,106,0.3)',
                  fontFamily: "'Assistant', sans-serif",
                }}
              >
                <Heart size={14} fill={showFavOnly ? '#dc2626' : 'none'} />
                {showFavOnly ? `המועדפים שלי (${favorites.length})` : 'הצג מועדפים בלבד'}
              </button>
            </div>
            {/* Categories */}
            <div className="flex flex-wrap gap-2 justify-end">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
                  style={{
                    background: activeCategory === cat ? "var(--brand-gold)" : "var(--brand-cream)",
                    color: activeCategory === cat ? "white" : "var(--brand-dark)",
                    border: "1px solid rgba(196,149,106,0.3)",
                    fontFamily: "'Assistant', sans-serif",
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Articles grid */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <BookOpen size={40} className="mx-auto mb-4 opacity-30" style={{ color: "var(--brand-mid)" }} />
              <p style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>לא נמצאו מאמרים תואמים</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((a, i) => (
                <AnimatedSection key={a.title} delay={i * 50}>
                  <div
                    className="block w-full text-right rounded-2xl overflow-hidden group transition-all duration-300 hover:-translate-y-2 hover:shadow-xl"
                    style={{ background: "white", border: "1px solid rgba(196,149,106,0.15)", boxShadow: "0 2px 12px rgba(92,64,51,0.06)" }}
                  >
                    <Link
                      href={`/articles/${encodeURIComponent(a.slug)}`}
                      className="block w-full text-right cursor-pointer"
                    >
                      <div className="aspect-[16/9] overflow-hidden">
                        <img
                          src={a.img}
                          loading="lazy" decoding="async"
                          alt={a.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
                        />
                      </div>
                      <div className="p-5 pb-3 text-right">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs px-2.5 py-1 rounded-full" style={{ background: "rgba(196,149,106,0.12)", color: "var(--brand-gold)", fontFamily: "'Assistant', sans-serif" }}>
                            <Tag size={10} className="inline ml-1" />
                            {a.category}
                          </span>
                          <span className="text-xs" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>{a.date}</span>
                        </div>
                        <h3 className="font-bold text-base leading-snug mb-2" style={{ color: "var(--brand-dark)", fontFamily: "'Noto Serif Hebrew', serif" }}>
                          {a.title}
                        </h3>
                        <p className="text-sm leading-relaxed mb-3 line-clamp-3" style={{ color: "#4A3728", fontFamily: "'Assistant', sans-serif" }}>
                          {a.excerpt}
                        </p>
                        <div className="flex items-center gap-1 text-sm font-medium" style={{ color: "var(--brand-gold)" }}>
                          קרא עוד
                          <ArrowLeft size={14} />
                        </div>
                      </div>
                    </Link>
                    {/* Mini share + favorite buttons on card */}
                    <div className="px-5 pb-4 pt-2 border-t flex items-center gap-2" style={{ borderColor: "rgba(196,149,106,0.12)" }} dir="rtl">
                      <FavoriteButton
                        slug={(a as any).slug}
                        title={a.title}
                        onToggle={toggleFav}
                        isFav={isFav((a as any).slug)}
                      />
                      <span className="text-xs mr-1" style={{ color: "var(--brand-mid)", fontFamily: "'Assistant', sans-serif" }}>שתף:</span>
                      <a
                        href={`https://wa.me/?text=${encodeURIComponent(a.title)}%20${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/articles/${(a as any).slug}` : '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="שתף בוואטסאפ"
                        onClick={(e) => e.stopPropagation()}
                        className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                        style={{ background: "#25D366", color: "white" }}
                      >
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                        </svg>
                      </a>
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(typeof window !== 'undefined' ? `${window.location.origin}/articles/${(a as any).slug}` : '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="שתף בפייסבוק"
                        onClick={(e) => e.stopPropagation()}
                        className="w-7 h-7 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
                        style={{ background: "#1877F2", color: "white" }}
                      >
                        <Facebook size={13} />
                      </a>
                      <CardCopyButton title={a.title} slug={a.slug} />
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16" style={{ background: "var(--brand-dark)" }}>
        <div className="container mx-auto px-4 text-center">
          <AnimatedSection>
            <h2 className="text-2xl font-bold text-white mb-3" style={{ fontFamily: "'Noto Serif Hebrew', serif" }}>
              יש לך שאלה שלא מצאת תשובה?
            </h2>
            <p className="text-white/70 mb-6" style={{ fontFamily: "'Assistant', sans-serif" }}>
              פגישת ייעוץ ראשונית ללא עלות וללא התחייבות
            </p>
            <a href="/#contact" className="btn-cta">
              קבע פגישה עכשיו
              <ArrowLeft size={16} />
            </a>
          </AnimatedSection>
        </div>
      </section>

      {/* Article Modal */}
      <ArticleModal article={selectedArticle} articles={articles} onClose={() => navigate("/articles")} />

      <WhatsAppFloat />
    </div>
  );
}

