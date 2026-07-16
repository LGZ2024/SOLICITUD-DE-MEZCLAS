import jwt from 'jsonwebtoken'
import { createHash } from 'crypto'
import { envs } from '../../config/env.mjs'
import { TokenBlacklist } from '../../schema/token_blacklist.js'
import logger from '../../utils/logger.js'

export class CommonPageController {
  // Página principal - verifica si ya hay sesión activa
  index = async (req, res) => {
    try {
      logger.debug('[CommonPageController] Iniciando verificación de sesión')
      const token = req.cookies.access_token

      // Si hay token, verificarlo y redirigir al inicio
      if (token) {
        try {
          const decoded = jwt.verify(token, envs.SECRET_JWT_KEY)

          if (decoded && decoded.id) {
            logger.debug('[CommonPageController] Usuario válido, redirigiendo al inicio')
            return res.redirect('/protected/admin')
          } else {
            logger.debug('[CommonPageController] Token sin ID válido')
          }
        } catch (jwtError) {
          logger.debug('[CommonPageController] Error JWT:', jwtError.message)
          // Token inválido, limpiar cookie y mostrar login
          res.clearCookie('access_token', {
            httpOnly: true,
            secure: envs.MODE !== 'development',
            sameSite: envs.MODE !== 'development' ? 'strict' : 'lax',
            path: '/'
          })
        }
      } else {
        logger.debug('[CommonPageController] No hay token, mostrando login')
      }

      // No hay token válido, mostrar página de login
      res.render('main', {
        title: 'Iniciar Sesión - Solicitudes Almacen',
        error: null
      })
    } catch (error) {
      logger.error('[CommonPageController] Error en index:', error)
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
      const token = req.cookies.access_token
      if (token) {
        try {
          const decoded = jwt.verify(token, envs.SECRET_JWT_KEY)
          const tokenHash = createHash('sha256').update(token).digest('hex')
          await TokenBlacklist.create({
            token_hash: tokenHash,
            expires_at: new Date(decoded.exp * 1000)
          })
        } catch (e) {
          // Token ya inválido, no es necesario blacklistear
        }
      }
      res.clearCookie('access_token', {
        httpOnly: true,
        secure: envs.MODE !== 'development',
        sameSite: envs.MODE !== 'development' ? 'strict' : 'lax',
        path: '/'
      })
      return res.redirect('/')
    } catch (error) {
      logger.error('Logout error:', error)
      return res.status(500).json({ error: 'Internal Server Error' })
    }
  }
}
