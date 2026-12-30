import { useEffect, useState } from "react";
import { getAnalyticsChoice, saveAnalyticsChoice, startAnalytics, stopAnalytics, type AnalyticsChoice } from "@/lib/analytics";

export default function AnalyticsPreferences() {
  const [choice, setChoice] = useState<AnalyticsChoice | null>(getAnalyticsChoice);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    if (choice === "allow") startAnalytics(choice);
    else stopAnalytics();
    return stopAnalytics;
  }, [choice]);
  function choose(next: AnalyticsChoice) {
    saveAnalyticsChoice(next);
    setChoice(next);
    setExpanded(false);
  }
  const show = choice === null || expanded;
  return (
    <section dir="rtl" className="bg-[#2C1810] text-center px-4 py-3 text-sm text-white" aria-label="העדפות פרטיות">
      <button type="button" className="underline underline-offset-4" onClick={() => setExpanded(v => !v)} aria-expanded={show}>
        העדפות מדידה ופרטיות
      </button>
      {show && (
        <div className="fixed bottom-24 right-4 left-4 sm:left-auto sm:max-w-md bg-white text-[#3D2314] rounded-2xl border border-[#C4956A]/40 shadow-xl p-4 z-[80] max-h-[60dvh] overflow-y-auto text-right" role="region" aria-label="הסכמה למדידת שימוש">
          <p className="font-bold text-base mb-2">מדידת שימוש באתר (לבחירתך)</p>
          <p className="text-sm leading-relaxed mb-3">באישור בלבד נשתמש ב-Google Analytics ובעוגיות למדידת ביקורים בדף הבית ופעולות פנייה כלליות. לא נשלח שמות, פרטי קשר, תוכן טפסים או כתובות דפים עם פרמטרים. ניתן להמשיך להשתמש באתר ללא מדידה ולשנות בחירה בכל עת כאן. <a className="underline" href="https://policies.google.com/privacy?hl=iw" target="_blank" rel="noopener noreferrer">מדיניות הפרטיות של Google</a>.</p>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="border border-[#3D2314] rounded-lg px-4 py-2 text-sm" onClick={() => choose("allow")}>אישור מדידה</button>
            <button type="button" className="border border-[#3D2314] rounded-lg px-4 py-2 text-sm" onClick={() => choose("deny")}>המשך ללא מדידה</button>
          </div>
        </div>
      )}
    </section>
  );
}
