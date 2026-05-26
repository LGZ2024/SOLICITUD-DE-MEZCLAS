import { Router } from 'express'
import { UsuarioPermisoController } from '../controller/usuario_permiso.controller.js'

export const createUsuarioPermisosRouter = () => {
  const router = Router()
  const controller = new UsuarioPermisoController()

  router.get('/', controller.getAll)
  router.post('/asignar', controller.asignar)
  router.post('/quitar', controller.quitar)

  return router
}
