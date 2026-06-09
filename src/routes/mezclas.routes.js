import { Router } from 'express'
import { MezclasController } from '../controller/mezclas.controller.js'
import { AlmacenController } from '../controller/almacen.controller.js'
import { uploadFotoMezclas } from '../middlewares/upload.js'
import { validateUpload } from '../middlewares/fileValidation.js'

export const createMezclasRouter = ({ mezclaModel }) => {
  const router = Router()
  const mezclasController = new MezclasController({ mezclaModel })
  const almacenController = new AlmacenController()

  // Almacenes - obtener almacenes asignados a un usuario solicitante
  router.get('/mezclas/almacenes', almacenController.getAlmacenesByUsuario)
  // Crear solicitud
  router.post('/mezclas/registro', mezclasController.create) // crear solicitud
  // registar solicitud master
  router.post('/mezclas/registrar',
    uploadFotoMezclas.single('imagen'),
    validateUpload('imagen'),
    mezclasController.registrarSolicitud) // registrar mezcla por administrador
  router.post('/mezclas/validacion', mezclasController.validacion) // confirmacion de solicitudes para mandar a almacen
  // obtener solicitud
  // router.get('/mezclas/solicitadas/:status', mezclasController.obtenerTablaMezclasEmpresa) // obtener mezclas por estatus
  router.get('/mezclas/solicitadas/:status', mezclasController.obtenerStatusId) // obtener mezclas por estatus
  router.get('/mezclas/canceladas', mezclasController.obtenerTablasCancelada)
  router.get('/mezclas/confirmar', mezclasController.obtenerTablasConfirmar)
  router.get('/mezclas/catalogo', mezclasController.catalogoSolicitudes)
  router.get('/mezclas/:id', mezclasController.obtenerTablaMezclasId) // obtener mezclas con id
  // actualizar
  router.put(
    '/mezclas/cerrar/:idSolicitud',
    uploadFotoMezclas.single('imagen'),
    validateUpload('imagen'),
    mezclasController.cerrarSolicitid) // cerrar mezcla
  router.patch('/mezclas/solicitudProceso/:idSolicitud', mezclasController.estadoProceso) // actualizar estado proceso
  router.patch('/mezclas/validacion/:idSolicitud', mezclasController.validaciones) // ✔
  router.patch('/mezclas/cancelar/:idSolicitud', mezclasController.cancelar) // actualizar mensaje de notificacion
  router.patch('/mezclas/confirmar/:idSolicitud', mezclasController.mezclaConfirmar) // confirmacion de solicitud por parte de produccion
  router.patch('/mezclas/programacion/:idSolicitud', mezclasController.programacion) // programacion de solicitud por parte de produccion
  router.patch('/mezclas/revalidacion/:idSolicitud', mezclasController.revalidacion) // programacion de solicitud por parte de produccion
  router.patch('/mezclas/actualizar/:idSolicitud', mezclasController.update) // programacion de solicitud por parte de produccion
  // eliminar
  router.delete('/mezclas/registro/:id', mezclasController.delete)

  // duplicar
  router.post('/mezclas/duplicar/:idSolicitud', mezclasController.duplicar)

  return router
}
