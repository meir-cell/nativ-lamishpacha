// Network-only service worker: no caches, no personal/account data retained.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", event => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", event => {
  const url = new URL(event.request.url);
  if (event.request.method !== "GET" || event.request.mode !== "navigate" ||
      url.origin !== self.location.origin || url.pathname !== "/") return;
  event.respondWith(fetch(event.request).catch(() => new Response(
    '<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>נתיב למשפחה</title><body style="font-family:Arial,sans-serif;background:#FDFAF6;color:#3D2314;text-align:center;padding:48px 20px"><h1>נתיב למשפחה</h1><p>אין חיבור לאינטרנט כרגע. לאחר החיבור תוכלו להיכנס לאתר מחדש.</p><a href="/">ניסיון חוזר</a></body></html>',
    { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  )));
});
