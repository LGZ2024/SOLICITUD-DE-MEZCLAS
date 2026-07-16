import { Router } from 'express'
import { DashboardController } from '../controller/dashboard.controller.js'

export const createDashboardRouter = ({ produccionModel }) => {
  const router = Router()
  const dashboardController = new DashboardController({ produccionModel })

  /**
   * @openapi
   * /api/dashboard/data/{tipo}:
   *   get:
   *     tags: [Dashboard]
   *     summary: Obtener datos del dashboard por tipo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: tipo
   *         required: true
   *         schema:
   *           type: string
   *         description: Tipo de dato del dashboard
   *     responses:
   *       200:
   *         description: Datos del dashboard obtenidos exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/data/:tipo', dashboardController.getData)

  return router
}
