import logger from './logger.js'
import { PushSubscriptionModel } from '../models/pushSubscription.models.js'

/**
 * Utilidad para gestionar suscripciones push de usuarios
 */
export class SubscriptionHelper {
  static async checkUserSubscription (userId) {
    logger.info(`[SubscriptionHelper] 🔍 Verificando suscripción del usuario ${userId}`)

    try {
      const subscriptions = await PushSubscriptionModel.getSubscriptionsByUserId(userId)

      if (subscriptions.length === 0) {
        logger.warn(`[SubscriptionHelper] ❌ Usuario ${userId} no tiene suscripciones push`)
        return {
          hasSubscription: false,
          subscriptions: [],
          message: 'Usuario sin suscripción push activa'
        }
      }

      logger.info(`[SubscriptionHelper] ✅ Usuario ${userId} tiene ${subscriptions.length} suscripción(es)`)

      subscriptions.forEach((sub, index) => {
        logger.info(`[SubscriptionHelper]   ${index + 1}. Endpoint: ${sub.endpoint.substring(0, 50)}...`)
        logger.info(`[SubscriptionHelper]   ${index + 1}. Activa: ${sub.isActive !== false ? '✅ sí' : '❌ no'}`)
        logger.info(`[SubscriptionHelper]   ${index + 1}. Creada: ${sub.createdAt || '❌ sin fecha'}`)
      })

      return {
        hasSubscription: true,
        subscriptions,
        message: `Usuario con ${subscriptions.length} suscripción(es) activa(s)`
      }
    } catch (error) {
      logger.error(`[SubscriptionHelper] Error verificando suscripción de usuario ${userId}:`, error)
      return {
        hasSubscription: false,
        subscriptions: [],
        message: `Error: ${error.message}`
      }
    }
  }

  static async checkMultipleUsers (userIds) {
    logger.info(`[SubscriptionHelper] === VERIFICANDO ${userIds.length} USUARIOS ===`)

    const results = {}

    for (const userId of userIds) {
      results[userId] = await this.checkUserSubscription(userId)
    }

    const withSubscription = Object.entries(results)
      .filter(([_, data]) => data.hasSubscription)
      .map(([userId, _]) => userId)

    const withoutSubscription = Object.entries(results)
      .filter(([_, data]) => !data.hasSubscription)
      .map(([userId, _]) => userId)

    logger.info('[SubscriptionHelper] 📊 RESUMEN:')
    logger.info(`[SubscriptionHelper] ✅ Con suscripción: ${withSubscription.join(', ')}`)
    logger.info(`[SubscriptionHelper] ❌ Sin suscripción: ${withoutSubscription.join(', ')}`)
    logger.info('[SubscriptionHelper] =========================')

    return results
  }

  static async suggestSubscriptionActions (userIds) {
    const results = await this.checkMultipleUsers(userIds)

    const suggestions = []

    for (const [userId, data] of Object.entries(results)) {
      if (!data.hasSubscription) {
        suggestions.push({
          userId,
          issue: 'SIN_SUSCRIPCION',
          action: 'El usuario necesita abrir la aplicación y conceder permisos de notificación',
          priority: 'HIGH'
        })
      } else {
        const inactiveSubs = data.subscriptions.filter(s => s.isActive === false)
        if (inactiveSubs.length > 0) {
          suggestions.push({
            userId,
            issue: 'SUSCRIPCION_INACTIVA',
            action: 'El usuario necesita renovar su suscripción push',
            priority: 'MEDIUM'
          })
        }
      }
    }

    return suggestions
  }
}
