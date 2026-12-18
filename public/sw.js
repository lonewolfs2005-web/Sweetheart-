// Service worker: precaches the whole app so it works fully offline.
// Bump VERSION on every release (test/sw.test.js checks the asset list).
const VERSION = 'cp-v1.3.0';
const ASSETS = [
  '/',
  '/index.html',
  '/privacy.html',
  '/manifest.webmanifest',
  '/css/app.css',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/js/app.js',
  '/js/lib/api.js',
  '/js/lib/feedback.js',
  '/js/lib/figures.js',
  '/js/lib/generators.js',
  '/js/lib/quiz.js',
  '/js/lib/store.js',
  '/js/lib/sync.js',
  '/js/lib/ui.js',
  '/js/data/exams.js',
  '/js/data/fitness.js',
  '/js/data/questions-english.js',
  '/js/data/questions-gk.js',
  '/js/data/ssb.js',
  '/js/views/coach.js',
  '/js/views/dashboard.js',
  '/js/views/exams.js',
  '/js/views/fitness.js',
  '/js/views/papers.js',
  '/js/views/practice.js',
  '/js/views/settings.js',
  '/js/views/ssb.js',
  '/js/data/current-affairs.js', '/js/data/official.js', '/js/data/questions-english-2.js', '/js/data/questions-gk-2.js', '/js/lib/gps.js', '/js/lib/native.js', '/js/lib/planner.js', '/js/lib/scenes.js', '/js/lib/sd360.js', '/js/data/vocab.js', '/js/data/questions-military-2.js', '/js/lib/analytics.js', '/js/lib/speech-analysis.js', '/js/views/current.js', '/js/views/cutoffs.js', '/js/views/omr.js', '/js/views/planner.js', '/js/views/run.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.startsWith('/api/')) return; // API: always network
  // Stale-while-revalidate for app assets.
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const cached = await cache.match(e.request, { ignoreSearch: true });
    const network = fetch(e.request).then((res) => {
      if (res.ok && res.type === 'basic') cache.put(e.request, res.clone());
      return res;
    }).catch(() => cached || cache.match('/index.html'));
    return cached || network;
  }));
});
