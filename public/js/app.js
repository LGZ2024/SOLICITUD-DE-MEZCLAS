import { mostrarMensaje } from '../app/mensajes.js'

class PWAManager {
  constructor () {
    this.deferredPrompt = null
    this.installButton = null
    this.notificationTimeout = 0
    this.setupEventListeners()
    this.initializeServiceWorker()
    this.setupUIHooks()
    this.registerMessageListener()
    this.checkCurrentState()
  }

  hasPushOptIn () {
    try {
      return window.localStorage.getItem('push_opt_in') === 'true'
    } catch {
      return false
    }
  }

  setupUIHooks () {
    const bindInstallButton = () => {
      this.installButton = document.getElementById('installPwa')
      if (!this.installButton) return

      this.installButton.addEventListener('click', () => this.installPWA())
      this.installButton.style.display = this.deferredPrompt ? 'flex' : 'none'
    }

    document.addEventListener('pwa-ui-ready', bindInstallButton)

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bindInstallButton, { once: true })
    } else {
      bindInstallButton()
    }
  }

  async initializeServiceWorker () {
    if (!('serviceWorker' in navigator)) return

    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js')
      console.log('✅ Service Worker registrado:', registration.scope)

      // Esperar a que el Service Worker esté listo y activo
      const readyRegistration = await navigator.serviceWorker.ready
      console.log('✅ Service Worker activo y listo')

      this.handleServiceWorkerUpdates(registration)
      this.setupPeriodicUpdates(registration)

      // En la primera visita el SW se activa pero controller es null hasta clients.claim()
      // Esperamos el evento controllerchange si aún no hay controller
      if (!navigator.serviceWorker.controller) {
        console.log('[PWA] Esperando a que el SW tome control de la página...')
        await new Promise(resolve => {
          navigator.serviceWorker.addEventListener('controllerchange', resolve, { once: true })
        })
        console.log('[PWA] SW tomó control de la página ✅')
      }

      await this.initPushNotifications(readyRegistration)

      this.handleRenewPushParam()
    } catch (error) {
      console.error('❌ Error al registrar Service Worker:', error)
    }
  }

  handleRenewPushParam () {
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('renew-push') === 'true') {
      console.log('[PWA] Renovación de push solicitada por URL')
      if (this.hasPushOptIn() && Notification.permission === 'granted') {
        navigator.serviceWorker.ready.then(registration => {
          this.subscribeUser(registration)
        })
      }
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }

  async initPushNotifications (registration) {
    console.log('[PWA] Iniciando verificación de notificaciones push...')
    // Solo inicializar si no estamos en la página de login
    const isLoginPage = window.location.pathname === '/' || window.location.pathname === '/login'

    if (isLoginPage) {
      console.log('[PWA] Skip: estamos en la página de login')
      return
    }

    if (!this.hasPushOptIn()) {
      console.log('[PWA] Skip: push_opt_in no habilitado')
      return
    }

    console.log('[PWA] Estamos en una página protegida, verificando permisos...')

    if (!('PushManager' in window)) {
      console.warn('[PWA] Push notifications no soportadas en este navegador')
      return
    }

    // Solicitar permiso si es necesario
    const permission = (window.Notification && window.Notification.permission) || 'default'
    console.log('[PWA] Estado actual del permiso:', permission)

    if (permission === 'default') {
      console.log('[PWA] Permiso en default o no disponible; esperando acción del usuario')
      return
    } else if (permission === 'denied') {
      console.warn('[PWA] El permiso de notificaciones ha sido denegado')
      return
    }

    try {
      const subscription = await registration.pushManager.getSubscription()
      console.log('[PWA] Suscripción actual en el navegador:', subscription ? 'Existe' : 'No existe')

      // Siempre intentamos sincronizar con el servidor para asegurar que el usuario actual tenga la suscripción
      await this.subscribeUser(registration, subscription)
    } catch (error) {
      console.error('[PWA] Error al inicializar push:', error)
    }
  }

  async subscribeUser (registration, existingSubscription = null) {
    console.log('[PWA] subscribeUser iniciado')
    try {
      // PASO 1: Siempre obtener la clave pública actual del servidor
      console.log('[PWA] Obteniendo llave pública del servidor...')
      const keyResponse = await fetch('/api/push/get-public-key', { credentials: 'include' })
      if (!keyResponse.ok) throw new Error('No se pudo obtener la llave pública')

      const { publicKey } = await keyResponse.json()
      console.log('[PWA] Llave pública recibida:', publicKey ? publicKey.substring(0, 20) + '...' : 'null')

      if (!publicKey || typeof publicKey !== 'string') {
        throw new Error('La llave pública del servidor no es válida')
      }

      const applicationServerKey = this.urlBase64ToUint8Array(publicKey)

      // PASO 2: Si ya hay una suscripción, verificar que sea con la misma clave
      let subscription = existingSubscription
      if (subscription) {
        console.log('[PWA] Analizando suscripción existente...')
        const existingKey = subscription.options && subscription.options.applicationServerKey
        if (existingKey) {
          try {
            const existingKeyB64 = btoa(String.fromCharCode(...new Uint8Array(existingKey)))
              .replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

            // Normalizar la llave recibida para la comparación (URL-safe)
            const normalizedPublicKey = publicKey.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')

            console.log('[PWA] Comparando llaves:', {
              existing: existingKeyB64.substring(0, 20) + '...',
              server: normalizedPublicKey.substring(0, 20) + '...'
            })

            if (existingKeyB64 !== normalizedPublicKey) {
              console.warn('[PWA] La clave VAPID cambió, eliminando suscripción anterior...')
              await subscription.unsubscribe()
              subscription = null
            } else {
              console.log('[PWA] Clave VAPID coincide ✅')
            }
          } catch (e) {
            console.error('[PWA] Error al comparar llaves, recreando suscripción:', e)
            await subscription.unsubscribe().catch(() => { })
            subscription = null
          }
        } else {
          console.warn('[PWA] Suscripción sin llave pública visible, recreando...')
          await subscription.unsubscribe().catch(() => { })
          subscription = null
        }
      }

      // Verificación final de permisos antes de subscribe()
      const currentPermission = (window.Notification && window.Notification.permission) || 'default'
      console.log('[PWA] Permiso antes de suscribe():', currentPermission)
      if (currentPermission !== 'granted') {
        if (!existingSubscription) {
          console.log('[PWA] Permiso no es granted y no hay suscripción previa. Abortando registro automático.')
          return
        }
        throw new Error(`Permiso no otorgado: ${currentPermission}`)
      }

      // PASO 3: Crear suscripción nueva si no hay una válida
      if (!subscription) {
        console.log('[PWA] No hay suscripción válida, solicitando nueva al navegador...')
        try {
          subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey
          })
          mostrarMensaje({ msg: '✅ Suscripción creada con éxito', type: 'success' })
          console.log('[PWA] ✅ Suscripción del navegador creada con éxito')
        } catch (subscribeError) {
          console.error('[PWA] ❌ Error CRÍTICO en pushManager.subscribe:', {
            name: subscribeError.name,
            message: subscribeError.message,
            permission: Notification.permission
          })
          throw subscribeError
        }
      }

      // PASO 4: Enviar suscripción al servidor
      const subscriptionData = JSON.parse(JSON.stringify(subscription))
      console.log('[PWA] Enviando suscripción al servidor...')

      const saveResponse = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(subscriptionData)
      })

      console.log('[PWA] Respuesta del servidor (status):', saveResponse.status)

      if (saveResponse.status === 401) {
        console.warn('[PWA] Usuario no autenticado, la suscripción se guardará al iniciar sesión')
        return
      }

      const responseData = await saveResponse.json()
      console.log('[PWA] Respuesta del servidor (data):', responseData)

      if (!saveResponse.ok) {
        throw new Error(`Error al guardar suscripción: ${saveResponse.statusText} - ${responseData.message} `)
      }

      console.log('✅ [PWA] Suscripción sincronizada con el servidor')
    } catch (error) {
      console.error('❌ [PWA] Error al sincronizar suscripción:', error)
    }
  }

  urlBase64ToUint8Array (base64String) {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
    const base64 = (base64String + padding)
      .replace(/-/g, '+')
      .replace(/_/g, '/')

    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)

    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  handleServiceWorkerUpdates (registration) {
    registration.onupdatefound = () => {
      const installingWorker = registration.installing
      if (!installingWorker) return

      installingWorker.onstatechange = () => {
        if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
          this.ensureUpdateStyles()
          this.showUpdateNotification()
        }
      }
    }
  }

  setupPeriodicUpdates (registration) {
    // Verificar actualizaciones cada hora
    setInterval(() => {
      if (registration) registration.update()
    }, 3600000)
  }

  setupEventListeners () {
    // Eventos de instalación
    window.addEventListener('beforeinstallprompt', this.handleBeforeInstallPrompt.bind(this))
    window.addEventListener('appinstalled', this.handleAppInstalled.bind(this))

    // Eventos de conexión
    window.addEventListener('online', () => this.updateOnlineStatus(true))
    window.addEventListener('offline', () => this.updateOnlineStatus(false))

    // Verificar suscripción al re-activar la app (desde background)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.hasPushOptIn()) {
        this.checkExistingSubscription()
      }
    })

    window.addEventListener('focus', () => {
      if (this.hasPushOptIn()) {
        this.checkExistingSubscription()
      }
    })

    // El botón de instalación puede existir después (pwa-ui.js). Se enlaza en setupUIHooks().
  }

  handleBeforeInstallPrompt (event) {
    event.preventDefault()
    this.deferredPrompt = event
    if (!this.installButton) return
    try {
      if (localStorage.getItem('pwa_install_dismissed') === 'true') return
    } catch (e) { }
    this.installButton.style.display = 'flex'
  }

  async installPWA () {
    if (!this.deferredPrompt) return

    try {
      this.deferredPrompt.prompt()
      const { outcome } = await this.deferredPrompt.userChoice
      console.log(`Usuario ${outcome === 'accepted' ? 'aceptó' : 'rechazó'} la instalación`)
    } catch (error) {
      console.error('Error durante la instalación:', error)
    } finally {
      this.deferredPrompt = null
      if (this.installButton) {
        this.installButton.style.display = 'none'
      }
    }
  }

  handleAppInstalled () {
    console.log('✅ PWA instalada exitosamente')
    if (this.installButton) {
      this.installButton.style.display = 'none'
    }
  }

  updateOnlineStatus (isOnline) {
    document.body.classList.toggle('offline', !isOnline)
    this.showConnectionToast(isOnline)
  }

  showConnectionToast (isOnline) {
    const toast = document.getElementById('connectionToast')
    if (!toast) return

    const message = isOnline ? '✅ Conexión restaurada' : '⚠️ Sin conexión a internet'
    toast.textContent = message
    toast.classList.remove('hide')
    toast.classList.add('show')

    setTimeout(() => {
      toast.classList.remove('show')
      toast.classList.add('hide')
    }, 3000)
  }

  showUpdateNotification (version) {
    if (!navigator.serviceWorker.controller) {
      console.log('[PWA] Ignorando notificación de actualización: no hay controller previo')
      return
    }

    const isLoginPage = window.location.pathname === '/' ||
      window.location.pathname === '/login' ||
      window.location.pathname === '/logout'

    if (isLoginPage) {
      console.log('[PWA] Ignorando notificación de actualización: estamos en login')
      return
    }

    const existing = document.querySelector('.update-notification')
    if (existing) existing.remove()

    const notification = this.createNotificationElement(version)
    document.body.appendChild(notification)
    this.setupNotificationListeners(notification)

    window.dispatchEvent(new CustomEvent('sw-update-visible'))

    if (this.notificationTimeout > 0) {
      setTimeout(() => {
        if (notification.parentNode) notification.remove()
      }, this.notificationTimeout)
    }
  }

  ensureUpdateStyles () {
    if (document.getElementById('sw-update-banner-styles')) return
    const style = document.createElement('style')
    style.id = 'sw-update-banner-styles'
    style.textContent = `
      .update-notification {
        position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
        width: calc(100% - 20px); margin: 0 auto; max-width: 980px;
        box-sizing: border-box; background: #e7f1ff; border: 1px solid #b6d4fe;
        color: #084298; padding: 10px 12px; border-radius: 10px;
      }
      .update-notification .sw-update-content {
        display: flex; align-items: center; justify-content: space-between; gap: 12px; flex-wrap: wrap;
      }
      .update-notification p { margin: 0; font-weight: 700; font-size: 14px; line-height: 1.2; }
      .update-notification .sw-update-buttons { display: flex; gap: 10px; flex-wrap: wrap; }
      .update-notification .btn-primary, .update-notification .btn-secondary {
        appearance: none; border: 0; border-radius: 999px; padding: 10px 14px; font-weight: 600; cursor: pointer; white-space: nowrap;
      }
      .update-notification .btn-primary { background: #0d6efd; color: #fff; }
      .update-notification .btn-secondary { background: #6c757d; color: #fff; }
      @media (max-width: 640px) {
        .update-notification { width: calc(100% - 20px); border-radius: 12px; }
        .update-notification .sw-update-content { flex-direction: column; align-items: stretch; }
        .update-notification .sw-update-buttons { width: 100%; }
        .update-notification .btn-primary, .update-notification .btn-secondary { width: 100%; text-align: center; }
      }
    `.trim()
    document.head.appendChild(style)
  }

  getTopOffset () {
    try {
      const header = document.querySelector('header') || document.querySelector('.navbar.fixed-top')
      if (header && header.offsetHeight) return header.offsetHeight + 10
    } catch { }
    return 10
  }

  createNotificationElement (version) {
    const el = document.createElement('div')
    el.className = 'update-notification'
    const versionText = version ? ` (${version})` : ''
    el.innerHTML = `
      <div class="sw-update-content">
        <p>¡Nueva versión disponible!${versionText}</p>
        <div class="sw-update-buttons">
          <button id="updateNow" class="btn-primary">Actualizar ahora</button>
          <button id="updateLater" class="btn-secondary">Más tarde</button>
        </div>
      </div>`
    return el
  }

  setupNotificationListeners (notification) {
    const updateNowBtn = notification.querySelector('#updateNow')
    const updateLaterBtn = notification.querySelector('#updateLater')

    updateNowBtn?.addEventListener('click', () => {
      this.performUpdate()
      notification.remove()
    })

    updateLaterBtn?.addEventListener('click', () => {
      notification.remove()
    })
  }

  async performUpdate () {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      const worker = registration.waiting || registration.installing || registration.active

      if (worker) {
        this.showLoadingState()
        worker.postMessage({ type: 'SKIP_WAITING' })

        await new Promise(resolve => {
          let settled = false
          const done = () => {
            if (settled) return
            settled = true
            resolve()
          }
          navigator.serviceWorker.addEventListener('controllerchange', done, { once: true })
          setTimeout(done, 3000)
        })

        window.location.reload()
      } else {
        window.location.reload()
      }
    } catch (error) {
      console.error('[PWA] Error durante la actualización:', error)
      this.showErrorMessage()
    }
  }

  showLoadingState () {
    const spinnerContainer = document.getElementsByClassName('spinner-container')
    if (spinnerContainer[0]) {
      spinnerContainer[0].innerHTML = ''
      const loader = document.createElement('div')
      loader.className = 'update-loader'
      loader.innerHTML = '<p>Actualizando...</p>'
      spinnerContainer[0].appendChild(loader)
    }
    const spinner = document.getElementById('spinner')
    if (spinner) spinner.style.display = 'flex'
  }

  showErrorMessage () {
    const spinner = document.getElementById('spinner')
    if (spinner) spinner.style.display = 'none'
    const errorMsg = document.createElement('div')
    errorMsg.className = 'update-error'
    errorMsg.innerHTML = '<p>Error al actualizar. Por favor, recarga la página.</p>'
    document.body.appendChild(errorMsg)
    setTimeout(() => errorMsg.remove(), 3000)
  }

  registerMessageListener () {
    if (!navigator.serviceWorker) return

    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data.type === 'UPDATE_AVAILABLE') {
        this.ensureUpdateStyles()
        this.showUpdateNotification(event.data.version)
      }
    })
  }

  async checkCurrentState () {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration && registration.waiting) {
        console.log('[PWA] Detectado worker en estado waiting al cargar')
        this.ensureUpdateStyles()
        this.showUpdateNotification()
      }
    } catch (error) {
      console.warn('[PWA] Error al verificar estado inicial del SW:', error)
    }
  }

  async checkExistingSubscription () {
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      if (!subscription) {
        console.log('[PWA] No hay suscripción activa al re-activar la app')
        if (Notification.permission === 'granted' && this.hasPushOptIn()) {
          await this.subscribeUser(registration)
        }
      }
    } catch (error) {
      console.warn('[PWA] Error al verificar suscripción existente:', error)
    }
  }

  async sharePwa () {
    if (!navigator.share) return

    try {
      await navigator.share({
        title: 'Solicitudes Almacen',
        text: 'Aplicación para gestión de solicitudes de mezclas y productos',
        url: window.location.origin
      })
    } catch (error) {
      if (error.name !== 'AbortError') {
        console.error('Error al compartir:', error)
      }
    }
  }
}

