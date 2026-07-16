import { startServer } from './server/server.mjs'
import { envs } from './config/env.mjs'
import logger from './utils/logger.js'
import deployConfig from '../deploy.config.mjs'
import sequelize from './db/db.js'
import { SchedulerService } from './services/scheduler.service.js'

const env = process.env.NODE_ENV || 'development'
const config = {
  ...deployConfig.common,
  ...deployConfig[env]
}

async function bootstrap () {
  try {
    // Ejecutar migraciones antes de iniciar el servidor

    // Iniciar Scheduler
    SchedulerService.init()

    logger.info('Iniciando aplicación', {
      environment: env,
      nodeVersion: process.version,
      port: envs.PORT
    })

    const server = await startServer({
      PORT: envs.PORT,
      MODE: envs.MODE,
      config
    })

    function gracefulShutdown (signal) {
      logger.info(`Recibida señal ${signal}, iniciando shutdown graceful...`)
      if (server) {
        server.close(() => {
          logger.info('Servidor HTTP cerrado')
          sequelize.close().then(() => {
            logger.info('Conexión DB cerrada')
            process.exit(0)
          }).catch(err => {
            logger.error('Error cerrando DB', { error: err.message })
            process.exit(1)
          })
        })
        setTimeout(() => {
          logger.error('Shutdown forzado por timeout')
          process.exit(1)
        }, 10000)
      }
    }

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'))
    process.on('SIGINT', () => gracefulShutdown('SIGINT'))

    process.on('unhandledRejection', (reason) => {
      logger.error('Unhandled Rejection', { reason })
      gracefulShutdown('UNHANDLED_REJECTION')
    })

    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception', {
        error: {
          message: error.message,
          stack: error.stack
        }
      })
      gracefulShutdown('UNCAUGHT_EXCEPTION')
    })

    logger.info('✅ Servidor iniciado correctamente', {
      port: envs.PORT,
      mode: envs.MODE
    })
  } catch (error) {
    logger.error('Error al iniciar el servidor', {
      error: {
        message: error.message,
        stack: error.stack
      }
    })
    process.exit(1)
  }
}

bootstrap()
