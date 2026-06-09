/* eslint-disable no-undef */

const CACHE_PREFIX = 'solicitudes'
const VERSION = '1.3.5'
const STATIC_CACHE = `${CACHE_PREFIX}-static-${VERSION}`
const RUNTIME_CACHE = `${CACHE_PREFIX}-runtime-${VERSION}`

const STATIC_ASSETS = [
  '/css/app.css',
  '/css/solicitudProductos.css',
  '/css/mobile-fixes.css',
  '/css/spinner.css',
  '/js/app.js',
  '/js/select2.js',
  '/images/inicio.jpg',
  '/images/LogoTransp-96x96.png',
  '/images/LogoTransp-96x96.webp',
  '/images/LogoTransp-192x192.png',
  '/images/LogoTransp-192x192.webp',
  '/images/LogoTransp-512x512.png',
  '/images/LogoTransp-512x512.webp',
  '/images/LogoTransp.webp',
  '/images/LogoTransp.png',
  '/images/moras.webp',
  '/images/paisaje.webp',
  '/images/paise2.webp',
  '/manifest.json',
  '/offline.html'
]

function isCacheableResponse (response) {
  if (!response) return false
  if (response.type === 'opaque') return true
  const contentType = (response.headers.get('content-type') || '').toLowerCase()
  return contentType.startsWith('text/html') ||
    contentType.startsWith('image/') ||
    contentType.includes('javascript') ||
    contentType.includes('css') ||
    contentType.includes('font') ||
    contentType === 'application/json' ||
    (response.status === 200)
}

// Función para notificar actualización
async function notifyClientsOfUpdate () {
  // Solo notificar si ya hay un Service Worker controlando la página (es una actualización real)
  const isUpdate = !!self.clients && (await self.clients.matchAll()).some(c => c.type === 'window' && c.frameType !== 'none')

  if (!isUpdate) return

  const matchedClients = await self.clients.matchAll({ includeUncontrolled: true })
  matchedClients.forEach(client => {
    client.postMessage({
      type: 'UPDATE_AVAILABLE',
      version: VERSION,
      staticCacheName: STATIC_CACHE,
      runtimeCacheName: RUNTIME_CACHE
    })
  })
}

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        return Promise.all(
          STATIC_ASSETS.map(async (assetUrl) => {
            try {
              await cache.add(assetUrl)
            } catch (error) {
              console.warn('[SW] No se pudo precachear:', assetUrl, error)
            }
          })
        )
      })
      .then(async () => {
        // Solo notificar si hay un controller previo
        const clients = await self.clients.matchAll()
        if (clients.length > 0) {
          await notifyClientsOfUpdate()
        }
      })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      // Limpieza de cachés antiguos
      caches.keys().then(cacheNames => {
        const currentCaches = [STATIC_CACHE, RUNTIME_CACHE]
        return Promise.all(
          cacheNames
            .filter(cacheName => cacheName.startsWith(`${CACHE_PREFIX}-`) && !currentCaches.includes(cacheName))
            .map(cacheName => caches.delete(cacheName))
        )
      }),
      clients.claim()
    ])
  )
})

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET') return

  // No interceptar peticiones de autenticación para evitar problemas con cookies
  if (event.request.url.includes('/api/auth') ||
    event.request.url.includes('/login') ||
    event.request.url.includes('/logout') ||
    event.request.url.includes('/verify-token')) {
    return
  }

  // ✅ Dejar pasar Google Fonts sin interceptar
  if (url.hostname === 'fonts.googleapis.com' ||
      url.hostname === 'fonts.gstatic.com') {
    return // no llamar event.respondWith(), deja que el navegador lo maneje
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (isCacheableResponse(response)) {
            const copy = response.clone()
            caches.open(RUNTIME_CACHE).then(cache => cache.put(event.request, copy)).catch(() => { })
          }
          return response
        })
        .catch(async () => {
          const cached = await caches.match(event.request, { ignoreSearch: true })
          return cached || caches.match('/offline.html', { ignoreSearch: true })
        })
    )
    return
  }

  event.respondWith(
    (async () => {
      const url = new URL(event.request.url)

      if (url.pathname.startsWith('/api/') || url.protocol === 'chrome-extension:') {
        return fetch(event.request)
      }

      const isImage = url.pathname.match(/\.(jpg|jpeg|png|gif|webp|svg|ico)$/)
      if (isImage) {
        const cached = await caches.match(event.request, { ignoreSearch: true })
        if (cached) return cached

        try {
          const response = await fetch(event.request)
          if (isCacheableResponse(response)) {
            const copy = response.clone()
            caches.open(RUNTIME_CACHE).then(cache => cache.put(event.request, copy)).catch(() => { })
          }
          return response
        } catch (e) {
          return caches.match('/images/LogoTransp.webp', { ignoreSearch: true })
        }
      }

      const cached = await caches.match(event.request, { ignoreSearch: true })
      if (cached) {
        fetch(event.request)
          .then((response) => {
            if (isCacheableResponse(response)) {
              caches.open(RUNTIME_CACHE).then(cache => cache.put(event.request, response.clone())).catch(() => { })
            }
          })
          .catch(() => { })
        return cached
      }

      try {
        const response = await fetch(event.request)
        if (isCacheableResponse(response)) {
          caches.open(RUNTIME_CACHE).then(cache => cache.put(event.request, response.clone())).catch(() => { })
        }
        return response
      } catch (e) {
        return new Response('<h1>Sin conexión</h1><p>No se pudo cargar el recurso. Por favor, verifica tu conexión.</p>', {
          status: 503,
          statusText: 'Service Unavailable',
          headers: new Headers({
            'Content-Type': 'text/html; charset=utf-8'
          })
        })
      }
    })()
  )
})

