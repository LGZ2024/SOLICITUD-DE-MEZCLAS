/* global localStorage, Notification */

/**
 * Windows Fix - Soluciona problemas de notificaciones en Windows PWA
 * Windows tiene comportamiento diferente con Service Workers cuando la app está cerrada
 */
class WindowsFix {
  constructor () {
    this.isWindows = this.detectWindows()
    this.keepAliveInterval = null
    this.isPWA = this.detectPWA()
  }

  detectWindows () {
    return navigator.userAgent.includes('Windows')
  }

  detectPWA () {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true ||
           document.referrer.includes('android-app://')
  }

  async applyFixes () {
    console.log('[WindowsFix] Aplicando fixes para Windows PWA')

    if (!this.isWindows) {
      console.log('[WindowsFix] No es Windows, omitiendo fixes')
      return
    }

    if (!this.isPWA) {
      console.log('[WindowsFix] No es PWA, omitiendo fixes')
      return
    }

    await this.fixServiceWorkerPersistence()
    await this.setupWindowsKeepAlive()
    await this.setupNotificationListener()
  }

  async fixServiceWorkerPersistence () {
    console.log('[WindowsFix] Configurando Service Worker persistente para Windows')

    try {
      const registration = await navigator.serviceWorker.ready

      // En Windows, necesitamos forzar la persistencia del SW
      if ('permissions' in navigator) {
        try {
          // Solicitar permisos persistentes si está disponible
          const persistentPermission = await navigator.permissions.query({
            name: 'persistent-storage'
          })

          console.log('[WindowsFix] Permiso storage persistente:', persistentPermission.state)
        } catch (error) {
          console.log('[WindowsFix] Storage persistente no disponible:', error.message)
        }
      }

      // Forzar actualización del Service Worker
      await registration.update()

      // Esperar activación
      await new Promise(resolve => {
        const checkActive = () => {
          if (registration.active && registration.active.state === 'activated') {
            console.log('[WindowsFix] Service Worker activado para Windows')
            resolve()
          } else {
            setTimeout(checkActive, 100)
          }
        }
        checkActive()
      })

      return true
    } catch (error) {
      console.error('[WindowsFix] Error configurando SW persistente:', error)
      return false
    }
  }

  async setupWindowsKeepAlive () {
    console.log('[WindowsFix] Configurando keep-alive específico para Windows')

    // En Windows, necesitamos mantener comunicación constante con el SW
    this.keepAliveInterval = setInterval(async () => {
      try {
        const registration = await navigator.serviceWorker.ready

        if (registration.active) {
          // Enviar mensaje para mantener SW activo
          registration.active.postMessage({
            type: 'WINDOWS_KEEP_ALIVE',
            timestamp: Date.now(),
            isPWA: this.isPWA
          })

          console.log('[WindowsFix] Keep-alive enviado a Service Worker')
        }
      } catch (error) {
        console.error('[WindowsFix] Error en keep-alive:', error)
      }
    }, 15000) // Cada 15 segundos (más frecuente en Windows)

    // También verificar cuando la página se enfoca
    window.addEventListener('focus', () => {
      console.log('[WindowsFix] Ventana enfocada, verificando SW')
      this.checkServiceWorker()
    })

    // Verificar cuando la página se activa desde background
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        console.log('[WindowsFix] Página visible, verificando SW')
        this.checkServiceWorker()
      }
    })
  }

  async checkServiceWorker () {
    try {
      const registration = await navigator.serviceWorker.ready

      if (!registration.active) {
        console.warn('[WindowsFix] Service Worker no activo, intentando reactivar')
        await registration.update()
      } else {
        console.log('[WindowsFix] Service Worker activo:', registration.active.state)
      }
    } catch (error) {
      console.error('[WindowsFix] Error verificando Service Worker:', error)
    }
  }

  async setupNotificationListener () {
    console.log('[WindowsFix] Configurando listener de notificaciones para Windows')

    // Escuchar mensajes del Service Worker
    navigator.serviceWorker.addEventListener('message', (event) => {
      console.log('[WindowsFix] Mensaje del SW:', event.data)

      if (event.data && event.data.type === 'KEEP_ALIVE') {
        console.log('[WindowsFix] Keep-alive recibido del SW')
      }
    })

    // Configurar notificación de prueba para Windows
    if (Notification.permission === 'granted') {
      this.scheduleTestNotification()
    }
  }

  scheduleTestNotification () {
    // Programar notificación de prueba cada 5 minutos para verificar funcionamiento
    setTimeout(() => {
      if (Notification.permission === 'granted') {
        const testNotification = new Notification('🪟 Test Windows PWA', {
          body: 'Verificando que las notificaciones funcionan en Windows',
          icon: '/images/LogoTransp.webp',
          tag: 'windows-test',
          requireInteraction: false
        })

        setTimeout(() => testNotification.close(), 3000)
        console.log('[WindowsFix] Notificación de prueba enviada')
      }
    }, 5 * 60 * 1000) // 5 minutos
  }

  showWindowsInstructions () {
    const instructionsId = 'windows-instructions'

    // No mostrar si ya se mostró hoy
    const lastShown = localStorage.getItem(instructionsId)
    const today = new Date().toDateString()

    if (lastShown === today) {
      return
    }

    const instructions = document.createElement('div')
    instructions.id = instructionsId
    instructions.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #0078d4;
      color: white;
      padding: 15px;
      border-radius: 8px;
      z-index: 9999;
      max-width: 350px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
    `

    instructions.innerHTML = `
      <div style="display: flex; align-items: center; margin-bottom: 10px;">
        <strong>🪟 Configuración Windows PWA</strong>
        <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; margin-left: 10px; cursor: pointer;">×</button>
      </div>
      <p style="margin: 0; line-height: 1.4;">
        Para recibir notificaciones cuando la app esté cerrada en Windows:
      </p>
      <ul style="margin: 10px 0; padding-left: 20px; font-size: 12px;">
        <li>Asegúrate que la app esté instalada como PWA</li>
        <li>Ve a Configuración > Sistema > Notificaciones</li>
        <li>Activa notificaciones para la aplicación</li>
        <li>Verifica que no esté en modo "No molestar"</li>
      </ul>
      <p style="margin: 10px 0 0 0; font-size: 11px; opacity: 0.9;">
        Las notificaciones pueden tardar hasta 30 segundos en llegar con la app cerrada
      </p>
    `

    document.body.appendChild(instructions)

    // Guardar que se mostró hoy
    localStorage.setItem(instructionsId, today)

    // Auto-ocultar después de 15 segundos
    setTimeout(() => {
      if (instructions.parentElement) {
        instructions.remove()
      }
    }, 15000)
  }

  cleanup () {
    if (this.keepAliveInterval) {
      clearInterval(this.keepAliveInterval)
      this.keepAliveInterval = null
    }
    console.log('[WindowsFix] Limpieza completada')
  }
}

// Inicializar automáticamente si estamos en Windows PWA
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.windowsFix = new WindowsFix()

  // Aplicar fixes cuando el Service Worker esté listo
  navigator.serviceWorker.ready.then(() => {
    window.windowsFix.applyFixes()

    // Mostrar instrucciones si es Windows PWA
    if (window.windowsFix.isWindows && window.windowsFix.isPWA) {
      setTimeout(() => {
        window.windowsFix.showWindowsInstructions()
      }, 3000)
    }
  })

  console.log('[WindowsFix] Windows Fix inicializado')
}
