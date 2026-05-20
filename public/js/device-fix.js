/* global localStorage, Notification */

/**
 * Device Fix - Soluciona problemas de notificaciones en dispositivos específicos
 * Principalmente para Android con configuraciones de batería agresivas
 */
class DeviceFix {
  constructor() {
    this.deviceInfo = this.getDeviceInfo()
    this.isProblematicDevice = this.detectProblematicDevice()
  }

  getDeviceInfo() {
    const ua = navigator.userAgent
    const isAndroid = /Android/i.test(ua)
    const isChrome = /Chrome/i.test(ua)
    const isSamsung = /Samsung/i.test(ua)
    const isXiaomi = /Xiaomi/i.test(ua)
    const isHuawei = /Huawei/i.test(ua)
    const isOppo = /OPPO/i.test(ua)
    const isVivo = /Vivo/i.test(ua)

    return {
      userAgent: ua,
      isAndroid,
      isChrome,
      isSamsung,
      isXiaomi,
      isHuawei,
      isOppo,
      isVivo,
      hasBatteryOptimization: isAndroid && (isSamsung || isXiaomi || isHuawei || isOppo || isVivo)
    }
  }

  detectProblematicDevice() {
    const { isAndroid, hasBatteryOptimization } = this.deviceInfo

    // Android con optimización de batería suele tener problemas
    return isAndroid && hasBatteryOptimization
  }

  async applyFixes() {
    console.log('[DeviceFix] Aplicando correcciones para dispositivo:', this.deviceInfo)

    if (this.isProblematicDevice) {
      await this.fixServiceWorkerPersistence()
      await this.fixBatteryOptimization()
      await this.fixBackgroundSync()
    }
  }

  async fixServiceWorkerPersistence() {
    console.log('[DeviceFix] Aplicando fix para Service Worker persistente')

    try {
      // Forzar registro persistente del Service Worker
      const registration = await navigator.serviceWorker.register('/service-worker.js', {
        scope: '/'
      })

      // Intentar hacer el Service Worker persistente
      if ('permissions' in navigator) {
        try {
          const permission = await navigator.permissions.query({
            name: 'persistent-storage'
          })

          if (permission.state === 'granted') {
            console.log('[DeviceFix] Storage persistente concedido')
          }
        } catch (error) {
          console.log('[DeviceFix] Storage persistente no disponible:', error.message)
        }
      }

      // Forzar actualización inmediata
      await registration.update()

      // Esperar a que esté activo
      await new Promise(resolve => {
        const checkActive = () => {
          if (registration.active && registration.active.state === 'activated') {
            console.log('[DeviceFix] Service Worker activado y persistente')
            resolve()
          } else {
            setTimeout(checkActive, 100)
          }
        }
        checkActive()
      })

      return true
    } catch (error) {
      console.error('[DeviceFix] Error aplicando fix de Service Worker:', error)
      return false
    }
  }

  async fixBatteryOptimization() {
    console.log('[DeviceFix] Detectando optimización de batería')

    // Mostrar advertencia al usuario sobre optimización de batería
    if (this.deviceInfo.hasBatteryOptimization) {
      this.showBatteryWarning()
    }
  }

  showBatteryWarning() {
    const warningId = 'battery-optimization-warning'

    // No mostrar si ya se mostró hoy
    const lastShown = localStorage.getItem(warningId)
    const today = new Date().toDateString()

    if (lastShown === today) {
      return
    }

    const warning = document.createElement('div')
    warning.id = warningId
    warning.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #ff6b6b;
      color: white;
      padding: 15px;
      border-radius: 8px;
      z-index: 9999;
      max-width: 300px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      font-family: system-ui, -apple-system, sans-serif;
      font-size: 14px;
    `

    warning.innerHTML = `
      <div style="display: flex; align-items: center; margin-bottom: 10px;">
        <strong>⚠️ Optimización de Batería Detectada</strong>
        <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; font-size: 18px; margin-left: 10px; cursor: pointer;">×</button>
      </div>
      <p style="margin: 0; line-height: 1.4;">
        Tu dispositivo tiene optimización de batería que puede afectar las notificaciones cuando la app está cerrada.
      </p>
      <p style="margin: 10px 0 0 0; font-size: 12px;">
        <strong>Solución:</strong> Ve a Ajustes > Batería > Aplicaciones > Solicitudes Almacen > "Sin optimización"
      </p>
    `

    document.body.appendChild(warning)

    // Guardar que se mostró hoy
    localStorage.setItem(warningId, today)

    // Auto-ocultar después de 10 segundos
    setTimeout(() => {
      if (warning.parentElement) {
        warning.remove()
      }
    }, 10000)
  }

  async fixBackgroundSync() {
    console.log('[DeviceFix] Configurando sincronización en background')

    try {
      const registration = await navigator.serviceWorker.ready

      // Registrar periodic sync si está disponible
      if ('periodicSync' in registration) {
        try {
          const registrationSync = await registration.periodicSync.register('keep-alive', {
            minInterval: 24 * 60 * 60 * 1000 // Cada 24 horas
          })
          console.log('[DeviceFix] Periodic sync registrado:', registrationSync)
        } catch (error) {
          console.log('[DeviceFix] Periodic sync no disponible:', error.message)
        }
      }

      // Registrar background sync
      if ('sync' in registration) {
        console.log('[DeviceFix] Background sync disponible')
      }
    } catch (error) {
      console.error('[DeviceFix] Error configurando background sync:', error)
    }
  }

  async testNotificationSupport() {
    console.log('[DeviceFix] Probando soporte de notificaciones')

    if (!('Notification' in window)) {
      console.error('[DeviceFix] Este navegador no soporta notificaciones')
      return false
    }

    if (Notification.permission === 'denied') {
      console.warn('[DeviceFix] Permisos de notificación denegados')
      return false
    }

    // Probar notificación silenciosa
    try {
      const testNotification = new Notification('Test de Dispositivo', {
        body: 'Verificando soporte de notificaciones...',
        icon: '/images/LogoTransp.webp',
        silent: true,
        requireInteraction: false
      })

      setTimeout(() => testNotification.close(), 3000)
      return true
    } catch (error) {
      console.error('[DeviceFix] Error creando notificación de prueba:', error)
      return false
    }
  }
}

// Inicializar automáticamente
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.deviceFix = new DeviceFix()

  // Aplicar fixes cuando el Service Worker esté listo
  navigator.serviceWorker.ready.then(() => {
    window.deviceFix.applyFixes()
  })

  console.log('[DeviceFix] Device Fix inicializado para:', window.deviceFix.deviceInfo)
}
