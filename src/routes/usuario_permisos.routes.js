import { Router } from 'express'
import { UsuarioPermisoController } from '../controller/usuario_permiso.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { asignarPermisoSchema } from '../validators/asignacion.schema.js'
import { usuarioRanchoCultivoParamsSchema } from '../validators/common.schema.js'

export const createUsuarioPermisosRouter = ({ usuarioPermisoModel }) => {
  const router = Router()
  const controller = new UsuarioPermisoController({ usuarioPermisoModel })

  /**
   * @openapi
   * /api/usuarios-permisos/:
   *   get:
   *     tags: [Usuario-Permisos]
   *     summary: Obtener todos los permisos de cultivo asignados
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Permisos obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/', controller.getAll)
  /**
   * @openapi
   * /api/usuarios-permisos/asignar:
   *   post:
   *     tags: [Usuario-Permisos]
   *     summary: Asignar permiso de cultivo a un usuario en un rancho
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
   *               cultivo:
   *                 type: string
   *     responses:
   *       201:
   *         description: Permiso asignado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/asignar', validate(asignarPermisoSchema), controller.asignar)
  /**
   * @openapi
   * /api/usuarios-permisos/{idUsuario}/{idRancho}/{cultivo}:
   *   delete:
   *     tags: [Usuario-Permisos]
   *     summary: Quitar permiso de cultivo a un usuario en un rancho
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
   *       - in: path
   *         name: cultivo
   *         required: true
   *         schema:
   *           type: string
   *         description: Nombre del cultivo
   *     responses:
   *       200:
   *         description: Permiso eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Permiso no encontrado
   */
  router.delete('/:idUsuario/:idRancho/:cultivo', validate(usuarioRanchoCultivoParamsSchema, 'params'), controller.quitar)

  return router
}
