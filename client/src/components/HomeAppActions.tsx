import { useEffect, useState } from "react";
import { Download, Mail, MessageCircle, Share2, ChevronDown } from "lucide-react";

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

  const controlClass = "home-hero-utility-button";

  return (
    <details dir="rtl" className="home-hero-utilities">
      <summary><Share2 size={15} aria-hidden="true" /><span>שיתוף האתר והתקנה</span><ChevronDown size={15} aria-hidden="true" /></summary>
      <div className="home-hero-utilities-panel">
      <div className="home-hero-utility-controls">
        {!installed && (
          <button type="button" onClick={install} aria-expanded={showInstructions}
            aria-controls="home-install-help"
            className={controlClass}>
            <img src="/icons/nativ-192.png" alt="" width={24} height={24} className="rounded-md object-contain" />
            התקנת האפליקציה
            <Download size={16} aria-hidden="true" />
          </button>
        )}
        <a href={"https://wa.me/?text=" + encodeURIComponent(shareMessage)} target="_blank"
          rel="noopener noreferrer" aria-label="שליחת האתר לחבר בוואטסאפ"
          className={controlClass}>
          <MessageCircle size={17} aria-hidden="true" /> וואטסאפ
        </a>
        <a href={"mailto:?subject=" + encodeURIComponent(shareSubject) + "&body=" + encodeURIComponent(shareMessage)}
          aria-label="שליחת האתר לחבר במייל"
          className={controlClass}>
          <Mail size={17} aria-hidden="true" /> מייל
        </a>
      </div>
      <div id="home-install-help" hidden={!showInstructions || installed} className="home-hero-install-help" role="status">
        <p className="mb-1 font-bold">הוספת נתיב למשפחה למסך הבית</p>
        {isiOS ? (
          <p>פתחו את האתר ב-Safari. לחצו על כפתור השיתוף, בחרו ״הוסף למסך הבית״ ואשרו. הסמל יופיע במסך הבית.</p>
        ) : (
          <p>פתחו את תפריט הדפדפן (⋮) ובחרו ״התקנת אפליקציה״ או ״הוספה למסך הבית״. אם האפשרות אינה מופיעה, נסו לפתוח את האתר ב-Chrome או Edge.</p>
        )}
      </div>
      </div>
    </details>
  );
}
