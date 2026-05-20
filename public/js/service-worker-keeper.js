/* global localStorage */

/**
 * Service Worker Keeper - Mantiene el Service Worker activo para recibir notificaciones
 * Soluciona el problema de notificaciones que no llegan cuando la app está cerrada
 */
class ServiceWorkerKeeper {
  constructor () {
    this.heartbeatInterval = null
    this.checkInterval = null
    this.isKeepingAlive = false
  }

  start () {
    if (this.isKeepingAlive) {
      console.log('[SW Keeper] Ya está activo')
      return
    }

    console.log('[SW Keeper] Iniciando mantenimiento de Service Worker')
    this.isKeepingAlive = true

    // Verificar cada 30 segundos
    this.checkInterval = setInterval(() => {
      this.checkServiceWorker()
    }, 30000)

    // Heartbeat cada 5 minutos
    this.heartbeatInterval = setInterval(() => {
      this.sendHeartbeat()
    }, 300000)

    // Verificar inmediatamente
    this.checkServiceWorker()
  }

  async checkServiceWorker () {
    try {
      const registration = await navigator.serviceWorker.ready
      const sw = registration.active

      if (!sw) {
        console.warn('[SW Keeper] No hay Service Worker activo, intentando registrar...')
        await this.registerServiceWorker()
        return
      }

      console.log('[SW Keeper] Service Worker state:', sw.state)

      // Si está instalado pero no activo, forzar activación
      if (sw.state === 'installed') {
        console.log('[SW Keeper] Forzando activación del Service Worker')
        sw.postMessage({ type: 'ACTIVATE_NOW' })
      }

      // Verificar si responde a mensajes
      const response = await this.pingServiceWorker(sw)
      if (!response) {
        console.warn('[SW Keeper] Service Worker no responde, recargando...')
        await this.reloadServiceWorker()
      }
    } catch (error) {
      console.error('[SW Keeper] Error verificando Service Worker:', error)
    }
  }

  async pingServiceWorker (sw) {
    return new Promise((resolve) => {
      const timeout = setTimeout(() => {
        console.warn('[SW Keeper] Timeout esperando respuesta del Service Worker')
        resolve(false)
      }, 3000)

      const messageChannel = new MessageChannel()

      messageChannel.port1.onmessage = () => {
        clearTimeout(timeout)
        resolve(true)
      }

      sw.postMessage({ type: 'PING' }, [messageChannel.port2])
    })
  }

  async registerServiceWorker () {
    try {
      const registration = await navigator.serviceWorker.register('/service-worker.js')
      console.log('[SW Keeper] Service Worker registrado:', registration)

      // Esperar a que se active
      await new Promise(resolve => {
        const checkActive = () => {
          if (registration.active && registration.active.state === 'activated') {
            resolve()
          } else {
            setTimeout(checkActive, 100)
          }
        }
        checkActive()
      })
    } catch (error) {
      console.error('[SW Keeper] Error registrando Service Worker:', error)
    }
  }

  async reloadServiceWorker () {
    try {
      const registration = await navigator.serviceWorker.ready
      await registration.update()

      // Esperar a que se recargue
      await new Promise(resolve => {
        const checkReload = () => {
          if (registration.active && registration.active.state === 'activated') {
            resolve()
          } else {
            setTimeout(checkReload, 100)
          }
        }
        checkReload()
      })

      console.log('[SW Keeper] Service Worker recargado exitosamente')
    } catch (error) {
      console.error('[SW Keeper] Error recargando Service Worker:', error)
    }
  }

  sendHeartbeat () {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.ready.then(registration => {
        if (registration.active) {
          registration.active.postMessage({
            type: 'HEARTBEAT',
            timestamp: Date.now()
          })
          console.log('[SW Keeper] Heartbeat enviado al Service Worker')
        }
      })
    }
  }

  stop () {
    console.log('[SW Keeper] Deteniendo mantenimiento')

    if (this.checkInterval) {
      clearInterval(this.checkInterval)
      this.checkInterval = null
    }

    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
    }

    this.isKeepingAlive = false
  }
}

// Inicializar automáticamente si estamos en una página que usa notificaciones
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.swKeeper = new ServiceWorkerKeeper()

  // Iniciar solo si hay una sesión activa
  const hasActiveSession = localStorage.getItem('session_start_time')
  if (hasActiveSession) {
    window.swKeeper.start()
  }

  console.log('[SW Keeper] Service Worker Keeper inicializado')
}
