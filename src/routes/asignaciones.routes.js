import { Router } from 'express'
import { AsignacionesController } from '../controller/asignaciones.controller.js'
import { uploadResponsiva } from '../middlewares/upload.js'
import { validateUpload } from '../middlewares/fileValidation.js'
import { validate } from '../validators/validate.middleware.js'
import { agregarAsignacionSchema, editarAsignacionSchema } from '../validators/asignacion.schema.js'

export const createAsignacionesRouter = ({ asignacionesModel }) => {
  const router = Router()

  const asignacionesController = new AsignacionesController({ asignacionesModel })

  /**
   * @openapi
   * /api/asignaciones:
   *   post:
   *     tags: [Asignaciones]
   *     summary: Crear una nueva asignación de activo a empleado
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               responsiva:
   *                 type: string
   *                 format: binary
   *               id_empleado:
   *                 type: integer
   *               id_equipo:
   *                 type: integer
   *               fecha_asignacion:
   *                 type: string
   *                 format: date
   *     responses:
   *       201:
   *         description: Asignación creada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post(
    '/asignaciones',
    uploadResponsiva.single('responsiva'),
    validateUpload('responsiva'),
    validate(agregarAsignacionSchema),
    asignacionesController.agregarAsignacion)
  /**
   * @openapi
   * /api/asignaciones/{id}:
   *   patch:
   *     tags: [Asignaciones]
   *     summary: Editar una asignación
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la asignación
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               fecha_asignacion:
   *                 type: string
   *                 format: date
   *               observaciones:
   *                 type: string
   *     responses:
   *       200:
   *         description: Asignación actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Asignación no encontrada
   */
  router.patch('/asignaciones/:id', validate(editarAsignacionSchema), asignacionesController.editarAsignacion)
  /**
   * @openapi
   * /api/asignaciones/responsiva/{id}:
   *   patch:
   *     tags: [Asignaciones]
   *     summary: Actualizar responsiva de una asignación
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID de la asignación
   *     requestBody:
   *       required: true
   *       content:
   *         multipart/form-data:
   *           schema:
   *             type: object
   *             properties:
   *               responsiva:
   *                 type: string
   *                 format: binary
   *     responses:
   *       200:
   *         description: Responsiva actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Asignación no encontrada
   */
  router.patch(
    '/asignaciones/responsiva/:id',
    uploadResponsiva.single('responsiva'),
    validateUpload('responsiva'),
    asignacionesController.editarResponsiva)

  return router
}
