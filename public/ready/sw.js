// Offline support for the Application Kit.
// The app shell is cached on install. Large libraries and OCR language files are cached
// the first time they are used, so a student who read a Telugu page once can do it again offline.
// App code is fetched fresh whenever online. Change VERSION when you replace a file in vendor/.
const VERSION = 'kit-v3';
const SHELL = ['./', './index.html', './app.js', './style.css', './presets.js', './manifest.webmanifest',
  './icon-192.png', '../mark.svg', '../galaxy.js', './vendor/pdf-lib.min.js', './vendor/pdf.min.mjs', './vendor/pdf.worker.min.mjs'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith('kit-') && key !== VERSION).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  const isLibrary = /\/vendor\/|\.png$/.test(new URL(request.url).pathname);
  if (!isLibrary) {
    // Pages and app code: fresh when online, cached when offline. Updates reach people right away.
    event.respondWith(fetch(request).then((response) => {
      const copy = response.clone();
      caches.open(VERSION).then((cache) => cache.put(request, copy));
      return response;
    }).catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || (request.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
    return;
  }
  // Libraries, language files and icons never change for a given file name: cache first.
  event.respondWith(caches.match(request).then((hit) => hit || fetch(request).then((response) => {
    if (response.ok && response.type === 'basic') {
      const copy = response.clone();
      caches.open(VERSION).then((cache) => cache.put(request, copy));
    }
    return response;
  })));
});
