// File: sw.js
// Service worker: pre-caches the app shell, removes old caches,
// and answers requests with two strategies.

const CACHE_NAME = 'notices-v1';          // change to notices-v2 after editing any file
const PRECACHE = [
  './',
  'index.html',
  'style.css',
  'app.js',
  'notices.json',
  'offline.html',
  'manifest.webmanifest',
  'icons/icon-192.png'
];

// install: download and store the app shell
self.addEventListener('install', (event) => {
  console.log('[SW] Installing', CACHE_NAME);
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())       // activate the new worker at once
  );
});

// activate: delete caches left by older versions
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating', CACHE_NAME);
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names
        .filter((name) => name !== CACHE_NAME)
        .map((name) => caches.delete(name))))
      .then(() => self.clients.claim())     // control pages that are already open
  );
});

// Marks a cached response, so the page can tell the user it is offline data
async function markFromCache(response) {
  const headers = new Headers(response.headers);
  headers.set('X-From-Cache', 'yes');
  return new Response(await response.blob(), { status: response.status, headers });
}

// Strategy 1 – network first: fresh data when online, saved copy when offline
async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok) await cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return markFromCache(cached);
    if (fallbackUrl) return cache.match(fallbackUrl);
    return Response.error();
  }
}

// Strategy 2 – cache first: fast for files that rarely change
async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;                      // only GET is cached
  if (new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, 'offline.html'));   // pages
  } else if (request.url.endsWith('notices.json')) {
    event.respondWith(networkFirst(request));                   // data
  } else {
    event.respondWith(cacheFirst(request));                     // CSS, JS, images
  }
});
