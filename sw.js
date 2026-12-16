const CACHE = 'cardwise-pages-v5';
const FILES = ['index.html', 'picker.html', 'privacy.html', 'styles.css', 'app.js', 'picker.js', 'rewards.js', 'spending-store.js', 'site.js', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
const assets = new Set(FILES.map(file => new URL(file, self.registration.scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll([...assets])).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith('cardwise-pages-') && key !== CACHE)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  url.search = '';
  url.hash = '';
  if (url.href === self.registration.scope) url.pathname += 'index.html';
  if (!assets.has(url.href)) return;

  // Prefer the network so rate updates arrive immediately; use the installed
  // app shell only when offline. Do not cache issuer or other external requests.
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request);
      if (response.ok) {
        const copy = response.clone();
        event.waitUntil(caches.open(CACHE).then(cache => cache.put(url.href, copy)).catch(() => {}));
      }
      return response;
    } catch {
      return await caches.match(url.href) ?? Response.error();
    }
  })());
});
