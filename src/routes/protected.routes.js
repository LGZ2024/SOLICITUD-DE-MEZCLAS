import { Router } from 'express'
import { ActivosPageController } from '../controller/pages/activos.page.controller.js'
import { MezclasPageController } from '../controller/pages/mezclas.page.controller.js'
import { AdminPageController } from '../controller/pages/admin.page.controller.js'
import { CommonPageController } from '../controller/pages/common.page.controller.js'

export const createProtetedRouter = () => {
  const router = Router()

  const activosController = new ActivosPageController()
  const mezclasController = new MezclasPageController()
  const adminController = new AdminPageController()
  const commonController = new CommonPageController()

  // rutas protegidas
  // activos fijos
  router.get('/activo_fijos', activosController.activosFijos)
  router.get('/asignaciones', activosController.asignaciones)
  router.get('/activo_fijo/bajas', activosController.bajas)
  router.get('/asignacion/registro', activosController.historialA)
  router.get('/activo/historial', activosController.historialE)
  router.get('/empleados', activosController.empleados)

  // mezclas
  router.get('/solicitud/registrar', mezclasController.solicitud)
  router.get('/solicitud/pendientes', mezclasController.solicitudes)
  router.get('/solicitud/validacion', mezclasController.validacion)
  router.get('/solicitud/proceso', mezclasController.proceso)
  router.get('/solicitud/completadas', mezclasController.completadas)
  router.get('/solicitud/confirmacion', mezclasController.confirmacion)
  router.get('/solicitud/canceladas', mezclasController.canceladas)
  router.get('/registrar/solicitud', mezclasController.RegitrarSolicitud) // registrar solicitud fuera de tiempo
  // administrador
  router.get('/admin', adminController.protected)
  router.get('/solicitudes', adminController.tablaSolicitudes)
  router.get('/usuarios', adminController.usuarios)
  router.get('/productos', adminController.productos)
  router.get('/centro_coste', adminController.centroCoste)
  router.get('/empresas/', adminController.empresas)
  router.get('/departamentos/', adminController.departamentos)
  router.get('/ranchos/', adminController.ranchos)
  router.get('/almacenes', adminController.almacenes)
  router.get('/permisos', adminController.permisos)

  // graficas
  router.get('/grafica/:tipo', commonController.graficas)
  // cerrar sesion
  router.get('/cerrarSesion', commonController.logout) // logear usuario

  return router
}
