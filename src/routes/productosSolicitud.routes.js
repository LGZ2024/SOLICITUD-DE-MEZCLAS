import { Router } from 'express'
import { ProductosSolicitudController } from '../controller/productosSolicitud.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import { agregarProductoSchema, actualizarEstadoProductosSchema } from '../validators/productosSolicitud.schema.js'

export const createProductosSolicitudRouter = ({ productossModel }) => {
  const router = Router()
  const productossController = new ProductosSolicitudController({ productossModel })

  /**
   * @openapi
   * /api/productos/solicitud/{idSolicitud}:
   *   get:
   *     tags: [Productos]
   *     summary: Obtener productos de una solicitud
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
   *         description: Productos de la solicitud obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/productos/solicitud/:idSolicitud', productossController.obtenerProductosSolicitud)
  /**
   * @openapi
   * /api/productos/{id}:
   *   get:
   *     tags: [Productos]
   *     summary: Obtener un producto por ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del producto
   *     responses:
   *       200:
   *         description: Producto obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Producto no encontrado
   */
  router.get('/productos/:id', productossController.obtenerTablaMezclasId)
  /**
   * @openapi
   * /api/productos/agregar:
   *   post:
   *     tags: [Productos]
   *     summary: Agregar producto a una solicitud
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               id_solicitud:
   *                 type: integer
   *               id_producto:
   *                 type: integer
   *               unidad_medida:
   *                 type: string
   *               cantidad:
   *                 type: number
   *     responses:
   *       201:
   *         description: Producto agregado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/productos/agregar', validate(agregarProductoSchema), productossController.create)
  /**
   * @openapi
   * /api/productos/actualizar/estado/{id}:
   *   patch:
   *     tags: [Productos]
   *     summary: Actualizar estado de un producto en solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del producto en solicitud
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               estado:
   *                 type: string
   *     responses:
   *       200:
   *         description: Estado actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.patch('/productos/actualizar/estado/:id', validate(idParamSchema, 'params'), validate(actualizarEstadoProductosSchema), productossController.actulizarEstado)
  /**
   * @openapi
   * /api/productos/eliminar/{id}:
   *   delete:
   *     tags: [Productos]
   *     summary: Eliminar un producto de una solicitud
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del producto en solicitud
   *     responses:
   *       200:
   *         description: Producto eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Producto no encontrado
   */
  router.delete('/productos/eliminar/:id', validate(idParamSchema, 'params'), productossController.EliminarPorducto)

  return router
}
