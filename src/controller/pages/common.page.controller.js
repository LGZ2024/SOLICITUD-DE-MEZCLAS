import jwt from 'jsonwebtoken'
import { envs } from '../../config/env.mjs'

export class CommonPageController {
  // Página principal - verifica si ya hay sesión activa
  index = async (req, res) => {
    try {
      console.log('[CommonPageController] Iniciando verificación de sesión')
      console.log('[CommonPageController] Cookies disponibles:', Object.keys(req.cookies || {}))
      const token = req.cookies.access_token
      console.log('[CommonPageController] Token encontrado:', !!token)

      // Si hay token, verificarlo y redirigir al inicio
      if (token) {
        console.log('[CommonPageController] Verificando token...')

        try {
          const decoded = jwt.verify(token, envs.SECRET_JWT_KEY)
          console.log('[CommonPageController] Token decodificado:', decoded)

          if (decoded && decoded.id) {
            console.log('[CommonPageController] Usuario válido, redirigiendo al inicio')
            return res.redirect('/protected/admin')
          } else {
            console.log('[CommonPageController] Token sin ID válido')
          }
        } catch (jwtError) {
          console.log('[CommonPageController] Error JWT:', jwtError.message)
          // Token inválido, limpiar cookie y mostrar login
          res.clearCookie('access_token')
        }
      } else {
        console.log('[CommonPageController] No hay token, mostrando login')
      }

      // No hay token válido, mostrar página de login
      console.log('[CommonPageController] Renderizando página de login')
      res.render('main', {
        title: 'Iniciar Sesión - Solicitudes Almacen',
        error: null
      })
    } catch (error) {
      console.error('[CommonPageController] Error en index:', error)
      res.render('main', {
        title: 'Iniciar Sesión - Solicitudes Almacen',
        error: 'Error al cargar la página'
      })
    }
  }

  graficas = async (req, res) => {
    const { user } = req.session
    const { tipo } = req.params

    // verificamos si existe un usuario
    if (!user) return res.status(403).render('errorPage', { codeError: '403', errorMsg: 'Acceso no utorizado' })

    res.render('pages/master/graficas', { user, rol: user.rol, titulo: 'Bienvenido', tipo })
  }

  // cerras sesion
  logout = async (req, res) => {
    try {
      res.clearCookie('access_token')
      return res.redirect('/') // Asegúrate de usar return aquí
    } catch (error) {
      console.error('Logout error:', error)
      return res.status(500).json({ error: 'Internal Server Error' }) // Asegúrate de usar return aquí
    }
  }
}
