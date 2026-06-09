import { Router } from 'express'
import sequelize from '../db/db.js'

export function createHealthRouter () {
  const router = Router()

  router.get('/live', (req, res) => {
    res.status(200).json({
      status: 'UP',
      timestamp: new Date().toISOString()
    })
  })

  router.get('/ready', async (req, res) => {
    try {
      await sequelize.authenticate()
      res.status(200).json({
        status: 'UP',
        checks: {
          database: 'UP',
          timestamp: new Date().toISOString()
        }
      })
    } catch (error) {
      res.status(503).json({
        status: 'DOWN',
        checks: {
          database: 'DOWN',
          error: error.message,
          timestamp: new Date().toISOString()
        }
      })
    }
  })

  return router
}