// Inicializar la aplicación
const pwaManager = new PWAManager()
window.sharePwa = () => pwaManager.sharePwa()

window.enablePushNotifications = async () => {
  try {
    window.localStorage.setItem('push_opt_in', 'true')
    window.localStorage.removeItem('push_banner_dismissed')
  } catch { }

  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.ready

  // DEBUG: Verificar qué es realmente window.Notification
  console.log('[PWA] Debug API:', {
    hasWindowNotification: 'Notification' in window,
    type: typeof window.Notification,
    permission: window.Notification ? window.Notification.permission : 'n/a',
    isSecureContext: window.isSecureContext
  })

  const NotificationAPI = window.Notification
  if (!NotificationAPI) {
    console.warn('[PWA] API de Notificaciones no encontrada en window')
    return
  }

  let permission = NotificationAPI.permission

  // Si por alguna razón es undefined, intentamos tratarlo como default
  if (typeof permission === 'undefined') {
    console.warn('[PWA] Notification.permission es undefined, asumiendo default')
    permission = 'default'
  }

  console.log('[PWA] Solicitando permiso. Estado actual:', permission)

  if (permission === 'default') {
    try {
      if (typeof NotificationAPI.requestPermission === 'function') {
        const result = NotificationAPI.requestPermission()
        if (result && typeof result.then === 'function') {
          permission = await result
        } else {
          permission = await new Promise((resolve) => {
            NotificationAPI.requestPermission(resolve)
          })
        }
      } else {
        console.warn('[PWA] requestPermission no es una función')
        return
      }
    } catch (e) {
      console.error('[PWA] Error al solicitar permiso:', e)
      return
    }
  }

  if (permission !== 'granted') {
    console.log('[PWA] Permiso final:', permission)
    return
  }

  await pwaManager.initPushNotifications(registration)
}
