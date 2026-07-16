import { Router } from 'express'
import { ProductosController } from '../controller/productos.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import { createProductoSchema, updateProductoSchema } from '../validators/producto.schema.js'

export const createProductosRouter = ({ productosModel }) => {
  const router = Router()

  const productosController = new ProductosController({ productosModel })

  /**
   * @openapi
   * /api/productos:
   *   get:
   *     tags: [Productos]
   *     summary: Obtener listado de productos
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de productos obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/productos', productosController.getAll)
  /**
   * @openapi
   * /api/productos:
   *   post:
   *     tags: [Productos]
   *     summary: Crear un nuevo producto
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
   *               descripcion:
   *                 type: string
   *               precio:
   *                 type: number
   *     responses:
   *       201:
   *         description: Producto creado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/productos', validate(createProductoSchema), productosController.create)
  /**
   * @openapi
   * /api/productos/{id}:
   *   put:
   *     tags: [Productos]
   *     summary: Actualizar un producto
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del producto
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               descripcion:
   *                 type: string
   *               precio:
   *                 type: number
   *     responses:
   *       200:
   *         description: Producto actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Producto no encontrado
   */
  router.put('/productos/:id', validate(idParamSchema, 'params'), validate(updateProductoSchema), productosController.update)
  /**
   * @openapi
   * /api/productos/{id}:
   *   delete:
   *     tags: [Productos]
   *     summary: Eliminar un producto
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
   *         description: Producto eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Producto no encontrado
   */
  router.delete('/productos/:id', validate(idParamSchema, 'params'), productosController.delete)

  return router
}
