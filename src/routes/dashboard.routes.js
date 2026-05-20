import { Router } from 'express'
import { DashboardController } from '../controller/dashboard.controller.js'

export const createDashboardRouter = () => {
  const router = Router()
  const dashboardController = new DashboardController()

  router.get('/data/:tipo', dashboardController.getData)

  return router
}
