import { Router } from 'express'
import { ProduccionController } from '../controller/produccion.controller.js'

export const createProduccionRouter = ({ produccionModel }) => {
  const router = Router()
  const produccionController = new ProduccionController({ produccionModel })

  router.get('/solicitudReporte', produccionController.solicitudReporte)
  router.get('/asignacionesActivos', produccionController.solicitudReporte)
  router.post('/descargar-excel', produccionController.descargarEcxel)
  router.post('/descargar-solicitud', produccionController.descargarSolicitud)
  router.get('/obetenerReceta', produccionController.ObtenerReceta)
  router.post('/descargarReporte', produccionController.descargarReporte)
  router.post('/descargarReporte-v2', produccionController.descargarReporteV2)
  router.get('/reporte-pendientes', produccionController.descargarReportePendientes)
  router.get('/reporte-pendientes/:empresa', produccionController.descargarReportePendientes)
  router.get('/activos_fijos', produccionController.ObtenerActivosFijos)
  router.get('/asignacion_activos', produccionController.ObtenerAsignacionActivos)
  router.get('/activos_baja', produccionController.ObtenerActivosBaja)
  router.get('/asignacion_historial', produccionController.ObtenerAsignacionHistorial)
  router.get('/equipo_historial', produccionController.ObtenerEquipoHistorial)

  // rutas sin autenticacion obtencuion de datos
  router.get('/produccionReporte', produccionController.produccionReporte)
  return router
}
