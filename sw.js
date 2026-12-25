/* Basalt offline add-on: service worker.
   On the first online visit it saves the Basalt shell and its local apps
   (the trade suite plus NivelPlan) into a cache. Later visits, with or
   without a connection, load from that cache first, so Basalt keeps
   working offline (e.g. on a job site with no signal). App data was
   already stored on the device itself; this file only makes the pages
   themselves available offline.

   Shipping a fix later: bump CACHE_VERSION below, upload the changed
   files, and the next online visit replaces the old cache with the new
   one (the activate step deletes every older cache). */
var CACHE_VERSION = 'basalt-v7';

/* Files saved on install. Every one must exist next to this file:
   cache.addAll is all-or-nothing, so a missing file means no precache. */
var PRECACHE_FILES = [
  'Basalt.html',
  'Estimador.html',
  'Scheduler.html',
  'Bookkeeper.html',
  'NivelPlan.html',
  'Sheets.html',
  'Docs.html',
  'Slides.html',
  'Layout.html',
  'IDE.html',
  'apple-touch-icon.png',
  'basalt-logo.png'
];

/* Install: fill the cache, then take over without waiting for old tabs. */
self.addEventListener('install', function (evt) {
  evt.waitUntil(
    caches.open(CACHE_VERSION).then(function (cache) {
      return cache.addAll(PRECACHE_FILES);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

/* Activate: delete every older cache so only CACHE_VERSION survives. */
self.addEventListener('activate', function (evt) {
  evt.waitUntil(
    caches.keys().then(function (cacheNames) {
      return Promise.all(cacheNames.map(function (cacheName) {
        if (cacheName !== CACHE_VERSION) {
          return caches.delete(cacheName);
        }
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

/* Fetch: cache first for anything we saved; anything else (other pages,
   the Monk and SealMentor iframes) goes to the network as before. */
self.addEventListener('fetch', function (evt) {
  if (evt.request.method !== 'GET') { return; }
  evt.respondWith(
    caches.match(evt.request, { ignoreSearch: true }).then(function (cached) {
      if (cached) { return cached; }
      return fetch(evt.request);
    })
  );
});
