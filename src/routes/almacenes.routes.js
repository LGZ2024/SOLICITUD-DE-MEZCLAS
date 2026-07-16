import { Router } from 'express'
import { AlmacenController } from '../controller/almacen.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema, usuarioAlmacenParamsSchema } from '../validators/common.schema.js'
import { createAlmacenSchema, updateAlmacenSchema, asignarAlmacenSchema } from '../validators/almacen.schema.js'

export const createAlmacenesRouter = ({ almacenModel }) => {
  const router = Router()
  const almacenController = new AlmacenController({ almacenModel })

  /**
   * @openapi
   * /api/almacenes/:
   *   get:
   *     tags: [Almacenes]
   *     summary: Obtener todos los almacenes
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de almacenes obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/', almacenController.getAllAlmacenes)
  /**
   * @openapi
   * /api/almacenes/con-usuarios:
   *   get:
   *     tags: [Almacenes]
   *     summary: Obtener almacenes con usuarios asignados
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Almacenes con usuarios obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/con-usuarios', almacenController.getAlmacenesConUsuarios)
  /**
   * @openapi
   * /api/almacenes/:
   *   post:
   *     tags: [Almacenes]
   *     summary: Crear un nuevo almacén
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               id_empresa:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Almacén creado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/', validate(createAlmacenSchema), almacenController.createAlmacen)
  /**
   * @openapi
   * /api/almacenes/{id}:
   *   put:
   *     tags: [Almacenes]
   *     summary: Actualizar un almacén
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del almacén
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *     responses:
   *       200:
   *         description: Almacén actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Almacén no encontrado
   */
  router.put('/:id', validate(idParamSchema, 'params'), validate(updateAlmacenSchema), almacenController.updateAlmacen)
  /**
   * @openapi
   * /api/almacenes/{id}:
   *   delete:
   *     tags: [Almacenes]
   *     summary: Eliminar un almacén
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del almacén
   *     responses:
   *       200:
   *         description: Almacén eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Almacén no encontrado
   */
  router.delete('/:id', validate(idParamSchema, 'params'), almacenController.deleteAlmacen)
  /**
   * @openapi
   * /api/almacenes/asignar:
   *   post:
   *     tags: [Almacenes]
   *     summary: Asignar un almacén a un solicitante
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
   *               idAlmacen:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Almacén asignado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/asignar', validate(asignarAlmacenSchema), almacenController.asignarAlmacen)
  /**
   * @openapi
   * /api/almacenes/asignacion/{idUsuario}/{idAlmacen}:
   *   delete:
   *     tags: [Almacenes]
   *     summary: Quitar asignación de almacén a un solicitante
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
   *         name: idAlmacen
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del almacén
   *     responses:
   *       200:
   *         description: Asignación eliminada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Asignación no encontrada
   */
  router.delete('/asignacion/:idUsuario/:idAlmacen', validate(usuarioAlmacenParamsSchema, 'params'), almacenController.quitarAlmacen)
  /**
   * @openapi
   * /api/almacenes/usuario/asignar:
   *   post:
   *     tags: [Almacenes]
   *     summary: Asignar un usuario trabajador a un almacén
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
   *               idAlmacen:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Usuario asignado al almacén exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/usuario/asignar', validate(asignarAlmacenSchema), almacenController.asignarUsuarioAlmacen)
  /**
   * @openapi
   * /api/almacenes/usuario/{idUsuario}/{idAlmacen}:
   *   delete:
   *     tags: [Almacenes]
   *     summary: Quitar usuario trabajador de un almacén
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
   *         name: idAlmacen
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del almacén
   *     responses:
   *       200:
   *         description: Usuario eliminado del almacén exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Asignación no encontrada
   */
  router.delete('/usuario/:idUsuario/:idAlmacen', validate(usuarioAlmacenParamsSchema, 'params'), almacenController.quitarUsuarioAlmacen)
  /**
   * @openapi
   * /api/almacenes/solicitantes:
   *   get:
   *     tags: [Almacenes]
   *     summary: Obtener solicitantes con almacenes asignados
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Solicitantes obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/solicitantes', almacenController.getSolicitantesConAlmacenes)
  /**
   * @openapi
   * /api/almacenes/trabajadores:
   *   get:
   *     tags: [Almacenes]
   *     summary: Obtener trabajadores con almacenes asignados
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Trabajadores obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/trabajadores', almacenController.getTrabajadoresConAlmacenes)

  return router
}
