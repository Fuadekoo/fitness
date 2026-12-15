/* Landmark service worker
 *
 * What is cached:
 *  - Hashed build assets (/_next/static/*): cache-first, they never change.
 *  - Icons and the offline page: precached.
 *  - Page HTML: network-first, with the last good copy kept for offline use.
 *    Pages contain no personal data: all user data lives in LocalStorage and
 *    is rendered in the browser, so cached pages never show stale progress.
 * What is never cached: non-GET requests, other origins, RSC/data requests.
 */
const VERSION = "v2";
const STATIC_CACHE = `fitflow-static-${VERSION}`;
const PAGE_CACHE = `fitflow-pages-${VERSION}`;
const OFFLINE_URL = "/offline";
const MAX_PAGES = 40;

const PRECACHE = [
  OFFLINE_URL,
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/favicon.svg",
  "/icons/logo.svg",
];

/** Cache the offline page plus every build asset (JS/CSS/fonts) it references, so it renders with no network. */
async function precache() {
  const cache = await caches.open(STATIC_CACHE);
  await cache.addAll(PRECACHE);
  const offline = await cache.match(OFFLINE_URL);
  if (!offline) return;
  const html = await offline.clone().text();
  const assets = Array.from(new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) || []));
  await Promise.all(assets.map((url) => cache.add(url).catch(() => undefined)));
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith("fitflow-") && k !== STATIC_CACHE && k !== PAGE_CACHE)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function trimCache(name, max) {
  const cache = await caches.open(name);
  const keys = await cache.keys();
  for (let i = 0; i < keys.length - max; i++) await cache.delete(keys[i]);
}

function isRscRequest(request, url) {
  return request.headers.get("RSC") === "1" || url.searchParams.has("_rsc") || request.headers.has("Next-Router-State-Tree");
}

async function networkFirstPage(request) {
  const cache = await caches.open(PAGE_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const url = new URL(request.url);
      // Store without query string so /?source=pwa and / share a copy.
      cache.put(url.origin + url.pathname, response.clone());
      trimCache(PAGE_CACHE, MAX_PAGES);
    }
    return response;
  } catch {
    const url = new URL(request.url);
    const cached = await cache.match(url.origin + url.pathname);
    if (cached) return cached;
    const offline = await caches.match(OFFLINE_URL);
    return offline || new Response("You are offline.", { status: 503, headers: { "Content-Type": "text/plain" } });
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(STATIC_CACHE);
    cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (isRscRequest(request, url)) return;

  if (request.mode === "navigate") {
    event.respondWith(networkFirstPage(request));
    return;
  }

  if (url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/icons/")) {
    event.respondWith(cacheFirst(request));
  }
});
