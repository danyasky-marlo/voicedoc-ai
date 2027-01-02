/* Veloce Voice service worker.
   - Caches the site shell so the installed web app opens instantly and works with a poor connection.
   - Never touches API calls (they are cross-origin) or admin.html.
   Bump VERSION whenever you deploy a new index.html so installed copies refresh. */
const VERSION = 'v1';
const CACHE = 'veloce-' + VERSION;
const SHELL = ['./', './index.html', './tailwind.css', './manifest.webmanifest', './icon-192.png', './icon-512.png', './og-image.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(SHELL.map((url) => cache.add(url).catch(() => {}))))   // a missing optional file must not break install
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('veloce-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;            // API, fonts, analytics: browser handles them
  if (url.pathname.endsWith('/admin.html') || url.pathname.endsWith('/sw.js')) return;

  if (req.mode === 'navigate') {                              // pages: network first, cached copy when offline
    event.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put('./index.html', copy)); return res; })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  event.respondWith(                                          // static files: cached copy now, refreshed in the background
    caches.match(req).then((cached) => {
      const fresh = fetch(req).then((res) => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
