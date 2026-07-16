import { Router } from 'express'
import { EquiposController } from '../controller/equipos.controller.js'
import { uploadArchivosActivos } from '../middlewares/upload.js'
import { validateUpload } from '../middlewares/fileValidation.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import { createEquipoSchema, editarEquipoSchema, cambiarEstadoEquipoSchema, eliminarEquipoSchema } from '../validators/equipo.schema.js'

export const createEquiposRouter = ({ equiposModel }) => {
  const router = Router()

  const equiposController = new EquiposController({ equiposModel })

  /**
   * @openapi
   * /api/equipos:
   *   get:
   *     tags: [Equipos]
   *     summary: Obtener listado de equipos disponibles
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de equipos obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/equipos', equiposController.getAllDisponible)
  /**
   * @openapi
   * /api/equipos:
   *   post:
   *     tags: [Equipos]
   *     summary: Agregar un nuevo equipo/activo
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               equipo:
   *                 type: string
   *               marca:
   *                 type: string
   *               modelo:
   *                 type: string
   *               noSerie:
   *                 type: string
   *               tag:
   *                 type: string
   *     responses:
   *       201:
   *         description: Equipo agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/equipos', validate(createEquipoSchema), equiposController.agregarActivo)
  /**
   * @openapi
   * /api/equipos/editar/{id}:
   *   patch:
   *     tags: [Equipos]
   *     summary: Editar datos de un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               equipo:
   *                 type: string
   *               marca:
   *                 type: string
   *               modelo:
   *                 type: string
   *     responses:
   *       200:
   *         description: Equipo actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Equipo no encontrado
   */
  router.patch('/equipos/editar/:id', validate(idParamSchema, 'params'), validate(editarEquipoSchema), equiposController.editarActivo)
  /**
   * @openapi
   * /api/equipo/estado/{id}:
   *   patch:
   *     tags: [Equipos]
   *     summary: Cambiar estado de un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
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
   *         description: Equipo no encontrado
   */
  router.patch('/equipo/estado/:id', validate(idParamSchema, 'params'), validate(cambiarEstadoEquipoSchema), equiposController.cambiarEstado)
  /**
   * @openapi
   * /api/equipo/{id}:
   *   patch:
   *     tags: [Equipos]
   *     summary: Agregar foto a un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               foto:
   *                 type: string
   *                 format: binary
   *     responses:
   *       200:
   *         description: Foto agregada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Equipo no encontrado
   */
  router.patch(
    '/equipo/:id',
    validate(idParamSchema, 'params'),
    uploadArchivosActivos.single('foto'),
    validateUpload('foto'),
    equiposController.agregarFoto)
  /**
   * @openapi
   * /api/equipo/factura/{id}:
   *   patch:
   *     tags: [Equipos]
   *     summary: Agregar factura a un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               factura:
   *                 type: string
   *                 format: binary
   *     responses:
   *       200:
   *         description: Factura agregada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Equipo no encontrado
   */
  router.patch(
    '/equipo/factura/:id',
    validate(idParamSchema, 'params'),
    uploadArchivosActivos.single('factura'),
    validateUpload('factura'),
    equiposController.agregarFactura)
  /**
   * @openapi
   * /api/equipo/baja/{id}:
   *   patch:
   *     tags: [Equipos]
   *     summary: Agregar documento de baja a un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               baja:
   *                 type: string
   *                 format: binary
   *     responses:
   *       200:
   *         description: Documento de baja agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Equipo no encontrado
   */
  router.patch(
    '/equipo/baja/:id',
    validate(idParamSchema, 'params'),
    uploadArchivosActivos.single('baja'),
    validateUpload('baja'),
    equiposController.agregarBaja
  )
  /**
   * @openapi
   * /api/equipos/{id}:
   *   delete:
   *     tags: [Equipos]
   *     summary: Eliminar un equipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del equipo
   *     responses:
   *       200:
   *         description: Equipo eliminado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Equipo no encontrado
   */
  router.delete('/equipos/:id', validate(idParamSchema, 'params'), validate(eliminarEquipoSchema), equiposController.eliminarActivo)

  return router
}
