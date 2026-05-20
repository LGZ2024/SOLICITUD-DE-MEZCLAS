import logger from './logger.js'

/**
 * Utilidad para debugging detallado de notificaciones push
 */
export class NotificationDebugger {
  static async debugUserSubscriptions (userIds) {
    logger.info('[NotificationDebugger] === INICIANDO DEBUG DE SUSCRIPCIONES ===')

    try {
      const { PushSubscriptionModel } = await import('../models/pushSubscription.models.js')

      for (const userId of userIds) {
        logger.info(`[NotificationDebugger] 🔍 Analizando usuario ${userId}`)

        const subscriptions = await PushSubscriptionModel.getSubscriptionsByUserId(userId)

        if (subscriptions.length === 0) {
          logger.warn(`[NotificationDebugger] ❌ Usuario ${userId}: SIN SUSCRIPCIONES`)
          continue
        }

        logger.info(`[NotificationDebugger] 📱 Usuario ${userId}: ${subscriptions.length} suscripciones`)

        subscriptions.forEach((sub, index) => {
          logger.info(`[NotificationDebugger]   ${index + 1}. Endpoint: ${sub.endpoint.substring(0, 80)}...`)
          logger.info(`[NotificationDebugger]   ${index + 1}. p256dh: ${sub.p256dh ? '✅ presente' : '❌ faltante'}`)
          logger.info(`[NotificationDebugger]   ${index + 1}. auth: ${sub.auth ? '✅ presente' : '❌ faltante'}`)
          logger.info(`[NotificationDebugger]   ${index + 1}. Creada: ${sub.createdAt || '❌ sin fecha'}`)
          logger.info(`[NotificationDebugger]   ${index + 1}. Activa: ${sub.isActive !== false ? '✅ sí' : '❌ no'}`)
        })
      }

      logger.info('[NotificationDebugger] === FIN DEBUG SUSCRIPCIONES ===')
    } catch (error) {
      logger.error('[NotificationDebugger] Error en debug:', error)
    }
  }

  static async testEndpoint (endpoint) {
    logger.info(`[NotificationDebugger] 🧪 Probando endpoint: ${endpoint.substring(0, 50)}...`)

    try {
      const response = await fetch(endpoint, {
        method: 'HEAD',
        timeout: 5000
      })

      logger.info(`[NotificationDebugger] 📊 Respuesta endpoint: ${response.status}`)
      return response.ok
    } catch (error) {
      logger.error(`[NotificationDebugger] ❌ Error probando endpoint: ${error.message}`)
      return false
    }
  }

  static logNotificationAttempt (userId, endpoint, success, error = null) {
    const timestamp = new Date().toISOString()
    const status = success ? '✅ ÉXITO' : '❌ FALLO'

    logger.info(`[NotificationDebugger] ${timestamp} | Usuario: ${userId} | ${status}`)
    logger.info(`[NotificationDebugger] Endpoint: ${endpoint.substring(0, 50)}...`)

    if (error) {
      logger.error(`[NotificationDebugger] Error: ${error.message}`)
      if (error.statusCode) {
        logger.error(`[NotificationDebugger] Status: ${error.statusCode}`)
      }
    }
  }
}