self.addEventListener('message', (event) => {
  if (event.data && event.data.type) {
    switch (event.data.type) {
      case 'SKIP_WAITING':
        self.skipWaiting()
        break
      case 'PING':
        // Responder al ping para verificar que está vivo
        event.ports[0]?.postMessage({ type: 'PONG', timestamp: Date.now() })
        break

      case 'HEARTBEAT':
        // Procesar heartbeat
        break

      case 'ACTIVATE_NOW':
        // Forzar activación inmediata
        self.skipWaiting()
        break

      case 'CLEAR_RUNTIME_CACHE':
        caches.open(RUNTIME_CACHE).then(cache => {
          cache.keys().then(keys => Promise.all(keys.map(k => cache.delete(k))))
        })
        event.ports[0]?.postMessage({ type: 'RUNTIME_CACHE_CLEARED' })
        break

      case 'CLEAR_ALL_CACHES':
        caches.delete(STATIC_CACHE)
        caches.delete(RUNTIME_CACHE)
        event.ports[0]?.postMessage({ type: 'ALL_CACHES_CLEARED' })
        break

      default:
        console.log('[SW] Tipo de mensaje no reconocido:', event.data.type)
    }
  }
})

// Evento Push
self.addEventListener('push', (event) => {
  let data = {
    title: 'Nueva Notificación',
    message: 'Tienes una nueva actualización en Solicitudes Almacen',
    icon: '/images/LogoTransp.webp',
    tag: null, // Sin tag por defecto para permitir múltiples notificaciones
    renotify: true, // Fuerza nueva notificación
    requireInteraction: false // Permitir múltiples notificaciones
  }

  if (event.data) {
    try {
      const pushData = event.data.json()
      data = { ...data, ...pushData }

      // Si es una notificación de renovación, forzar renovación
      if (data.action === 'renew-subscription') {
        data.requireInteraction = true
        data.actions = [
          {
            action: 'renew',
            title: 'Renovar Ahora',
            icon: '/images/LogoTransp.webp'
          },
          {
            action: 'close',
            title: 'Cerrar',
            icon: '/images/LogoTransp.webp'
          }
        ]
      }
    } catch (e) {
      console.log('[SW] Error procesando datos push:', e)
      data.message = event.data.text()
    }
  }

  // Usar tag único si se proporciona, sino generar uno único
  if (!data.tag) {
    data.tag = `notification_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  const options = {
    body: data.message,
    icon: data.icon,
    badge: '/images/LogoTransp.webp',
    tag: data.tag, // Tag único para evitar reemplazo
    renotify: data.renotify,
    requireInteraction: data.requireInteraction,
    vibrate: [100, 50, 100],
    data: {
      dateOfArrival: Date.now(),
      primaryKey: 1,
      url: data.url || '/',
      action: data.action || 'default',
      notificationId: data.notificationId || data.tag
    },
    actions: data.actions || [
      {
        action: 'explore',
        title: 'Ver detalles',
        icon: '/images/LogoTransp.webp'
      },
      {
        action: 'close',
        title: 'Cerrar',
        icon: '/images/LogoTransp.webp'
      }
    ]
  }

  event.waitUntil(
    self.registration.showNotification(data.title, options)
      .then(() => {
        console.log('[SW] Notificación mostrada exitosamente')
      })
      .catch(error => {
        console.error('[SW] Error mostrando notificación:', error)
      })
  )
})

// Click en Notificación
self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  if (event.action === 'close') return

  let urlToOpen = event.notification.data.url || '/'

  // Si es acción de renovación, forzar renovación al abrir
  if (event.action === 'renew' || event.notification.data.action === 'renew-subscription') {
    urlToOpen = '/?renew-push=true'
  }

  event.waitUntil(
    clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((windowClients) => {
      // Si hay una pestaña abierta, enfocarla
      for (const client of windowClients) {
        if (client.url.includes(urlToOpen.split('?')[0]) && 'focus' in client) {
          return client.focus()
        }
      }
      // Si no hay pestañas abiertas, abrir una nueva
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen)
      }
    })
  )
})
