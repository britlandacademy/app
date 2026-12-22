/* Britland Academy service worker.
   Change VERSION every time the app is updated, so students always get the new files. */
const VERSION = '3.13.1';
const CACHE = 'bl-' + VERSION;
const CORE = ['offline.html', 'img/britland-shield.svg', 'img/britland-wordmark.svg', 'js/brandmark.css', 'img/icons/icon-192.png', 'img/icons/badge-96.png', 'espanol/img/britland-shield.svg', 'favicon-32.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bl-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'version' && e.source) e.source.postMessage({ version: VERSION }); });

/* ---- scripts and styles: served from this version's cache, with ONE small check per page open ----
   verify() fetches sw.js (a few KB, in parallel with the page) and compares VERSION. Same version -> JS/CSS come straight
   from the cache (no network round trip per file). Newer version published -> they come from the network, fresh, and the
   service worker is asked to update. Offline -> cache. ---- */
let _check = null, _checkAt = 0;
function verify() {
  const now = Date.now();
  if (!_check || now - _checkAt > 30000) {
    _checkAt = now;
    _check = fetch('sw.js', { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => {
      const m = /VERSION\s*=\s*'([^']+)'/.exec(t);
      const same = !m || m[1] === VERSION;
      if (!same) { try { self.registration.update(); } catch (x) { } }
      return same;
    }).catch(() => true);
  }
  return _check;
}
function fetchStore(req, mode) {
  return fetch(req, { cache: mode }).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  });
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method === 'GET' && /\/@supabase\/supabase-js@[\d.]+\/dist\/umd\/supabase\.js$/.test(url.href)) {   // sign-in library: kept for offline use
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.status === 200 || r.type === 'opaque') { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    })));
    return;
  }
  if (req.method !== 'GET' || url.origin !== location.origin) return;           // Supabase, CDN: always the network
  if (/\/audio\//.test(url.pathname) || /\/exam\.html$/.test(url.pathname)) return; // audio and exams: never stored
  const isAsset = /\.(png|jpe?g|svg|webp|woff2?|ico)$/i.test(url.pathname);
  if (isAsset) {                                                                   // images and fonts: cache first
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
      return r;
    })));
    return;
  }
  if (/\/sw\.js$/.test(url.pathname)) return;                                    // the app's own version check must always reach the network
  if (req.mode === 'navigate' || /\.html?$/i.test(url.pathname) || /\/$/.test(url.pathname)) verify(); // starts the version check in parallel with the page
  if (/\.(js|css)$/i.test(url.pathname)) {                                         // scripts and styles
    e.respondWith(verify().then(same => same
      ? caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fetchStore(req, 'no-cache'))
      : fetchStore(req, 'reload')
    ).catch(() => caches.match(req).then(hit => hit || Response.error())));
    return;
  }
  e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {                      // pages, scripts, styles: network first, always revalidated (no 10-minute browser cache)
    if (r.ok) { const c = r.clone(); caches.open(CACHE).then(x => x.put(req, c)); }
    return r;
  }).catch(() => caches.match(req).then(hit => hit || (req.mode === 'navigate' ? caches.match('offline.html') : Response.error()))));
});

/* ---- push notifications ---- */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  const title = d.title || 'Britland Academy';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    list.forEach(c => { if (c.visibilityState === 'visible') c.postMessage({ type: 'bl-roar' }); });
  }).then(() => self.registration.showNotification(title, {
    body: d.body || '', icon: 'img/icons/icon-192.png', badge: 'img/icons/badge-96.png',
    tag: d.tag || undefined, silent: !!d.silent, vibrate: d.silent ? undefined : [220, 90, 220], data: { url: d.url || './' }
  })));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope) && 'focus' in c) { c.navigate(target); return c.focus(); } }
    return self.clients.openWindow(target);
  }));
});
