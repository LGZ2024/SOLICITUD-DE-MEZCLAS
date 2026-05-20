import webpush from 'web-push'
import dotenv from 'dotenv'
import { PushSubscriptionModel } from '../models/pushSubscription.models.js'
import { NotificationDebugger } from '../utils/notification-debug.js'
import logger from '../utils/logger.js'

dotenv.config()

webpush.setVapidDetails(
  process.env.MAILTO || 'mailto:admin@example.com',
  process.env.PUBLIC_KEY,
  process.env.PRIVATE_KEY
)

/**
 * Mapa de tipos de evento → { title, body } para las notificaciones push.
 * Acepta una función que recibe los datos del evento y retorna el objeto.
 */
const PUSH_TEMPLATES = {
  solicitud: ({ solicitudId, rancho }) => ({
    title: `📋 Nueva Solicitud #${solicitudId}`,
    body: `Solicitud del rancho ${rancho || ''} requiere atención`,
    url: '/protected/solicitud/pendientes'
  }),
  confirmacionInicial: ({ solicitudId, usuario }) => ({
    title: `⏳ Solicitud #${solicitudId} pendiente`,
    body: `La solicitud de ${usuario || 'un usuario'} requiere tu confirmación para continuar`,
    url: '/protected/solicitud/confirmacion'
  }),
  status: ({ solicitudId, status }) => ({
    title: `🔄 Solicitud #${solicitudId}`,
    body: `El estado cambió a: ${status}`,
    url: `/protected/solicitud/${status === 'Completada' ? 'completadas' : status}`
  }),
  notificacion: ({ solicitudId }) => ({
    title: `⚠️ Sin stock — Solicitud #${solicitudId}`,
    body: 'Algunos productos no están disponibles'
  }),
  respuestaSolicitante: ({ solicitudId, nombre }) => ({
    title: `💬 Respuesta — Solicitud #${solicitudId}`,
    body: `${nombre || 'El solicitante'} ha respondido`,
    url: '/protected/solicitudes'
  }),
  cancelacion: ({ solicitudId }) => ({
    title: `❌ Solicitud #${solicitudId} cancelada`,
    body: 'La solicitud ha sido cancelada',
    url: 'protected/solicitud/canceladas'
  }),
  aprobada: ({ solicitudId, administrador }) => ({
    title: `✅ Solicitud #${solicitudId} aprobada`,
    body: `Tu solicitud fue aprobada por ${administrador || 'el administrador'}`,
    url: '/protected/solicitud/pendientes'
  }),
  reevaluacion: ({ solicitudId }) => ({
    title: `🔁 Reevaluación — Solicitud #${solicitudId}`,
    body: 'La solicitud requiere correcciones',
    url: '/protected/solicitudes'
  }),
  devolucion: ({ nombre }) => ({
    title: '📦 Nueva Solicitud de Devolución',
    body: `${nombre || 'Un usuario'} solicita una devolución`,
    url: '/protected/devoluciones'
  }),
  envioConfirmacion: ({ solicitudId }) => ({
    title: `📦 Solicitud #${solicitudId} - Enviada`,
    body: 'Tu solicitud programada ha sido enviada para su aprobación',
    url: '/protected/solicitud/validacion'
  })
}

const WEB_PUSH_OPTIONS = {
  // En Android (Doze), TTL y urgencia influyen en si el push se entrega inmediatamente
  TTL: 12 * 60 * 60, // 12 horas
  urgency: 'high'
}

