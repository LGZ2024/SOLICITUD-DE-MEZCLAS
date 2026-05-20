/**
 * Verificación de autenticación al cargar la página
 * Redirige automáticamente si hay una sesión activa
 */
(async function checkAuthOnLoad() {
  try {
    console.log('[AuthCheck] Iniciando verificación en cliente')
    console.log('[AuthCheck] Pathname actual:', window.location.pathname)

    // Verificar si hay cookie de sesión
    const cookies = document.cookie.split(';').reduce((acc, cookie) => {
      const [key, value] = cookie.trim().split('=')
      acc[key] = value
      return acc
    }, {})

    console.log('[AuthCheck] Cookies encontradas:', Object.keys(cookies))
    console.log('[AuthCheck] Token access_token:', !!cookies.access_token)

    // Si estamos en la página de login y hay token, verificarlo
    if (window.location.pathname === '/' && cookies.access_token) {
      console.log('[AuthCheck] Verificando sesión existente...')

      try {
        const response = await fetch('/api/usuario/verify-token', {
          method: 'GET',
          credentials: 'include'
        })

        console.log('[AuthCheck] Response status:', response.status)

        if (response.ok) {
          const data = await response.json()
          console.log('[AuthCheck] Response data:', data)

          if (data.valid && data.user) {
            console.log('[AuthCheck] Sesión válida, redirigiendo al inicio')
            window.location.replace('/protected/admin')
            return
          } else {
            console.log('[AuthCheck] Token inválido según servidor')
          }
        } else {
          console.log('[AuthCheck] Error en respuesta del servidor')
        }
      } catch (error) {
        console.log('[AuthCheck] Error verificando token:', error)
      }
    } else {
      console.log('[AuthCheck] No estamos en login o no hay token')
    }

    console.log('[AuthCheck] No hay sesión activa, mostrando login')
  } catch (error) {
    console.error('[AuthCheck] Error:', error)
  }
})()
