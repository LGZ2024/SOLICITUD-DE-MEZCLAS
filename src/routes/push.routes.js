import { Router } from 'express'
import { PushController } from '../controller/push.controller.js'
import { authenticate } from '../middlewares/authMiddleware.js'
import { validate } from '../validators/validate.middleware.js'
import { subscribeSchema, unsubscribeSchema, validateSubscriptionSchema } from '../validators/push.schema.js'

export const createPushRouter = ({ pushSubscriptionModel }) => {
  const router = Router()
  const controller = new PushController({ pushSubscriptionModel })

  /**
   * @openapi
   * /api/push/get-public-key:
   *   get:
   *     tags: [Push]
   *     summary: Obtener la clave pública para notificaciones push
   *     responses:
   *       200:
   *         description: Clave pública obtenida exitosamente
   */
  router.get('/push/get-public-key', controller.getPublicKey)
  /**
   * @openapi
   * /api/push/subscribe:
   *   post:
   *     tags: [Push]
   *     summary: Suscribir un dispositivo a notificaciones push
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               endpoint:
   *                 type: string
   *               keys:
   *                 type: object
   *                 properties:
   *                   p256dh:
   *                     type: string
   *                   auth:
   *                     type: string
   *     responses:
   *       201:
   *         description: Suscripción exitosa
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/push/subscribe', authenticate, validate(subscribeSchema), controller.subscribe)
  /**
   * @openapi
   * /api/push/unsubscribe:
   *   post:
   *     tags: [Push]
   *     summary: Desuscribir un dispositivo de notificaciones push
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               endpoint:
   *                 type: string
   *     responses:
   *       200:
   *         description: Desuscripción exitosa
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/push/unsubscribe', authenticate, validate(unsubscribeSchema), controller.unsubscribe)
  /**
   * @openapi
   * /api/push/test:
   *   post:
   *     tags: [Push]
   *     summary: Enviar notificación push de prueba
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Notificación de prueba enviada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/push/test', authenticate, controller.sendTestNotification)
  /**
   * @openapi
   * /api/push/test-closed:
   *   post:
   *     tags: [Push]
   *     summary: Enviar notificación push de prueba (cerrada)
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Notificación de prueba enviada exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/push/test-closed', authenticate, controller.sendTestNotificationClosed)
  /**
   * @openapi
   * /api/push/validate-subscription:
   *   post:
   *     tags: [Push]
   *     summary: Validar una suscripción push existente
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               endpoint:
   *                 type: string
   *     responses:
   *       200:
   *         description: Suscripción validada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/push/validate-subscription', authenticate, validate(validateSubscriptionSchema), controller.validateSubscription)

  return router
}