export class PushService {
  /**
     * Envía una notificación push a uno o varios usuarios por su userId.
     * @param {object} params
     * @param {number|number[]} params.userIds  - ID(s) del/los usuario(s) destino
     * @param {string}          params.type     - Tipo del evento (key de PUSH_TEMPLATES)
     * @param {object}          params.data     - Datos del evento (solicitudId, status, etc.)
     */
  static async enviarPush ({ userIds, type, data = {} }) {
    try {
      const template = PUSH_TEMPLATES[type]
      if (!template) {
        logger.debug(`[PushService] No hay plantilla push para el tipo: ${type}`)
        return
      }

      const { title, body, url } = template(data)

      // Generar ID único para cada notificación
      const notificationId = `${type}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

      const payload = JSON.stringify({
        title,
        message: body,
        icon: '/images/LogoTransp.webp',
        url,
        tag: notificationId, // Tag único para evitar reemplazo
        notificationId, // ID único para tracking
        timestamp: Date.now(),
        requireInteraction: false // Permitir múltiples notificaciones
      })

      const ids = Array.isArray(userIds) ? userIds : [userIds]
      // Filtrar nulls/undefined
      const validIds = ids.filter(Boolean)
      if (validIds.length === 0) return

      logger.info('[PushService] === INICIANDO ENVÍO ===')
      logger.info(`[PushService] Tipo: ${type}`)
      logger.info(`[PushService] Usuarios destino: ${validIds.join(', ')}`)
      logger.info('[PushService] Datos:', data)

      // Debug de suscripciones antes de enviar
      await NotificationDebugger.debugUserSubscriptions(validIds)

      // Obtener todas las suscripciones de los usuarios destino
      const allSubscriptions = await Promise.all(
        validIds.map(async (id, index) => {
          const subs = await PushSubscriptionModel.getSubscriptionsByUserId(id)
          logger.info(`[PushService] Usuario ${id} (${index + 1}/${validIds.length}): ${subs.length} suscripciones encontradas`)
          if (subs.length > 0) {
            subs.forEach((sub, subIndex) => {
              logger.info(`[PushService]   - Suscripción ${subIndex + 1}: ${sub.endpoint.substring(0, 50)}...`)
            })
          }
          return subs
        })
      )
      const subscriptions = allSubscriptions.flat()

      if (subscriptions.length === 0) {
        logger.warn(`[PushService] ❌ NO HAY SUSCRIPCIONES para usuarios: ${validIds.join(', ')}`)
        return
      }

      logger.info(`[PushService] Total de suscripciones a procesar: ${subscriptions.length}`)

      // CAMBIAR A ENVÍO SECUENCIAL PARA EVITAR RATE LIMITING
      logger.info('[PushService] 🔄 Iniciando envío SECUENCIAL (no concurrente)')

      const results = []
      for (let index = 0; index < subscriptions.length; index++) {
        const sub = subscriptions[index]
        const startTime = Date.now()

        logger.info(`[PushService] 📤 [${startTime}] Enviando SECUENCIAL ${index + 1}/${subscriptions.length}`)
        logger.info(`[PushService]    Usuario: ${sub.userId}`)
        logger.info(`[PushService]    Endpoint: ${sub.endpoint.substring(0, 80)}...`)
        logger.info(`[PushService]    Payload size: ${payload.length} bytes`)

        try {
          const result = await PushService.#enviarASubscripcion(sub, payload)
          const endTime = Date.now()
          const duration = endTime - startTime

          if (result) {
            logger.info(`[PushService] ✅ [${endTime}] ÉXITO SECUENCIAL (${duration}ms): Usuario ${sub.userId}`)
          } else {
            logger.error(`[PushService] ❌ [${endTime}] FALLO SECUENCIAL (${duration}ms): Usuario ${sub.userId}`)
          }

          results.push({ status: result ? 'fulfilled' : 'rejected', value: result })

          // PEQUEÑO DELAY ENTRE ENVÍOS PARA EVITAR RATE LIMITING
          if (index < subscriptions.length - 1) {
            const delay = 500 // 500ms entre envíos
            logger.info(`[PushService] ⏳ Esperando ${delay}ms antes del siguiente envío...`)
            await new Promise(resolve => setTimeout(resolve, delay))
          }
        } catch (error) {
          const endTime = Date.now()
          const duration = endTime - startTime
          logger.error(`[PushService] 💥 [${endTime}] ERROR SECUENCIAL (${duration}ms): Usuario ${sub.userId} - ${error.message}`)
          results.push({ status: 'rejected', reason: error })
        }
      }

      // Log de resultados finales
      const successful = results.filter(r => r.status === 'fulfilled' || (r.value === true)).length
      const failed = results.filter(r => r.status === 'rejected' || (r.value === false)).length

      logger.info('[PushService] === RESULTADO FINAL ===')
      logger.info(`[PushService] ✅ Exitosos: ${successful}`)
      logger.info(`[PushService] ❌ Fallidos: ${failed}`)
      logger.info(`[PushService] 📊 Total procesados: ${subscriptions.length}`)
      logger.info(`[PushService] 📋 Usuarios con suscripción: ${subscriptions.map(s => s.userId).join(', ')}`)
      logger.info(`[PushService] ❌ Usuarios sin suscripción: ${validIds.filter(id => !subscriptions.some(s => s.userId === id)).join(', ')}`)
      logger.info('[PushService] =========================')
    } catch (error) {
      logger.error('[PushService] Error general al enviar push:', { error: error.message, stack: error.stack })
    }
  }

  /**
     * Envía el payload a una suscripción individual y limpia si está expirada.
     */
  static async #enviarASubscripcion (sub, payload) {
    const startTime = Date.now()
    const pushSubscription = {
      endpoint: sub.endpoint,
      keys: { p256dh: sub.p256dh, auth: sub.auth }
    }

    try {
      logger.debug(`[PushService] 🔄 [${startTime}] Enviando a webpush.sendNotification()`)
      logger.debug(`[PushService]    Endpoint completo: ${sub.endpoint}`)
      logger.debug(`[PushService]    Keys: p256dh=${sub.p256dh ? 'presente' : 'faltante'}, auth=${sub.auth ? 'presente' : 'faltante'}`)

      await webpush.sendNotification(pushSubscription, payload, WEB_PUSH_OPTIONS)

      const endTime = Date.now()
      const duration = endTime - startTime
      logger.debug(`[PushService] 🎯 [${endTime}] webpush.sendNotification() completado en ${duration}ms`)
      logger.debug(`[PushService] Notificación enviada exitosamente a usuario ${sub.userId}: ${sub.endpoint.substring(0, 50)}...`)

      return true
    } catch (err) {
      const endTime = Date.now()
      const duration = endTime - startTime

      logger.error(`[PushService] 💥 [${endTime}] webpush.sendNotification() falló después de ${duration}ms`)
      logger.error(`[PushService] Error enviando a usuario ${sub.userId}:`, {
        error: err.message,
        statusCode: err.statusCode,
        endpoint: sub.endpoint.substring(0, 50) + '...'
      })

      // Log detallado del error
      if (err.body) {
        logger.error(`[PushService] Error body: ${err.body}`)
      }
      if (err.headers) {
        logger.error('[PushService] Error headers:', err.headers)
      }

      if (err.statusCode === 410 || err.statusCode === 404) {
        logger.warn(`[PushService] Suscripción expirada, eliminando endpoint: ${sub.endpoint.substring(0, 50)}...`)
        await PushSubscriptionModel.unsubscribe({ endpoint: sub.endpoint })

        // Notificar al cliente que necesita renovar suscripción
        await this.#notifyClientToResubscribe(sub.userId)
      }

      return false
    }
  }

  /**
     * Notifica al cliente que necesita renovar su suscripción
     */
  static async #notifyClientToResubscribe (userId) {
    try {
      // Enviar notificación especial para que el cliente renueve
      const renewalPayload = JSON.stringify({
        title: '🔄 Renovar Notificaciones',
        message: 'Tu suscripción ha expirado. Por favor abre la app para renovar.',
        action: 'renew-subscription',
        userId,
        icon: '/images/LogoTransp.webp'
      })

      // Buscar otras suscripciones activas del mismo usuario
      const activeSubscriptions = await PushSubscriptionModel.getSubscriptionsByUserId(userId)

      // Enviar notificación de renovación a dispositivos activos
      await Promise.allSettled(
        activeSubscriptions
          .filter(sub => sub.endpoint !== null) // Filtrar la que ya expiró
          .map(sub => this.#enviarASubscripcion(sub, renewalPayload))
      )

      logger.info(`[PushService] Notificación de renovación enviada a userId: ${userId}`)
    } catch (error) {
      logger.error('[PushService] Error notificando renovación:', { error: error.message })
    }
  }

  /**
     * Convierte una lista de usuarios con {id, email, nombre} a sus userIds
     * y dispara el push correspondiente.
     * Atajo para llamar desde controladores que ya tienen la lista de destinatarios.
     */
  static async enviarPushADestinatarios ({ destinatarios, type, data = {} }) {
    try {
      const userIds = destinatarios
        .map(u => u.id || u.userId || u.idUsuario)
        .filter(Boolean)

      if (userIds.length === 0) {
        logger.debug('[PushService] enviarPushADestinatarios: sin IDs válidos en destinatarios')
        return
      }
      await PushService.enviarPush({ userIds, type, data })
      logger.info(`[PushService] Enviando push tipo "${type}" a ${userIds.length} usuario(s)`)
    } catch (error) {
      logger.error('[PushService] Error en enviarPushADestinatarios:', { error: error.message })
    }
  }
}
