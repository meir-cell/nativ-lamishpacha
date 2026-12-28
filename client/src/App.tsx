import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
const NotFound = lazy(() => import("@/pages/NotFound"));
import { Route, Switch, useLocation } from "wouter";
import { applySeo } from "./hooks/useSEO";
import { SEO_PAGES, pageSeo } from "@shared/seo";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import Home from "./pages/Home";
const CoupleTherapy = lazy(() => import("./pages/CoupleTherapy"));
const Mediation = lazy(() => import("./pages/Mediation"));
const LegalAdvice = lazy(() => import("./pages/LegalAdvice"));
const ArticlesPage = lazy(() => import("@/pages/Articles"));
const BooksPage = lazy(() => import("@/pages/Books"));
const FAQPage = lazy(() => import("./pages/FAQ"));
const Admin = lazy(() => import("./pages/Admin"));
const AccessibilityPage = lazy(() => import("./pages/Accessibility"));
import AccessibilityMenu from "./components/AccessibilityMenu";
const Payment = lazy(() => import("./pages/Payment"));
const PaymentSuccess = lazy(() => import("./pages/PaymentSuccess"));
const PaymentError = lazy(() => import("./pages/PaymentError"));
// NLP Practitioner Course pages
const NlpHome = lazy(() => import("./pages/nlp/Home"));
const NlpAdminUpdates = lazy(() => import("./pages/nlp/AdminUpdates"));
const NlpAdminRegistrations = lazy(() => import("./pages/nlp/AdminRegistrations"));
const NlpAdminSurveys = lazy(() => import("./pages/nlp/AdminSurveys"));
const NlpAdminSettings = lazy(() => import("./pages/nlp/AdminSettings"));
const NlpAdminDashboard = lazy(() => import("./pages/nlp/AdminDashboard"));
const NlpAdminPronunciation = lazy(() => import("./pages/nlp/AdminPronunciation"));
const NlpAdminTtsEditor = lazy(() => import("./pages/nlp/AdminTtsEditor"));
const NlpChatPage = lazy(() => import("./pages/nlp/NlpChatPage"));
const NlpTerms = lazy(() => import("./pages/nlp/Terms"));
const NlpUnsubscribe = lazy(() => import("./pages/nlp/Unsubscribe"));
const NlpForgotPassword = lazy(() => import("./pages/nlp/ForgotPassword"));
const NlpResetPassword = lazy(() => import("./pages/nlp/ResetPassword"));
const NlpAccessibility = lazy(() => import("./pages/nlp/Accessibility"));
function Router() {
  const [location] = useLocation();
  useEffect(() => {
    if (location === "/accessibility") applySeo(pageSeo("accessibility"));
    else if (!SEO_PAGES.some(p => p.path === location) && !/^\/(articles|books)\/[^/]+$/.test(location)) applySeo(pageSeo(""));
  }, [location]);
  // make sure to consider if you need authentication for certain routes
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/tipul-zugi"} component={CoupleTherapy} />
      <Route path={"/gishur"} component={Mediation} />
      <Route path={"/yiutz-mishpati"} component={LegalAdvice} />
      <Route path={"/articles"} component={ArticlesPage} />
      <Route path={"/articles/:slug"} component={ArticlesPage} />
      <Route path={"/books"} component={BooksPage} />
      <Route path={"/books/:slug"} component={BooksPage} />
      <Route path={"/faq"} component={FAQPage} />
      <Route path={"/admin"} component={Admin} />
      <Route path={"/accessibility"} component={AccessibilityPage} />
      <Route path={"/payment"} component={Payment} />
      <Route path={"/payment-success"} component={PaymentSuccess} />
      <Route path={"/payment-error"} component={PaymentError} />
      <Route path={"/payment-cancel"} component={PaymentError} />
      {/* NLP Practitioner Course routes */}
      <Route path={"/nlp"} component={NlpHome} />
      <Route path={"/nlp/admin"} component={NlpAdminDashboard} />
      <Route path={"/nlp/admin/updates"} component={NlpAdminUpdates} />
      <Route path={"/nlp/admin/registrations"} component={NlpAdminRegistrations} />
      <Route path={"/nlp/admin/surveys"} component={NlpAdminSurveys} />
      <Route path={"/nlp/admin/settings"} component={NlpAdminSettings} />
      <Route path={"/nlp/admin/pronunciation"} component={NlpAdminPronunciation} />
      <Route path={"/nlp/admin/tts-editor"} component={NlpAdminTtsEditor} />
      <Route path={"/nlp/chat"} component={NlpChatPage} />
      <Route path={"/nlp/terms"} component={NlpTerms} />
      <Route path={"/nlp/unsubscribe"} component={NlpUnsubscribe} />
      <Route path={"/nlp/forgot-password"} component={NlpForgotPassword} />
      <Route path={"/nlp/reset-password"} component={NlpResetPassword} />
      <Route path={"/nlp/accessibility"} component={NlpAccessibility} />
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <AccessibilityMenu />
          <Suspense fallback={<div role="status" aria-live="polite" className="min-h-screen flex items-center justify-center" dir="rtl">טוען את העמוד…</div>}>
            <Router />
          </Suspense>
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
