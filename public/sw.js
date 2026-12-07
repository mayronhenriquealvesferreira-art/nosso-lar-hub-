const CACHE_NAME = 'nosso-lar-hub-static-v2'
const APP_SHELL = ['/', '/index.html', '/logo.svg', '/logo.png', '/logo-192.png', '/logo-512.png', '/logo-maskable-512.png', '/apple-touch-icon.png', '/favicon.png']
const STATIC_FILE = /\.(?:js|css|svg|png|jpe?g|webp|ico|woff2?)$/i

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys()
    await Promise.all(keys.filter(key => key.startsWith('nosso-lar-hub-static-') && key !== CACHE_NAME).map(key => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('message', event => {
  if (event.data?.type === 'SKIP_WAITING') self.skipWaiting()
})

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/api' || url.pathname.startsWith('/api/') || url.pathname.startsWith('/__/auth/')) return

  const isDocument = request.mode === 'navigate'
  const isStatic = STATIC_FILE.test(url.pathname)
  if (!isDocument && !isStatic) return

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME)
    const cacheKey = isDocument ? '/' : request
    const cached = await cache.match(cacheKey)
    const network = fetch(request).then(response => {
      if (response.ok && response.type === 'basic') cache.put(cacheKey, response.clone()).catch(() => {})
      return response
    })
    if (cached) {
      event.waitUntil(network.catch(() => {}))
      return cached
    }
    try { return await network } catch {
      if (isDocument) return (await cache.match('/')) || Response.error()
      return Response.error()
    }
  })())
})