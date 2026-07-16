import { asyncHandler } from '../utils/asyncHandler.js'
import logger from '../utils/logger.js'
import webpush from 'web-push'
import dotenv from 'dotenv'

dotenv.config()

// Configurar web-push con las llaves VAPID
webpush.setVapidDetails(
  process.env.MAILTO || 'mailto:admin@example.com',
  process.env.PUBLIC_KEY,
  process.env.PRIVATE_KEY
)

export class PushController {
  constructor ({ pushSubscriptionModel }) {
    this.pushSubscriptionModel = pushSubscriptionModel
  }

  getPublicKey = asyncHandler(async (req, res) => {
    return res.json({ publicKey: process.env.PUBLIC_KEY })
  })

  subscribe = asyncHandler(async (req, res) => {
    logger.debug('[PushController] Recibida solicitud de suscripción', {
      body: req.body,
      session: req.session.user ? 'Autenticado' : 'No autenticado'
    })

    const { user } = req.session
    if (!user) {
      logger.warn('[PushController] Intento de suscripción sin sesión activa')
      return res.status(401).json({ message: 'Usuario no autenticado' })
    }

    const { endpoint, keys } = req.body
    if (!endpoint || !keys || !keys.p256dh || !keys.auth) {
      logger.error('[PushController] Estructura de suscripción inválida', { body: req.body })
      return res.status(400).json({ message: 'Estructura de suscripción inválida' })
    }

    const { p256dh, auth } = keys

    await this.pushSubscriptionModel.subscribe({
      userId: user.id,
      subscription: { endpoint, keys: { p256dh, auth } }
    })

    logger.info(`Suscripción push guardada para usuario ${user.id}`, { userId: user.id, endpoint })
    return res.status(201).json({ message: 'Suscripción guardada correctamente' })
  })

  unsubscribe = asyncHandler(async (req, res) => {
    const { endpoint } = req.body
    await this.pushSubscriptionModel.unsubscribe({ endpoint })
    return res.json({ message: 'Suscripción eliminada' })
  })

  validateSubscription = asyncHandler(async (req, res) => {
    const { endpoint } = req.body
    const { user } = req.session

    if (!user) {
      return res.status(401).json({ valid: false, message: 'Usuario no autenticado' })
    }

    const subscriptions = await this.pushSubscriptionModel.getSubscriptionsByUserId(user.id)

    const isValid = subscriptions.some(sub => sub.endpoint === endpoint)

    logger.debug(`[PushController] Validación de suscripción para usuario ${user.id}`, {
      endpoint,
      isValid,
      totalSubscriptions: subscriptions.length
    })

    return res.json({ valid: isValid })
  })

  sendTestNotification = asyncHandler(async (req, res) => {
    const { user } = req.session
    const subscriptions = await this.pushSubscriptionModel.getSubscriptionsByUserId(user.id)

    const payload = JSON.stringify({
      title: 'Prueba de Notificación',
      message: '¡Hola! Esto es una prueba de notificaciones push.',
      icon: process.env.NOTIFICATION_ICON || '/images/LogoTransp.webp'
    })

    const sendPromises = subscriptions.map(sub => {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      }
      return webpush.sendNotification(pushSubscription, payload)
        .catch(err => {
          if (err.statusCode === 410 || err.statusCode === 404) {
            return this.pushSubscriptionModel.unsubscribe({ endpoint: sub.endpoint })
          }
          throw err
        })
    })

    await Promise.all(sendPromises)
    return res.json({ message: 'Notificación de prueba enviada' })
  })

  sendTestNotificationClosed = asyncHandler(async (req, res) => {
    const { user } = req.session
    const subscriptions = await this.pushSubscriptionModel.getSubscriptionsByUserId(user.id)

    const payload = JSON.stringify({
      title: '🔔 APP CERRADA - Notificación de Prueba',
      message: 'Esta notificación debería llegar incluso con la app cerrada. ¡Funciona!',
      icon: '/images/LogoTransp.webp',
      tag: `test_closed_${Date.now()}`,
      requireInteraction: true,
      actions: [
        {
          action: 'open',
          title: 'Abrir App',
          icon: '/images/LogoTransp.webp'
        },
        {
          action: 'close',
          title: 'Cerrar',
          icon: '/images/LogoTransp.webp'
        }
      ]
    })

    const sendPromises = subscriptions.map(sub => {
      const pushSubscription = {
        endpoint: sub.endpoint,
        keys: {
          p256dh: sub.p256dh,
          auth: sub.auth
        }
      }
      return webpush.sendNotification(pushSubscription, payload, {
        TTL: 24 * 60 * 60, // 24 horas
        urgency: 'high'
      })
        .catch(err => {
          if (err.statusCode === 410 || err.statusCode === 404) {
            return this.pushSubscriptionModel.unsubscribe({ endpoint: sub.endpoint })
          }
          throw err
        })
    })

    await Promise.all(sendPromises)
    return res.json({
      message: 'Notificación de prueba para app cerrada enviada',
      instructions: 'Cierra completamente la app y espera la notificación. Debería llegar en 1-2 minutos.'
    })
  })
}
