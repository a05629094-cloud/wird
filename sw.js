/* wird - opens instantly, updates in the background.
   The page shell is served from the cache first (stale-while-revalidate), so
   opening the app never waits on the network; a new build is downloaded in the
   background and shows up on the next open. The cache is also the offline
   copy. A first visit with no cache and no network gets a small retry page
   instead of a blank screen, and a slow first download is cut off so the
   loader cannot sit there forever.
   Scripts and styles are network-first, so a fixed or newly added module shows
   up on the next open instead of being pinned by an old cache.
   When a newer worker takes over from an older one it deletes the old caches
   and takes control immediately. */
const CACHE = 'wird-v22';
const SHELL = './index.html';
const NET_TIMEOUT = 8000;
const ASSETS = ['./', './index.html', './install-app.js?v=1', './status-videos.js?v=1', './manifest.webmanifest?v=15', './icon-192.png?v=15', './icon-512.png?v=15', './icon-512-maskable.png?v=15'];

const OFFLINE_HTML = '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8">' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="theme-color" content="#0e6a5b"><title>وِرد</title>' +
  '<style>html,body{margin:0;height:100%;background:#f7f3ea;color:#0e6a5b;' +
  'font-family:system-ui,-apple-system,"Segoe UI",Tahoma,sans-serif}' +
  '.w{height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
  'gap:14px;text-align:center;padding:24px}' +
  '.m{font-size:26px;font-weight:700}.t{font-size:14px;color:#5c6b66;line-height:1.9}' +
  'button{font:inherit;font-size:14px;font-weight:700;color:#fff;background:#0e6a5b;border:0;' +
  'border-radius:12px;padding:12px 22px}</style></head><body>' +
  '<div class="w"><div class="m">وِرد</div>' +
  '<div class="t">مفيش اتصال بالإنترنت دلوقتي.<br>أول ما الشبكة ترجع التطبيق هيفتح لوحده.</div>' +
  '<button onclick="location.reload()">حاول تاني</button></div>' +
  '<script>setTimeout(function(){location.reload()},6000)<\/script></body></html>';

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(ASSETS)).catch(() => {})
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    const stale = keys.filter((k) => k !== CACHE);
    await Promise.all(stale.map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function scopePath() {
  try { return new URL(self.registration.scope).pathname; } catch (e) { return '/wird/'; }
}

/* الصفحة الرئيسية بس هي اللي بتتخدم من الكاش (index.html).
   أي صفحة تانية (زي privacy.html) بتتفتح من الشبكة عادي، ومش بتتخزن
   مكان التطبيق. */
function isShellRequest(req) {
  const p = new URL(req.url).pathname;
  const scope = scopePath();
  return p === scope || p === scope.replace(/\/$/, '') || p === scope + 'index.html';
}

function cachedShell() {
  return caches.open(CACHE).then((cache) =>
    cache.match(SHELL, { ignoreSearch: true })
      .then((hit) => hit || cache.match('./', { ignoreSearch: true }))
      .then((hit) => hit || cache.match(SHELL))
  ).catch(() => null);
}

function refresh(req) {
  return fetch(req).then(async (resp) => {
    if (resp && resp.ok) {
      try {
        const cache = await caches.open(CACHE);
        await cache.put(SHELL, resp.clone());
      } catch (e) {}
    }
    return resp;
  }).catch(() => null);
}

function withTimeout(promise, ms) {
  return new Promise((resolve) => {
    let settled = false;
    const done = (v) => { if (!settled) { settled = true; resolve(v); } };
    const timer = setTimeout(() => done(null), ms);
    promise.then((v) => { clearTimeout(timer); done(v); })
      .catch(() => { clearTimeout(timer); done(null); });
  });
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const isDocument = req.mode === 'navigate' || req.destination === 'document';
  if (isDocument && !isShellRequest(req)) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).catch(() =>
        caches.match(req, { ignoreSearch: true }).then((hit) => hit || new Response(OFFLINE_HTML, {
          status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' }
        })))
    );
    return;
  }
  if (isDocument) {
    const update = refresh(req);
    event.respondWith((async () => {
      const cached = await cachedShell();
      if (cached) return cached;
      const fresh = await withTimeout(update, NET_TIMEOUT);
      if (fresh) return fresh;
      return new Response(OFFLINE_HTML, {
        status: 200,
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    })());
    event.waitUntil(update.catch(() => {}));
    return;
  }

  const isCode = req.destination === 'script' || req.destination === 'style' ||
    /[.](js|css)$/.test(new URL(req.url).pathname);
  if (isCode) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return resp;
      }).catch(() => caches.match(req))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((resp) => {
        const copy = resp.clone();
        caches.open(CACHE).then((cache) => cache.put(req, copy)).catch(() => {});
        return resp;
      });
    })
  );
});
