const cachePrefix = 'bartnick-spanisch-';
const cacheName = cachePrefix + 'v8';
const scope = self.registration.scope;
const assets = [
  './',
  'einstellungen.html',
  'manifest.webmanifest',
  'app.css',
  'app.js',
  'quiz.js',
  'form-help.js',
  'grammar-prompt.js',
  'first-errors.js',
  'error-analysis.js',
  'settings.js',
  'reference.js',
  'conjugation.js',
  'verb-data.js',
  'example-data.js',
  'example.js',
  'coast.jpg',
  'apple-touch-icon-v2.png',
  'icon-192-v2.png',
  'icon-512-v2.png'
];
const assetURLs = assets.map(path => new URL(path, scope).href);
const cachedURLs = new Set(assetURLs);

let preparingOffline;

async function cacheMissingAssets() {
  const cache = await caches.open(cacheName);
  const responses = await Promise.all(assetURLs.map(url => cache.match(url)));
  const missingURLs = assetURLs.filter((url, index) => !responses[index]);
  if (!missingURLs.length) return;
  if (!self.navigator.onLine) throw new Error('Offline-Speicher ist noch unvollständig.');
  await cache.addAll(missingURLs.map(url => new Request(url, { cache: 'reload' })));
}

function prepareOffline() {
  if (!preparingOffline) {
    preparingOffline = cacheMissingAssets().finally(() => { preparingOffline = null; });
  }
  return preparingOffline;
}

self.addEventListener('install', event => {
  event.waitUntil(prepareOffline().then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(cachePrefix) && key !== cacheName)
      .map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('message', event => {
  if (event.data?.type !== 'spanisch-check-cache') return;
  event.waitUntil(prepareOffline().then(
    () => event.source?.postMessage({ type: 'spanisch-cache-status', ready: true }),
    () => event.source?.postMessage({ type: 'spanisch-cache-status', ready: false })
  ));
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (!url.href.startsWith(scope)) return;
  url.search = '';
  const key = url.href === new URL('index.html', scope).href ? scope : url.href;
  if (!cachedURLs.has(key)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(key);
    if (cached) return cached;
    if (!self.navigator.onLine) return Response.error();
    const response = await fetch(event.request);
    if (response.ok) await cache.put(key, response.clone());
    return response;
  })());
});
