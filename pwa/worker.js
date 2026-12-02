// Vite injects the version and asset list for the production build above this script.
const scope = self.registration.scope
const cachePrefix = `react-playground:${scope}:`
const cacheName = `${cachePrefix}${build.version}`
const indexUrl = new URL('index.html', scope).href
const assetUrls = new Set(build.files.map(file => new URL(file, scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => {
    return cache.addAll([...assetUrls].map(url => new Request(url, { cache: 'reload' })))
  }))
})

// Let open tabs finish using their current build before replacing its cache.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter(name => name.startsWith(cachePrefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  const pageUrl = `${url.origin}${url.pathname}`
  const isAppNavigation = request.mode === 'navigate' && (pageUrl === scope || pageUrl === indexUrl)
  if (!isAppNavigation && !assetUrls.has(request.url)) return

  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    // ignoreVary: servers may send `Vary: Origin`, and module scripts are requested with an
    // Origin header the precache request didn't have. These URLs are content-hashed, so it's safe.
    return await cache.match(isAppNavigation ? indexUrl : request, { ignoreVary: true }) ?? fetch(request)
  })())
})
