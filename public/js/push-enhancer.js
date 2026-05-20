/* global localStorage, Notification */

/**
 * Mejorador de notificaciones Push para PWA
 * Asegura que las notificaciones lleguen incluso con la app cerrada
 */
class PushEnhancer {
  constructor () {
    this.subscriptionKey = 'push_subscription'
    this.sessionKey = 'push_session_active'
    this.renewalInterval = null
    this.heartbeatInterval = null
    this.init()
  }

  hasPushOptIn () {
    try {
      return window.localStorage.getItem('push_opt_in') === 'true'
    } catch {
      return false
    }
  }

  async init () {
    console.log('[PushEnhancer] Inicializando sistema de suscripción persistente')

    if (!this.hasPushOptIn()) {
      console.log('[PushEnhancer] Skip: push_opt_in no habilitado')
      return
    }

    // Marcar sesión como activa
    this.markSessionActive()

    // Esperar a que la sesión esté lista antes de inicializar
    if (window.location.pathname === '/') {
      // Si estamos en login, no intentar suscribirse automáticamente
      console.log('[PushEnhancer] En página de login, esperando autenticación...')
      return
    } else {
      // Si ya estamos autenticados, verificar inmediatamente
      await this.checkSubscription()
      if (!this.hasValidSubscription()) {
        await this.resubscribe()
      }
      this.setupPeriodicChecks()
      this.startSessionMaintenance()
    }

    // En localhost, mostrar recordatorio de permisos si es necesario
    if (window.location.hostname === 'localhost') {
      this.setupLocalhostReminder()
    }

    // Configurar limpieza al cerrar sesión
    this.setupSessionCleanup()
  }

  markSessionActive () {
    localStorage.setItem(this.sessionKey, 'true')
    localStorage.setItem('session_start_time', Date.now().toString())
    console.log('[PushEnhancer] Sesión marcada como activa')
  }

  markSessionInactive () {
    localStorage.setItem(this.sessionKey, 'false')
    console.log('[PushEnhancer] Sesión marcada como inactiva')
  }

  isSessionActive () {
    return localStorage.getItem(this.sessionKey) === 'true'
  }

  startSessionMaintenance () {
    console.log('[PushEnhancer] Iniciando mantenimiento de sesión')

    // Limpiar intervalos anteriores
    if (this.renewalInterval) clearInterval(this.renewalInterval)
    if (this.heartbeatInterval) clearInterval(this.heartbeatInterval)

    // Heartbeat cada 30 segundos para mantener sesión activa
    this.heartbeatInterval = setInterval(() => {
      if (this.isSessionActive()) {
        this.updateHeartbeat()
      }
    }, 30 * 1000)

    // Renovación preventiva cada 5 minutos mientras la sesión esté activa
    this.renewalInterval = setInterval(async () => {
      if (this.isSessionActive()) {
        console.log('[PushEnhancer] Mantenimiento: verificando suscripción activa')
        await this.checkSubscription()
        if (!this.hasValidSubscription()) {
          console.log('[PushEnhancer] Mantenimiento: renovando suscripción')
          await this.resubscribe()
        }
      }
    }, 5 * 60 * 1000) // 5 minutos
  }

  updateHeartbeat () {
    localStorage.setItem('push_heartbeat', Date.now().toString())
    console.log('[PushEnhancer] Heartbeat de sesión actualizado')
  }

  setupSessionCleanup () {
    // Detectar cierre de sesión
    window.addEventListener('beforeunload', () => {
      console.log('[PushEnhancer] Usuario cerrando página, limpiando sesión')
      this.markSessionInactive()
      this.cleanup()
    })

    // Detectar logout (si hay un botón de logout)
    document.addEventListener('click', (e) => {
      if (e.target.closest('a[href*="logout"]') ||
          e.target.closest('button[onclick*="logout"]') ||
          e.target.closest('form[action*="logout"]')) {
        console.log('[PushEnhancer] Detectado logout, limpiando sesión')
        this.markSessionInactive()
        this.cleanup()
      }
    })
  }

