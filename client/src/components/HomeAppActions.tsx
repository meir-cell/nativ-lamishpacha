import { useEffect, useState } from "react";
import { Download, Mail, MessageCircle, Share2 } from "lucide-react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export default function HomeAppActions() {
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(isStandalone);
  const [showInstructions, setShowInstructions] = useState(false);
  const standaloneQuery = "(display-mode: standalone)";
  const homepage = new URL("/", window.location.origin).href;
  const shareSubject = "נתיב למשפחה – מאיר שמעון עשור";
  const shareMessage = "ממליץ להכיר את אתר נתיב למשפחה: " + homepage;
  const isiOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  useEffect(() => {
    const displayMode = window.matchMedia(standaloneQuery);
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowInstructions(false);
    };
    const onModeChanged = () => setInstalled(isStandalone());
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    displayMode.addEventListener("change", onModeChanged);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      displayMode.removeEventListener("change", onModeChanged);
    };
  }, []);

  async function install() {
    if (!installPrompt) {
      setShowInstructions(v => !v);
      return;
    }
    try {
      await installPrompt.prompt();
      const choice = await installPrompt.userChoice;
      if (choice.outcome === "accepted") setShowInstructions(false);
    } catch {
      setShowInstructions(true);
    } finally {
      setInstallPrompt(null);
    }
  }

  const controlClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";

  return (
    <div dir="rtl" className="mt-6 max-w-xl text-right text-white">
      <div className="flex flex-wrap items-center gap-2">
        {!installed && (
          <button type="button" onClick={install} aria-expanded={showInstructions}
            aria-controls="home-install-help"
            className={controlClass + " bg-white text-[#3D2314] hover:bg-[#F5EFE6] focus-visible:outline-white"}>
            <img src="/icons/nativ-192.png" alt="" width={24} height={24} className="rounded-md object-contain" />
            התקנת האפליקציה
            <Download size={16} aria-hidden="true" />
          </button>
        )}
        <span className="inline-flex items-center gap-1.5 text-sm font-semibold pr-1">
          <Share2 size={16} aria-hidden="true" /> שלחו לחבר:
        </span>
        <a href={"https://wa.me/?text=" + encodeURIComponent(shareMessage)} target="_blank"
          rel="noopener noreferrer" aria-label="שליחת האתר לחבר בוואטסאפ"
          className={controlClass + " border border-white/60 bg-[#176B43] text-white hover:bg-[#125735]"}>
          <MessageCircle size={17} aria-hidden="true" /> וואטסאפ
        </a>
        <a href={"mailto:?subject=" + encodeURIComponent(shareSubject) + "&body=" + encodeURIComponent(shareMessage)}
          aria-label="שליחת האתר לחבר במייל"
          className={controlClass + " border border-white/60 bg-[#3D2314] text-white hover:bg-[#5C4033]"}>
          <Mail size={17} aria-hidden="true" /> מייל
        </a>
      </div>
      <div id="home-install-help" hidden={!showInstructions || installed} className="mt-3 rounded-xl bg-white p-4 text-sm leading-relaxed text-[#3D2314] shadow-lg" role="status">
        <p className="mb-1 font-bold">הוספת נתיב למשפחה למסך הבית</p>
        {isiOS ? (
          <p>פתחו את האתר ב-Safari. לחצו על כפתור השיתוף, בחרו ״הוסף למסך הבית״ ואשרו. הסמל יופיע במסך הבית.</p>
        ) : (
          <p>פתחו את תפריט הדפדפן (⋮) ובחרו ״התקנת אפליקציה״ או ״הוספה למסך הבית״. אם האפשרות אינה מופיעה, נסו לפתוח את האתר ב-Chrome או Edge.</p>
        )}
      </div>
    </div>
  );
}
