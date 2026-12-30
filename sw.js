// Network first, so updates show at once; the saved copy is used only when offline.
const CACHE = 'saving-tracker-v5';
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./', 'manifest.webmanifest', 'icon-192.png'])).then(() => self.skipWaiting())));
// Other sites on this github.io address share cache storage: only remove our own.
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('saving-tracker-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !(u.href.startsWith(self.registration.scope) || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  // Always ask the server whether our own files changed, so a new version is seen straight away.
  const ours = u.origin === location.origin;
  e.respondWith((ours ? fetch(u.href, { cache: 'no-cache' }) : fetch(e.request)).then(r => {
    if (r.ok || r.type === 'opaque') { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(async () => (await caches.match(e.request)) || (e.request.mode === 'navigate' && await caches.match('./')) || Response.error()));
});