  cleanup () {
    if (this.renewalInterval) {
      clearInterval(this.renewalInterval)
      this.renewalInterval = null
    }
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }
    console.log('[PushEnhancer] Limpieza de intervalos completada')
  }

  setupPeriodicChecks () {
    // Verificar periódicamente (cada 2 minutos para mayor frecuencia)
    setInterval(() => this.checkSubscription(), 2 * 60 * 1000)

    // Verificar cuando la app se activa (desde background)
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        console.log('[PushEnhancer] App activada, verificando suscripción')
        this.checkSubscription()
      }
    })

    // Verificar cuando la app se enfoca
    window.addEventListener('focus', () => {
      console.log('[PushEnhancer] App enfocada, verificando suscripción')
      this.checkSubscription()
    })

    // Verificar antes de suspender (para mantener suscripción activa)
    window.addEventListener('beforeunload', () => {
      console.log('[PushEnhancer] App se cerrará, verificando suscripción')
      this.checkSubscription()
    })
  }

  setupLocalhostReminder () {
    // Verificar si necesita recordar permisos
    const needsReminder = localStorage.getItem('push-reminder-needed')

    if (needsReminder === 'true') {
      // Mostrar mensaje amigable para localhost
      setTimeout(() => {
        if (Notification.permission === 'default') {
          console.log('[PushEnhancer] Localhost: Recordatorio de permisos disponible')
          // Podrías mostrar un toast o banner aquí si quieres
        }
      }, 2000)
    }

    // Verificar permisos actuales
    if (Notification.permission === 'granted') {
      localStorage.removeItem('push-reminder-needed')
    }
  }

  async checkSubscription () {
    try {
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()

      console.log('[PushEnhancer] Suscripción actual:', !!subscription)

      if (!subscription) {
        console.log('[PushEnhancer] No hay suscripción, re-suscibiendo...')
        if (Notification.permission !== 'granted') {
          console.log('[PushEnhancer] Skip: permiso no concedido; se requiere acción del usuario')
          return
        }
        await this.resubscribe()
        return
      }

      // Verificar si la suscripción está expirada o por expirar
      const expirationTime = subscription.expirationTime
      const now = Date.now()

      // Si expira en menos de 1 hora, renovar preventivamente
      if (expirationTime && (expirationTime - now) < 60 * 60 * 1000) {
        console.log('[PushEnhancer] Suscripción por expirar, renovando preventivamente...')
        await this.resubscribe()
        return
      }

      // Verificar si la suscripción es válida haciendo un ping al servidor
      const isValid = await this.validateSubscription(subscription)
      if (!isValid) {
        console.log('[PushEnhancer] Suscripción inválida, renovando...')
        await this.resubscribe()
      }
    } catch (error) {
      console.error('[PushEnhancer] Error verificando suscripción:', error)
      // En caso de error, intentar re-suscribir
      await this.resubscribe()
    }
  }

  async validateSubscription (subscription) {
    try {
      const response = await fetch('/api/push/validate-subscription', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ endpoint: subscription.endpoint })
      })

      if (response.ok) {
        const data = await response.json()
        return data.valid
      } else if (response.status === 401) {
        console.log('[PushEnhancer] No autenticado para validar, asumiendo inválido')
        return false
      }
      return false
    } catch (error) {
      console.error('[PushEnhancer] Error validando suscripción:', error)
      return false
    }
  }

  async resubscribe () {
    try {
      console.log('[PushEnhancer] Iniciando re-suscripción con sesión activa')

      // FORZAR ACTIVACIÓN DEL SERVICE WORKER
      const registration = await navigator.serviceWorker.ready
      console.log('[PushEnhancer] Service Worker state:', registration.active?.state)

      // Si el service worker no está activo, forzar activación
      if (!registration.active || registration.active.state !== 'activated') {
        console.log('[PushEnhancer] Forzando activación del Service Worker...')
        await registration.update()

        // Esperar a que se active completamente
        await new Promise(resolve => {
          const checkActivation = () => {
            if (registration.active && registration.active.state === 'activated') {
              console.log('[PushEnhancer] Service Worker activado correctamente')
              resolve()
            } else {
              setTimeout(checkActivation, 100)
            }
          }
          checkActivation()
        })
      }

      // Nunca solicitar permiso automáticamente (Chrome puede marcarlo como engañoso/spam)
      if (Notification.permission !== 'granted') {
        console.log('[PushEnhancer] Skip: permiso no concedido; se requiere acción del usuario')
        return
      }

      // Obtener nueva suscripción
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: this.urlB64ToUint8Array(await this.getPublicKey())
      })

      console.log('[PushEnhancer] Nueva suscripción creada:', subscription)

      // Enviar suscripción al servidor
      await this.sendSubscriptionToServer(subscription)

      // Guardar localmente con timestamp y marcador de sesión
      const subscriptionData = {
        ...subscription,
        createdAt: Date.now(),
        lastValidated: Date.now(),
        sessionId: localStorage.getItem('session_start_time'),
        sessionActive: true
      }
      localStorage.setItem(this.subscriptionKey, JSON.stringify(subscriptionData))

      // Marcar sesión como activa y guardar metadata
      this.markSessionActive()
      localStorage.setItem('pushSubscription', JSON.stringify({
        subscription,
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        sessionId: this.getSessionId()
      }))

      // INICIAR HEARTBEAT PARA MANTENER SERVICE WORKER ACTIVO
      this.startHeartbeat()

      console.log('[PushEnhancer] Re-suscripción completada exitosamente')
      return true
    } catch (error) {
      console.error('[PushEnhancer] Error re-suscibiendo:', error)
    }
  }

  async sendSubscriptionToServer (subscription) {
    try {
      const response = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(subscription)
      })

      if (response.ok) {
        console.log('[PushEnhancer] Suscripción enviada al servidor')
      } else if (response.status === 401) {
        console.log('[PushEnhancer] No autenticado, deteniendo reintentos...')
        // No reintentar automáticamente si no está autenticado
        return false
      } else {
        console.error('[PushEnhancer] Error del servidor:', response.status)
      }
    } catch (error) {
      console.error('[PushEnhancer] Error enviando suscripción:', error)
    }
    return false
  }

  async getPublicKey () {
    try {
      const response = await fetch('/api/push/get-public-key')
      const data = await response.json()
      return data.publicKey
    } catch (error) {
      console.error('[PushEnhancer] Error obteniendo clave pública:', error)
      return null
    }
  }

  urlB64ToUint8Array (base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4)
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
    const rawData = window.atob(base64)
    const outputArray = new Uint8Array(rawData.length)
    for (let i = 0; i < rawData.length; ++i) {
      outputArray[i] = rawData.charCodeAt(i)
    }
    return outputArray
  }

  getSessionId () {
    return localStorage.getItem('session_start_time') || Date.now().toString()
  }

  hasValidSubscription () {
    return false
  }
}

// Inicializar cuando Service Worker esté listo
if ('serviceWorker' in navigator && 'PushManager' in window) {
  navigator.serviceWorker.ready.then(() => {
    window.pushEnhancer = new PushEnhancer()
    console.log('[PushEnhancer] Inicializado')

    // Verificar si se solicita renovación por URL
    const urlParams = new URLSearchParams(window.location.search)
    if (urlParams.get('renew-push') === 'true') {
      console.log('[PushEnhancer] Renovación solicitada por URL')
      window.pushEnhancer.resubscribe()

      // Limpiar URL
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  })
}
