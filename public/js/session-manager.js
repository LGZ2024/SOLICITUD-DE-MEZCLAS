/* global localStorage */

/**
 * Gestor de persistencia de sesión para PWA
 * Asegura que la sesión permanezca activa al reabrir la aplicación
 */
class SessionManager {
  constructor () {
    this.SESSION_KEY = 'pwa_session_active'
    this.LAST_ACTIVITY_KEY = 'pwa_last_activity'
    this.init()
  }

  init () {
    // Marcar actividad cuando la página está visible
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) {
        this.updateLastActivity()
      }
    })

    // Marcar actividad en interacciones del usuario
    const events = ['mousedown', 'keydown', 'scroll', 'touchstart']
    events.forEach(event => {
      document.addEventListener(event, () => this.updateLastActivity(), { passive: true })
    })

    // Verificar sesión al cargar la página
    this.checkSessionOnLoad()
  }

  updateLastActivity () {
    localStorage.setItem(this.LAST_ACTIVITY_KEY, Date.now().toString())
    localStorage.setItem(this.SESSION_KEY, 'true')
  }

  checkSessionOnLoad () {
    const lastActivity = localStorage.getItem(this.LAST_ACTIVITY_KEY)
    const sessionActive = localStorage.getItem(this.SESSION_KEY)

    // Si hay actividad reciente (menos de 7 días), mantener sesión activa
    if (lastActivity && sessionActive === 'true') {
      const timeDiff = Date.now() - parseInt(lastActivity)
      const sevenDays = 7 * 24 * 60 * 60 * 1000

      if (timeDiff < sevenDays) {
        console.log('[SessionManager] Sesión reactivada automáticamente')
        this.updateLastActivity()
        return
      }
    }

    // Limpiar si la sesión está muy inactiva
    this.clearSession()
  }

  clearSession () {
    localStorage.removeItem(this.SESSION_KEY)
    localStorage.removeItem(this.LAST_ACTIVITY_KEY)
    console.log('[SessionManager] Sesión limpiada por inactividad')
  }

  // Método para llamar cuando el usuario inicia sesión
  onLogin () {
    this.updateLastActivity()
    console.log('[SessionManager] Sesión iniciada')
  }

  // Método para llamar cuando el usuario cierra sesión
  onLogout () {
    this.clearSession()
    console.log('[SessionManager] Sesión cerrada')
  }

  async logout () {
    this.onLogout()
    try {
      await fetch('/protected/cerrarSesion', { method: 'POST' })
    } catch {
      // El servidor puede responder con redirect; ignorar error
    }
    window.location.href = '/'
  }
}

// Crear instancia global
window.sessionManager = new SessionManager()

// Auto-inicialización
if (typeof window !== 'undefined') {
  // Esperar a que el DOM esté listo
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      console.log('[SessionManager] Inicializado')
    })
  } else {
    console.log('[SessionManager] Inicializado')
  }
}
