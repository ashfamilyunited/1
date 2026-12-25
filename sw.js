/* Önce ağ, internet yoksa önbellek. Büyük güncellemede sürümü artırın. */
const CACHE_VERSION = 'v1';
const AD = 'eyalet-' + CACHE_VERSION;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('eyalet-') && k !== AD).map(k => caches.delete(k))))
    .then(() => clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const anahtar = u.origin + u.pathname;   // ?v= eki önbelleği şişirmesin
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const kopya = r.clone(); e.waitUntil(caches.open(AD).then(c => c.put(anahtar, kopya))); }
    return r;
  }).catch(async () => (await caches.match(anahtar)) || Response.error()));
});
