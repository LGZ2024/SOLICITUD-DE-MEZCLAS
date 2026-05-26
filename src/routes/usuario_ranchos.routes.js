import { Router } from 'express'
import { UsuarioRanchoController } from '../controller/usuario_rancho.controller.js'

export const createUsuarioRanchosRouter = () => {
  const router = Router()
  const controller = new UsuarioRanchoController()

  router.get('/', controller.getAllAsignaciones)
  router.post('/asignar', controller.asignar)
  router.post('/quitar', controller.quitar)

  return router
}
