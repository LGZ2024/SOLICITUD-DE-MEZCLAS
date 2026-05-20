/* global localStorage, Notification */

/**
 * Helper para manejar permisos de notificación en localhost
 * Los navegadores resetean permisos en localhost por seguridad
 */
class LocalhostPermissionHelper {
  constructor() {
    this.permissionKey = 'localhost-notification-permission'
    this.init()
  }

  init() {
    // Solo ejecutar en localhost
    if (window.location.hostname !== 'localhost') return

    // Verificar estado de permisos
    this.checkPermissionStatus()

    // Configurar recordatorios suaves
    this.setupSoftReminders()
  }

  checkPermissionStatus() {
    const currentPermission = Notification.permission
    const savedPermission = localStorage.getItem(this.permissionKey)

    console.log('[LocalhostHelper] Permiso actual:', currentPermission)
    console.log('[LocalhostHelper] Permiso guardado:', savedPermission)

    // Si el permiso cambió a 'default' (reset), mostrar recordatorio
    if (savedPermission === 'granted' && currentPermission === 'default') {
      console.log('[LocalhostHelper] Permiso reseteado, mostrando recordatorio')
      this.showPermissionReminder()
    }

    // Guardar estado actual
    localStorage.setItem(this.permissionKey, currentPermission)
  }

  setupSoftReminders() {
    // Verificar cada 30 segundos en desarrollo
    setInterval(() => {
      this.checkPermissionStatus()
    }, 30 * 1000)

    // Verificar cuando la app gana foco
    window.addEventListener('focus', () => {
      setTimeout(() => this.checkPermissionStatus(), 1000)
    })

    // Verificar cuando la página se vuelve visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        setTimeout(() => this.checkPermissionStatus(), 1000)
      }
    })
  }

  showPermissionReminder() {
    // Crear banner no intrusivo
    const banner = document.createElement('div')
    banner.id = 'permission-reminder'
    banner.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #0d6efd;
      color: white;
      padding: 10px 15px;
      border-radius: 8px;
      font-size: 14px;
      z-index: 9999;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
      max-width: 300px;
      animation: slideIn 0.3s ease;
    `
    
    banner.innerHTML = `
      <div style="display: flex; align-items: center; gap: 10px;">
        <span>🔔</span>
        <span>Las notificaciones necesitan permiso en localhost</span>
        <button onclick="this.parentElement.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer; font-size: 16px;">×</button>
      </div>
    `

    // Agregar animación
    const style = document.createElement('style')
    style.textContent = `
      @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `
    document.head.appendChild(style)

    // Mostrar banner
    document.body.appendChild(banner)

    // Auto-ocultar después de 5 segundos
    setTimeout(() => {
      if (document.getElementById('permission-reminder')) {
        banner.remove()
      }
    }, 5000)

    // Solicitar permiso al hacer clic en el banner
    banner.addEventListener('click', async (e) => {
      if (e.target.tagName !== 'BUTTON') {
        const permission = await Notification.requestPermission()
        if (permission === 'granted') {
          banner.remove()
          localStorage.setItem(this.permissionKey, 'granted')
          console.log('[LocalhostHelper] Permiso concedido')
        }
      }
    })
  }

  // Método público para solicitar permiso manualmente
  async requestPermission() {
    const permission = await Notification.requestPermission()
    localStorage.setItem(this.permissionKey, permission)
    return permission
  }
}

// Inicializar solo en localhost
if (window.location.hostname === 'localhost') {
  window.localhostPermissionHelper = new LocalhostPermissionHelper()
}
