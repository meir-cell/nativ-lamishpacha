export { COOKIE_NAME, ONE_YEAR_MS } from "@shared/const";
export const getLoginUrl = () => window.location.pathname.startsWith("/nlp") ? "/nlp" : "/admin";
