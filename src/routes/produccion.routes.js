import { Router } from 'express'
import { ProduccionController } from '../controller/produccion.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { descargarExcelSchema, descargarSolicitudSchema, descargarReporteSchema, descargarReporteV2Schema } from '../validators/produccion.schema.js'

export const createProduccionRouter = ({ produccionModel }) => {
  const router = Router()
  const produccionController = new ProduccionController({ produccionModel })

  /**
   * @openapi
   * /api/solicitudReporte:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener reporte de solicitudes
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Reporte de solicitudes obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/solicitudReporte', produccionController.solicitudReporte)
  /**
   * @openapi
   * /api/asignacionesActivos:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener asignaciones de activos para reporte
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Asignaciones obtenidas exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/asignacionesActivos', produccionController.solicitudReporte)
  /**
   * @openapi
   * /api/descargar-excel:
   *   post:
   *     tags: [Producción]
   *     summary: Descargar reporte en Excel
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               data:
   *                 type: object
   *               tipo:
   *                 type: string
   *     responses:
   *       200:
   *         description: Archivo Excel generado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/descargar-excel', validate(descargarExcelSchema), produccionController.descargarEcxel)
  /**
   * @openapi
   * /api/descargar-solicitud:
   *   post:
   *     tags: [Producción]
   *     summary: Descargar PDF de una solicitud
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               idSolicitud:
   *                 type: integer
   *     responses:
   *       200:
   *         description: PDF generado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/descargar-solicitud', validate(descargarSolicitudSchema), produccionController.descargarSolicitud)
  /**
   * @openapi
   * /api/obetenerReceta:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener receta de productos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Receta obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/obetenerReceta', produccionController.ObtenerReceta)
  /**
   * @openapi
   * /api/descargarReporte:
   *   post:
   *     tags: [Producción]
   *     summary: Descargar reporte de producción
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               fechaInicio:
   *                 type: string
   *                 format: date
   *               fechaFin:
   *                 type: string
   *                 format: date
   *               empresa:
   *                 type: string
   *     responses:
   *       200:
   *         description: Reporte generado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/descargarReporte', validate(descargarReporteSchema), produccionController.descargarReporte)
  /**
   * @openapi
   * /api/descargarReporte-v2:
   *   post:
   *     tags: [Producción]
   *     summary: Descargar reporte de producción versión 2
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               fechaInicio:
   *                 type: string
   *                 format: date
   *               fechaFin:
   *                 type: string
   *                 format: date
   *               empresa:
   *                 type: string
   *     responses:
   *       200:
   *         description: Reporte generado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/descargarReporte-v2', validate(descargarReporteV2Schema), produccionController.descargarReporteV2)
  /**
   * @openapi
   * /api/reporte-pendientes:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener reporte de solicitudes pendientes
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Reporte de pendientes obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/reporte-pendientes', produccionController.descargarReportePendientes)
  /**
   * @openapi
   * /api/reporte-pendientes/{empresa}:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener reporte de solicitudes pendientes por empresa
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: empresa
   *         required: true
   *         schema:
   *           type: string
   *         description: Nombre de la empresa
   *     responses:
   *       200:
   *         description: Reporte de pendientes obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/reporte-pendientes/:empresa', produccionController.descargarReportePendientes)
  /**
   * @openapi
   * /api/activos_fijos:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener listado de activos fijos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de activos fijos obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/activos_fijos', produccionController.ObtenerActivosFijos)
  /**
   * @openapi
   * /api/asignacion_activos:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener listado de asignaciones de activos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de asignaciones obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/asignacion_activos', produccionController.ObtenerAsignacionActivos)
  /**
   * @openapi
   * /api/activos_baja:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener listado de activos dados de baja
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de activos de baja obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/activos_baja', produccionController.ObtenerActivosBaja)
  /**
   * @openapi
   * /api/asignacion_historial:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener historial de asignaciones
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Historial de asignaciones obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/asignacion_historial', produccionController.ObtenerAsignacionHistorial)
  /**
   * @openapi
   * /api/equipo_historial:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener historial de equipos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Historial de equipos obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/equipo_historial', produccionController.ObtenerEquipoHistorial)
  /**
   * @openapi
   * /api/produccionReporte:
   *   get:
   *     tags: [Producción]
   *     summary: Obtener reporte general de producción
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Reporte de producción obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/produccionReporte', produccionController.produccionReporte)
  return router
}
