import { Router } from 'express'
import { UsuarioRanchoController } from '../controller/usuario_rancho.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { asignarRanchoSchema } from '../validators/asignacion.schema.js'
import { usuarioRanchoParamsSchema } from '../validators/common.schema.js'

export const createUsuarioRanchosRouter = ({ usuarioRanchoModel }) => {
  const router = Router()
  const controller = new UsuarioRanchoController({ usuarioRanchoModel })

  /**
   * @openapi
   * /api/usuarios-ranchos/:
   *   get:
   *     tags: [Usuario-Ranchos]
   *     summary: Obtener todas las asignaciones de ranchos a usuarios
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Asignaciones obtenidas exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/', controller.getAllAsignaciones)
  /**
   * @openapi
   * /api/usuarios-ranchos/asignar:
   *   post:
   *     tags: [Usuario-Ranchos]
   *     summary: Asignar un rancho a un usuario
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               idUsuario:
   *                 type: integer
   *               idRancho:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Rancho asignado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/asignar', validate(asignarRanchoSchema), controller.asignar)
  /**
   * @openapi
   * /api/usuarios-ranchos/{idUsuario}/{idRancho}:
   *   delete:
   *     tags: [Usuario-Ranchos]
   *     summary: Quitar asignación de rancho a un usuario
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: idUsuario
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *       - in: path
   *         name: idRancho
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del rancho
   *     responses:
   *       200:
   *         description: Asignación eliminada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Asignación no encontrada
   */
  router.delete('/:idUsuario/:idRancho', validate(usuarioRanchoParamsSchema, 'params'), controller.quitar)

  return router
}
