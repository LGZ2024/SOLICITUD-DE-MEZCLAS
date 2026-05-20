import PushSubscriptionSchema from '../schema/push_subscriptions.js'
import { DbHelper } from '../utils/dbHelper.js'
import logger from '../utils/logger.js'

export class PushSubscriptionModel {
  static async subscribe ({ userId, subscription }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const { endpoint, keys } = subscription
        const { p256dh, auth } = keys

        // Buscar si ya existe la suscripción
        const existing = await PushSubscriptionSchema.findOne({
          where: { endpoint, userId },
          transaction
        })

        if (existing) {
          return { message: 'Suscripción ya registrada' }
        }

        await PushSubscriptionSchema.create({
          userId,
          endpoint,
          p256dh,
          auth
        }, { transaction })

        return { message: 'Suscripción guardada correctamente' }
      } catch (error) {
        logger.error('Error en PushSubscriptionModel.subscribe:', error)
        throw error
      }
    })
  }

  static async unsubscribe ({ endpoint }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        await PushSubscriptionSchema.destroy({
          where: { endpoint },
          transaction
        })
        return { message: 'Suscripción eliminada correccamente' }
      } catch (error) {
        logger.error('Error en PushSubscriptionModel.unsubscribe:', error)
        throw error
      }
    })
  }

  static async getSubscriptionsByUserId (userId) {
    try {
      return await PushSubscriptionSchema.findAll({
        where: { userId }
      })
    } catch (error) {
      logger.error('Error en PushSubscriptionModel.getSubscriptionsByUserId:', error)
      throw error
    }
  }
}
