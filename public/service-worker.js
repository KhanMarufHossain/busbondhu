const CACHE_NAME = 'busbondhu-shell-v2'
const SHELL_URLS = ['/', '/index.html', '/manifest.webmanifest']
const PUBLIC_API_PATHS = [
  /^\/stops(?:\/search)?$/,
  /^\/routes$/,
  /^\/routes\/\d+\/stops$/,
  /^\/journeys\/search$/,
  /^\/export\/routes\.(?:json|csv)$/,
]

function isPublicApiPath(pathname) {
  const apiPath = pathname.replace(/^\/api(?=\/)/, '')
  return PUBLIC_API_PATHS.some((path) => path.test(apiPath))
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_URLS)),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key.startsWith('busbondhu-') && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      ),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const requestUrl = new URL(request.url)
  if (isPublicApiPath(requestUrl.pathname)) {
    event.respondWith(networkFirst(request))
    return
  }
  if (requestUrl.origin !== self.location.origin) return

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => {
        const cachedIndex = await caches.match('/index.html')
        if (!cachedIndex) throw new Error('Offline application shell is unavailable.')
        return cachedIndex
      }),
    )
    return
  }

  if (['script', 'style', 'image', 'font'].includes(request.destination)) {
    event.respondWith(cacheFirst(request))
  }
})

async function networkFirst(request) {
  const cache = await caches.open(CACHE_NAME)
  try {
    const response = await fetch(request)
    if (response.ok) await cache.put(request, response.clone())
    return response
  } catch (error) {
    const cachedResponse = await cache.match(request)
    if (cachedResponse) return cachedResponse
    throw error
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(CACHE_NAME)
  const cachedResponse = await cache.match(request)
  if (cachedResponse) return cachedResponse
  const response = await fetch(request)
  if (response.ok) await cache.put(request, response.clone())
  return response
}
