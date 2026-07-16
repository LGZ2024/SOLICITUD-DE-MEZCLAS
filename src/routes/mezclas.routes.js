import { Router } from 'express'
import { MezclasController } from '../controller/mezclas.controller.js'
import { AlmacenController } from '../controller/almacen.controller.js'
import { uploadFotoMezclas } from '../middlewares/upload.js'
import { validateUpload } from '../middlewares/fileValidation.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import { idSolicitudParamSchema, statusParamSchema } from '../validators/mezclas.params.schema.js'
import {
  createMezclaSchema,
  registrarMezclaSchema,
  estadoProcesoSchema,
  validarSolicitudSchema,
  cancelarSolicitudSchema,
  confirmarMezclaSchema,
  programarMezclaSchema,
  actualizarSolicitudSchema,
  batchValidacionSchema
} from '../validators/mezclas.schema.js'

export const createMezclasRouter = ({ mezclaModel, almacenModel, usuarioModel }) => {
  const router = Router()
  const mezclasController = new MezclasController({ mezclaModel, usuarioModel, almacenModel })
  const almacenController = new AlmacenController({ almacenModel })

  /**
   * @openapi
   * /api/mezclas/almacenes:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener almacenes asignados al usuario solicitante
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de almacenes obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezclas/almacenes', almacenController.getAlmacenesByUsuario)
  /**
   * @openapi
   * /api/mezclas/registro:
   *   post:
   *     tags: [Mezclas]
   *     summary: Crear una nueva solicitud de mezcla
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - empresaPertece
   *               - rancho
   *               - centroCoste
   *               - productos
   *             properties:
   *               empresaPertece:
   *                 type: string
   *               rancho:
   *                 type: string
   *               centroCoste:
   *                 type: integer
   *               productos:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     id_producto:
   *                       type: integer
   *                     unidad_medida:
   *                       type: string
   *                     cantidad:
   *                       type: number
   *               cantidad:
   *                 type: number
   *               metodoAplicacion:
   *                 type: string
   *               presentacion:
   *                 type: string
   *               temporada:
   *                 type: string
   *               variedad:
   *                 type: string
   *               descripcion:
   *                 type: string
   *     responses:
   *       201:
   *         description: Solicitud creada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/mezclas/registro', validate(createMezclaSchema), mezclasController.create)
  /**
   * @openapi
   * /api/mezclas/registrar:
   *   post:
   *     tags: [Mezclas]
   *     summary: Registrar solicitud de mezcla con imagen (solo master)
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               imagen:
   *                 type: string
   *                 format: binary
   *               empresaPertece:
   *                 type: string
   *               rancho:
   *                 type: string
   *               centroCoste:
   *                 type: integer
   *               productos:
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     id_producto:
   *                       type: integer
   *                     unidad_medida:
   *                       type: string
   *                     cantidad:
   *                       type: number
   *     responses:
   *       201:
   *         description: Solicitud registrada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/mezclas/registrar',
    uploadFotoMezclas.single('imagen'),
    validateUpload('imagen'),
    validate(registrarMezclaSchema),
    mezclasController.registrarSolicitud)
  /**
   * @openapi
   * /api/mezclas/validacion:
   *   post:
   *     tags: [Mezclas]
   *     summary: Validar múltiples solicitudes en lote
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
   *                 type: array
   *                 items:
   *                   type: object
   *                   properties:
   *                     id_solicitud:
   *                       type: integer
   *                     idAlmacen:
   *                       type: integer
   *     responses:
   *       200:
   *         description: Solicitudes validadas exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/mezclas/validacion', validate(batchValidacionSchema), mezclasController.validacion)
  /**
   * @openapi
   * /api/mezclas/solicitadas/{status}:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener solicitudes por estatus
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: status
   *         required: true
   *         schema:
   *           type: string
   *         description: Estatus de las solicitudes
   *     responses:
   *       200:
   *         description: Lista de solicitudes obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezclas/solicitadas/:status', validate(statusParamSchema, 'params'), mezclasController.obtenerStatusId)
  /**
   * @openapi
   * /api/mezclas/canceladas:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener solicitudes canceladas
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de solicitudes canceladas obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezclas/canceladas', mezclasController.obtenerTablasCancelada)
  /**
   * @openapi
   * /api/mezclas/confirmar:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener solicitudes pendientes de confirmación
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de solicitudes a confirmar obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezclas/confirmar', mezclasController.obtenerTablasConfirmar)
  /**
   * @openapi
   * /api/mezclas/catalogo:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener catálogo de solicitudes (usuarios, empresas, ranchos, centros de coste, temporadas)
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Catálogo obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezclas/catalogo', mezclasController.catalogoSolicitudes)
  /**
   * @openapi
   * /api/mezclas/{id}:
   *   get:
   *     tags: [Mezclas]
   *     summary: Obtener una solicitud de mezcla por ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     responses:
   *       200:
   *         description: Solicitud obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.get('/mezclas/:id', mezclasController.obtenerTablaMezclasId)
  /**
   * @openapi
   * /api/mezclas/cerrar/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Cerrar una solicitud con imagen de entrega
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               imagen:
   *                 type: string
   *                 format: binary
   *     responses:
   *       200:
   *         description: Solicitud cerrada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch(
    '/mezclas/cerrar/:idSolicitud',
    uploadFotoMezclas.single('imagen'),
    validateUpload('imagen'),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.cerrarSolicitid)
  /**
   * @openapi
   * /api/mezclas/solicitudProceso/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Actualizar estado de proceso de una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               notaMezcla:
   *                 type: string
   *               status:
   *                 type: string
   *     responses:
   *       200:
   *         description: Estado actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/solicitudProceso/:idSolicitud',
    validate(estadoProcesoSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.estadoProceso)
  /**
   * @openapi
   * /api/mezclas/validacion/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Validar una solicitud individual
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               fechaAplicacion:
   *                 type: string
   *                 format: date
   *               ranchoDestino:
   *                 type: string
   *               convencional:
   *                 type: boolean
   *               intervalo:
   *                 type: integer
   *               idAlmacen:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Solicitud validada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/validacion/:idSolicitud',
    validate(validarSolicitudSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.validaciones)
  /**
   * @openapi
   * /api/mezclas/cancelar/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Cancelar una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               motivo:
   *                 type: string
   *     responses:
   *       200:
   *         description: Solicitud cancelada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/cancelar/:idSolicitud',
    validate(cancelarSolicitudSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.cancelar)
  /**
   * @openapi
   * /api/mezclas/confirmar/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Confirmar una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               comentarios:
   *                 type: string
   *               folio:
   *                 type: string
   *               cantidad:
   *                 type: number
   *     responses:
   *       200:
   *         description: Solicitud confirmada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/confirmar/:idSolicitud',
    validate(confirmarMezclaSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.mezclaConfirmar)
  /**
   * @openapi
   * /api/mezclas/programacion/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Programar fecha de aplicación de una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               fechaProgramacion:
   *                 type: string
   *                 format: date
   *               fechaAplicacion:
   *                 type: string
   *                 format: date
   *               convencional:
   *                 type: boolean
   *               intervalo:
   *                 type: integer
   *               idAlmacen:
   *                 type: integer
   *     responses:
   *       200:
   *         description: Solicitud programada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/programacion/:idSolicitud',
    validate(programarMezclaSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.programacion)
  /**
   * @openapi
   * /api/mezclas/revalidacion/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Revalidar una solicitud (regresar a estado Validacion)
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     responses:
   *       200:
   *         description: Solicitud revalidada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/revalidacion/:idSolicitud',
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.revalidacion)
  /**
   * @openapi
   * /api/mezclas/actualizar/{idSolicitud}:
   *   patch:
   *     tags: [Mezclas]
   *     summary: Actualizar datos de una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               descripcion:
   *                 type: string
   *               cantidad:
   *                 type: number
   *               presentacion:
   *                 type: string
   *               metodoAplicacion:
   *                 type: string
   *               folio:
   *                 type: string
   *               temporada:
   *                 type: string
   *     responses:
   *       200:
   *         description: Solicitud actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.patch('/mezclas/actualizar/:idSolicitud',
    validate(actualizarSolicitudSchema),
    validate(idSolicitudParamSchema, 'params'),
    mezclasController.update)
  /**
   * @openapi
   * /api/mezclas/registro/{id}:
   *   delete:
   *     tags: [Mezclas]
   *     summary: Eliminar una solicitud de mezcla
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud
   *     responses:
   *       200:
   *         description: Solicitud eliminada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.delete('/mezclas/registro/:id', validate(idParamSchema, 'params'), mezclasController.delete)
  /**
   * @openapi
   * /api/mezclas/duplicar/{idSolicitud}:
   *   post:
   *     tags: [Mezclas]
   *     summary: Duplicar una solicitud existente
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idSolicitud
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la solicitud a duplicar
   *     responses:
   *       201:
   *         description: Solicitud duplicada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Solicitud no encontrada
   */
  router.post('/mezclas/duplicar/:idSolicitud', validate(idSolicitudParamSchema, 'params'), mezclasController.duplicar)

  return router
}
