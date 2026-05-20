/* global localStorage */

/**
 * Gestor de persistencia de sesión para mantener suscripciones push activas
 */
class SessionPersistence {
  constructor() {
    this.sessionKey = 'user_session_active'
    this.heartbeatKey = 'session_heartbeat'
    this.heartbeatInterval = null
    this.init()
  }

  init() {
    console.log('[SessionPersistence] Inicializando persistencia de sesión')

    // Detectar si hay una sesión activa
    this.detectActiveSession()

    // Iniciar heartbeat si hay sesión activa
    if (this.isSessionActive()) {
      this.startHeartbeat()
    }

    // Configurar eventos de sesión
    this.setupSessionEvents()
  }

  detectActiveSession() {
    // Verificar si hay cookie de sesión
    const cookies = document.cookie.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=')
      acc[key] = value
      return acc
    }, {})

    if (cookies.access_token) {
      console.log('[SessionPersistence] Sesión detectada via cookie')
      this.markSessionActive()
    } else {
      console.log('[SessionPersistence] No hay sesión activa')
      this.markSessionInactive()
    }
  }

  markSessionActive() {
    localStorage.setItem(this.sessionKey, 'true')
    localStorage.setItem('session_start', Date.now().toString())
    console.log('[SessionPersistence] Sesión marcada como activa')
  }

  markSessionInactive() {
    localStorage.setItem(this.sessionKey, 'false')
    this.stopHeartbeat()
    console.log('[SessionPersistence] Sesión marcada como inactiva')
  }

  isSessionActive() {
    return localStorage.getItem(this.sessionKey) === 'true'
  }

  startHeartbeat() {
    if (this.heartbeatInterval) return

    console.log('[SessionPersistence] Iniciando heartbeat de sesión')

    // Actualizar heartbeat cada 30 segundos
    this.heartbeatInterval = setInterval(() => {
      if (this.isSessionActive()) {
        localStorage.setItem(this.heartbeatKey, Date.now().toString())
        console.log('[SessionPersistence] Heartbeat actualizado')
      }
    }, 30 * 1000)
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval)
      this.heartbeatInterval = null
      console.log('[SessionPersistence] Heartbeat detenido')
    }
  }

  setupSessionEvents() {
    // Detectar cambios en las cookies
    let lastCookieCheck = document.cookie

    setInterval(() => {
      const currentCookies = document.cookie
      if (currentCookies !== lastCookieCheck) {
        console.log('[SessionPersistence] Cambio en cookies detectado')
        lastCookieCheck = currentCookies
        this.detectActiveSession()

        if (this.isSessionActive()) {
          this.startHeartbeat()
        } else {
          this.stopHeartbeat()
        }
      }
    }, 5000) // Verificar cada 5 segundos

    // Detectar cierre de página
    window.addEventListener('beforeunload', () => {
      console.log('[SessionPersistence] Usuario cerrando página')
      // No limpiar sesión aquí, permitimos que persista
    })

    // Detectar logout
    document.addEventListener('click', (e) => {
      const target = e.target.closest('a[href*="logout"], button[onclick*="logout"], form[action*="logout"]')
      if (target) {
        console.log('[SessionPersistence] Logout detectado')
        this.markSessionInactive()
      }
    })
  }

  // Método para verificar si la sesión está realmente activa
  async validateSession() {
    try {
      const response = await fetch('/api/usuario/verify-token', {
        credentials: 'include'
      })

      if (response.ok) {
        const data = await response.json()
        if (data.valid) {
          if (!this.isSessionActive()) {
            this.markSessionActive()
          }
          return true
        }
      }

      // Si no es válida, marcar como inactiva
      this.markSessionInactive()
      return false
    } catch (error) {
      console.error('[SessionPersistence] Error validando sesión:', error)
      return false
    }
  }

  // Obtener tiempo de actividad de la sesión
  getSessionUptime() {
    const sessionStart = localStorage.getItem('session_start')
    if (!sessionStart) return 0

    return Date.now() - parseInt(sessionStart)
  }

  // Obtener último heartbeat
  getLastHeartbeat() {
    const heartbeat = localStorage.getItem(this.heartbeatKey)
    return heartbeat ? parseInt(heartbeat) : 0
  }
}

// Inicializar automáticamente
if (typeof window !== 'undefined') {
  window.sessionPersistence = new SessionPersistence()
}
