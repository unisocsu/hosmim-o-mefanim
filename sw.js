/* Game Service Worker — supports GitHub Pages project paths */
const CACHE = 'hosmim-v4';
const CORE = [
  './', './index.html', './manifest.json',
  './three.min.js', './fonts.css',
  './fonts/heebo-400-hebrew.woff2',
  './fonts/heebo-400-latin.woff2',
  './fonts/heebo-400-latin-ext.woff2',
  './fonts/heebo-400-math.woff2',
  './fonts/heebo-400-symbols.woff2',
  './fonts/frank-ruhl-libre-700-hebrew.woff2',
  './fonts/frank-ruhl-libre-700-latin.woff2',
  './fonts/frank-ruhl-libre-700-latin-ext.woff2',
  './intro.mp4', './cops.mp4',
  './icon-192.png', './icon-512.png', './icon-512-maskable.png',
  './privacy.html'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith(
    fetch(req).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match(req).then(r => {
      if (r) return r;
      if (req.mode === 'navigate') {
        return caches.match(new URL('./index.html', self.registration.scope));
      }
      return new Response('', { status: 504, statusText: 'offline' });
    }))
  );
});
