/*
 * Service worker for the installable app.
 *
 * Pages are fetched network-first, so a reader always gets the latest deploy;
 * the cached copy is used only when the network fails. Content-hashed build
 * files are served cache-first, because a new deploy gives them new names.
 * Cross-origin requests are never touched. Paths are relative to the folder
 * the worker is served from, so the site can live under a project path or a
 * domain root. The cache name carries the build version stamped in after the
 * build, and an activated worker deletes the caches of older versions. The
 * start pages, the bench, the shared scripts and all hashed files (their list
 * is stamped in as well) are cached at install, so the bench works offline
 * even if it was never opened. A new worker waits until the page asks it to
 * take over, after the reader accepts the update notice.
 */
const VERSION = '__PWA_VERSION__';
const PREFIX = 'obwodnik-';
const CACHE = PREFIX + VERSION;
const BASE = new URL('./', self.location.href).pathname;
const BUILD_FILES = ['__PWA_FILES__'];
const START_PAGES = [BASE, `${BASE}en/`];
const PRECACHE = [
  ...START_PAGES,
  `${BASE}bench/`,
  `${BASE}en/bench/`,
  `${BASE}theme.js`,
  `${BASE}pwa.js`,
  `${BASE}a11y/a11y-panel.js`,
  `${BASE}a11y/a11y-panel.css`,
  `${BASE}support/support-button.js`,
  `${BASE}support/support-button.css`,
  ...BUILD_FILES.map((name) => `${BASE}_astro/${name}`),
];
const IMMUTABLE = `${BASE}_astro/`;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) =>
        Promise.allSettled(PRECACHE.map((url) => cache.add(new Request(url, { cache: 'reload' })))),
      ),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith(PREFIX) && key !== CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;
  if (url.pathname.startsWith(IMMUTABLE)) {
    event.respondWith(cacheFirst(event, request));
    return;
  }
  event.respondWith(networkFirst(event, request, url));
});

function storable(response) {
  return (
    response.ok &&
    response.type === 'basic' &&
    !response.headers.get('cache-control')?.includes('no-store')
  );
}

async function cacheFirst(event, request) {
  const cache = await caches.open(CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (storable(response)) event.waitUntil(cache.put(request, response.clone()));
  return response;
}

async function networkFirst(event, request, url) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (storable(response)) event.waitUntil(cache.put(request, response.clone()));
    return response;
  } catch (error) {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (request.mode === 'navigate') {
      const start = url.pathname.startsWith(START_PAGES[1]) ? START_PAGES[1] : START_PAGES[0];
      const fallback = await cache.match(start);
      if (fallback) return fallback;
    }
    throw error;
  }
}
