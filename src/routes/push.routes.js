import { Router } from 'express'
import { PushController } from '../controller/push.controller.js'
import { authenticate } from '../middlewares/authMiddleware.js'

export const createPushRouter = () => {
  const router = Router()

  router.get('/push/get-public-key', PushController.getPublicKey)
  router.post('/push/subscribe', authenticate, PushController.subscribe)
  router.post('/push/unsubscribe', authenticate, PushController.unsubscribe)
  router.post('/push/test', authenticate, PushController.sendTestNotification)
  router.post('/push/test-closed', authenticate, PushController.sendTestNotificationClosed)
  router.post('/push/validate-subscription', authenticate, PushController.validateSubscription)

  return router
}
