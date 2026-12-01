/* Daily Wallet service worker: lets the app open with no connection.
 * The page is network-first (so updates show up), falling back to the saved copy when the
 * network is down, slow, or the host returns an error. Icons and the manifest are cache-first.
 * Google Fonts are cached as they load.
 * Bump VERSION whenever you change an icon or the manifest (the page itself updates on its own). */
const VERSION = 'v1';
const CACHE = 'daily-wallet-' + VERSION;
const FONT_CACHE = 'daily-wallet-fonts';
const CORE = ['./', './index.html', './manifest.webmanifest', './apple-touch-icon.png', './icon-192.png', './icon-512.png'];
const NET_TIMEOUT_MS = 4000;
const ROOT = new URL('./', self.location).pathname; // e.g. "/daily-wallet/"

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('daily-wallet-') && k !== CACHE && k !== FONT_CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === self.location.origin;
  const isAppPage = sameOrigin && (url.pathname === ROOT || url.pathname === ROOT + 'index.html');
  if (req.mode === 'navigate' && isAppPage) {
    event.respondWith(page(event));
  } else if (sameOrigin) {
    event.respondWith(cacheFirst(req));
  } else if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    event.respondWith(fonts(event));
  }
});

async function page(event) {
  const req = event.request;
  const cache = await caches.open(CACHE);
  const net = fetch(req).then(res => {
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return cache.put('./', res.clone()).then(() => res);
  });
  event.waitUntil(net.catch(() => {}));
  const slow = new Promise((_, reject) => setTimeout(() => reject(new Error('slow')), NET_TIMEOUT_MS));
  try {
    return await Promise.race([net, slow]);
  } catch (e) {
    const saved = (await cache.match('./')) || (await cache.match('./index.html'));
    return saved || fetch(req);
  }
}

async function cacheFirst(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') cache.put(req, res.clone());
  return res;
}

async function fonts(event) {
  const req = event.request;
  const cache = await caches.open(FONT_CACHE);
  const hit = await cache.match(req);
  const net = fetch(req).then(res => {
    if (res.ok || res.type === 'opaque') return cache.put(req, res.clone()).then(() => res);
    return res;
  });
  if (hit) { event.waitUntil(net.catch(() => {})); return hit; }
  return net;
}
