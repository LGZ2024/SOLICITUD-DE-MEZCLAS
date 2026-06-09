import { Router } from 'express'
import { UsuarioController } from '../controller/usuario.controller.js'
import { authenticate } from '../middlewares/authMiddleware.js'
import { loginLimiter, passwordChangeLimiter } from '../middlewares/rateLimit.js'

export const createUsuarioRouter = ({ usuarioModel }) => {
  const router = Router()

  const usuarioController = new UsuarioController({ usuarioModel })

  // Crear un usuario
  router.post('/', authenticate, usuarioController.create)
  router.get('/usuarios', authenticate, usuarioController.getUsuarios)
  router.get('/solicitantes', authenticate, usuarioController.getSolicitantes)
  router.get('/mezcladores', authenticate, usuarioController.getMezcladores)
  router.get('/', authenticate, usuarioController.getAll)
  router.get('/:id', authenticate, usuarioController.getOne)
  router.patch('/:id', authenticate, usuarioController.update)
  router.delete('/:id', authenticate, usuarioController.delete)
  router.put('/:id', authenticate, passwordChangeLimiter, usuarioController.changePassword)
  // rutas de inicio de sesion
  router.post('/login', loginLimiter, usuarioController.login)
  router.get('/verify-token', usuarioController.verifyToken)

  return router
}
