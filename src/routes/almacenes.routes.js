import { Router } from 'express'
import { AlmacenController } from '../controller/almacen.controller.js'

export const createAlmacenesRouter = () => {
  const router = Router()
  const almacenController = new AlmacenController()

  // CRUD Almacenes
  router.get('/', almacenController.getAllAlmacenes)
  router.get('/con-usuarios', almacenController.getAlmacenesConUsuarios)
  router.post('/', almacenController.createAlmacen)
  router.put('/:id', almacenController.updateAlmacen)
  router.delete('/:id', almacenController.deleteAlmacen)

  // Asignacion de almacenes a solicitantes
  router.post('/asignar', almacenController.asignarAlmacen)
  router.post('/quitar', almacenController.quitarAlmacen)

  // Asignacion de usuarios a almacenes (trabajadores)
  router.post('/usuario/asignar', almacenController.asignarUsuarioAlmacen)
  router.post('/usuario/quitar', almacenController.quitarUsuarioAlmacen)

  // Obtener asignaciones
  router.get('/solicitantes', almacenController.getSolicitantesConAlmacenes)
  router.get('/trabajadores', almacenController.getTrabajadoresConAlmacenes)

  return router
}
