class ServiceWorkerUpdater {
  constructor() {
    this.notificationTimeout = 0
    this.registerMessageListener()
    this.checkCurrentState() // Verificar estado actual (waiting)
    this.checkForUpdates() // Verificar actualizaciones al iniciar
  }

  ensureUpdateStyles() {
    if (document.getElementById('sw-update-banner-styles')) return
    const style = document.createElement('style')
    style.id = 'sw-update-banner-styles'
    style.textContent = `
      .update-notification {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 1000;
        width: calc(100% - 20px);
        margin: 0 auto;
        max-width: 980px;
        box-sizing: border-box;
        height: auto !important;
        min-height: 0 !important;
        max-height: none !important;
        background: #e7f1ff;
        border: 1px solid #b6d4fe;
        color: #084298;
        padding: 10px 12px;
        border-radius: 10px;
      }

      .update-notification .sw-update-content {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        flex-wrap: wrap;
        height: auto !important;
        min-height: 0 !important;
      }

      .update-notification p {
        margin: 0;
        font-weight: 700;
        font-size: 14px;
        line-height: 1.2;
      }

      .update-notification .sw-update-buttons {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }

      .update-notification .btn-primary,
      .update-notification .btn-secondary {
        appearance: none;
        border: 0;
        border-radius: 999px;
        padding: 10px 14px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
      }

      .update-notification .btn-primary {
        background: #0d6efd;
        color: #fff;
      }

      .update-notification .btn-secondary {
        background: #6c757d;
        color: #fff;
      }

      @media (max-width: 640px) {
        .update-notification {
          width: calc(100% - 20px);
          border-radius: 12px;
        }

        .update-notification .sw-update-content {
          flex-direction: column;
          align-items: stretch;
        }

        .update-notification .sw-update-buttons {
          width: 100%;
        }

        .update-notification .btn-primary,
        .update-notification .btn-secondary {
          width: 100%;
          text-align: center;
        }
      }
    `.trim()
    document.head.appendChild(style)
  }

  getTopOffset() {
    try {
      const header = document.querySelector('header') || document.querySelector('.navbar.fixed-top')
      if (header && header.offsetHeight) return header.offsetHeight + 10
    } catch {
      // noop
    }
    return 10
  }

  // Método para verificar actualizaciones periódicamente
  async checkForUpdates() {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration) {
        await registration.update()
      }
    } catch (error) {
      console.error('Error al verificar actualizaciones:', error)
    }

    // Verificar cada 60 minutos
    setTimeout(() => this.checkForUpdates(), 60 * 60 * 1000)
  }

  registerMessageListener() {
    if (!navigator.serviceWorker) {
      console.warn('Service Worker no soportado')
      return
    }

    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data.type === 'UPDATE_AVAILABLE') {
        this.showUpdateNotification(event.data.version)
      }
    })
  }

  async checkCurrentState() {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      if (registration && registration.waiting) {
        console.log('[SW Update] Detectado worker en estado waiting al cargar')
        this.showUpdateNotification()
      }
    } catch (error) {
      console.warn('[SW Update] Error al verificar estado inicial:', error)
    }
  }

  showUpdateNotification(version) {
    // Solo mostrar si ya hay un Service Worker controlando la página
    if (!navigator.serviceWorker.controller) {
      console.log('[SW Update] Ignorando notificación: no hay controller previo')
      return
    }

    // No mostrar en login, logout o root para evitar ruido visual
    const isLoginPage = window.location.pathname === '/' ||
      window.location.pathname === '/login' ||
      window.location.pathname === '/logout'

    if (isLoginPage) {
      console.log('[SW Update] Ignorando notificación: estamos en la página de inicio/sesión')
      return
    }

    const existingNotification = document.querySelector('.update-notification')
    if (existingNotification) {
      existingNotification.remove()
    }

    const notification = this.createNotificationElement(version)
    document.body.appendChild(notification)

    this.setupNotificationListeners(notification)

    // Notificar al banner de permisos para que se re-posicione
    window.dispatchEvent(new CustomEvent('sw-update-visible'))

    // Mantener visible hasta acción del usuario (Actualizar ahora / Más tarde)
    if (this.notificationTimeout > 0) {
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove()
        }
      }, this.notificationTimeout)
    }
  }

  createNotificationElement(version) {
    const notification = document.createElement('div')
    notification.className = 'update-notification'
    const versionText = version ? ` (${version})` : ''
    notification.innerHTML = `
      <div class="sw-update-content">
        <p>¡Nueva versión disponible!${versionText}</p>
        <div class="sw-update-buttons">
          <button id="updateNow" class="btn-primary">Actualizar ahora</button>
          <button id="updateLater" class="btn-secondary">Más tarde</button>
        </div>
      </div>
    `
    return notification
  }

  setupNotificationListeners(notification) {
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

  async performUpdate() {
    try {
      const registration = await navigator.serviceWorker.getRegistration()
      const worker = registration.waiting || registration.installing || registration.active

      if (worker) {
        // Mostrar mensaje de carga
        this.showLoadingState()

        worker.postMessage({ type: 'SKIP_WAITING' })

        // Esperar a que el nuevo SW tome control antes de recargar
        await new Promise(resolve => {
          let settled = false
          const done = () => {
            if (settled) return
            settled = true
            resolve()
          }

          navigator.serviceWorker.addEventListener('controllerchange', done, { once: true })
          setTimeout(done, 3000) // Timeout ligeramente mayor
        })

        window.location.reload()
      } else {
        window.location.reload() // Fallback simple
      }
    } catch (error) {
      console.error('Error durante la actualización:', error)
      this.showErrorMessage()
    }
  }

  showLoadingState() {
    const spinnerContainer = document.getElementsByClassName('spinner-container')
    spinnerContainer[0].innerHTML = ''
    const loader = document.createElement('div')
    loader.className = 'update-loader'
    loader.innerHTML = '<p>Actualizando...</p>'
    spinnerContainer[0].appendChild(loader)
    // Show spinner directly
    const spinner = document.getElementById('spinner')
    if (spinner) spinner.style.display = 'flex'
  }

  showErrorMessage() {
    // Hide spinner directly
    const spinner = document.getElementById('spinner')
    if (spinner) spinner.style.display = 'none'
    const errorMsg = document.createElement('div')
    errorMsg.className = 'update-error'
    errorMsg.innerHTML = '<p>Error al actualizar. Por favor, recarga la página.</p>'
    document.body.appendChild(errorMsg)

    setTimeout(() => errorMsg.remove(), 3000)
  }
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      window.serviceWorkerUpdater = new ServiceWorkerUpdater()
    }, { once: true })
  } else {
    window.serviceWorkerUpdater = new ServiceWorkerUpdater()
  }
}
