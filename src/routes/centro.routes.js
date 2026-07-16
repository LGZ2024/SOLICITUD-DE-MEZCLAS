import { Router } from 'express'
import { CentroController } from '../controller/centro.controller.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import { createCentroSchema, porcentajeVariedadSchema } from '../validators/centro.schema.js'

export const createCentroCosteRouter = ({ centroModel }) => {
  const router = Router()

  const centroController = new CentroController({ centroModel })

  /**
   * @openapi
   * /api/centros_coste/{rancho}/cc:
   *   get:
   *     tags: [Centros de Coste]
   *     summary: Obtener centros de coste por rancho
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: rancho
   *         required: true
   *         schema:
   *           type: string
   *         description: Nombre del rancho
   *     responses:
   *       200:
   *         description: Centros de coste obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/centros_coste/:rancho/cc', centroController.getCentrosPorRancho)
  /**
   * @openapi
   * /api/centros_coste/{id}/variedades:
   *   get:
   *     tags: [Centros de Coste]
   *     summary: Obtener variedades de un centro de coste
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del centro de coste
   *     responses:
   *       200:
   *         description: Variedades obtenidas exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/centros_coste/:id/variedades', centroController.getVariedadPorCentroCoste)
  /**
   * @openapi
   * /api/centros_coste/{rancho}/cultivos:
   *   get:
   *     tags: [Centros de Coste]
   *     summary: Obtener cultivos por rancho
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: rancho
   *         required: true
   *         schema:
   *           type: string
   *         description: Nombre del rancho
   *     responses:
   *       200:
   *         description: Cultivos obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/centros_coste/:rancho/cultivos', centroController.getCultivosPorRancho)
  /**
   * @openapi
   * /api/centros_coste:
   *   get:
   *     tags: [Centros de Coste]
   *     summary: Obtener todos los centros de coste
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Centros de coste obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/centros_coste', centroController.getAll)
  /**
   * @openapi
   * /api/centros_coste:
   *   post:
   *     tags: [Centros de Coste]
   *     summary: Crear un nuevo centro de coste
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               centroCoste:
   *                 type: string
   *               rancho:
   *                 type: string
   *               variedad:
   *                 type: string
   *               porcentajes:
   *                 type: string
   *     responses:
   *       201:
   *         description: Centro de coste creado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/centros_coste', validate(createCentroSchema), centroController.create)
  /**
   * @openapi
   * /api/centros_coste/{id}:
   *   delete:
   *     tags: [Centros de Coste]
   *     summary: Eliminar un centro de coste
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del centro de coste
   *     responses:
   *       200:
   *         description: Centro de coste eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Centro de coste no encontrado
   */
  router.delete('/centros_coste/:id', validate(idParamSchema, 'params'), centroController.delete)
  /**
   * @openapi
   * /api/centros_coste/option:
   *   get:
   *     tags: [Centros de Coste]
   *     summary: Obtener centros de coste para opciones/select
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Opciones obtenidas exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/centros_coste/option', centroController.getAllOption)
  /**
   * @openapi
   * /api/centros_coste/porcentaje_variedad:
   *   patch:
   *     tags: [Centros de Coste]
   *     summary: Actualizar porcentajes de variedad de un centro de coste
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               id:
   *                 type: integer
   *               variedad:
   *                 type: string
   *               porcentajes:
   *                 type: string
   *     responses:
   *       200:
   *         description: Porcentajes actualizados exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.patch('/centros_coste/porcentaje_variedad', validate(porcentajeVariedadSchema), centroController.porcentajeVariedad)

  return router
}
