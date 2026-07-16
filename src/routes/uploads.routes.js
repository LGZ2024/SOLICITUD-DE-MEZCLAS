import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { validateBase64Image } from '../middlewares/validateFormatoImg.js'
import { UploadsController } from '../controller/uploads.controller.js'

const uploadLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 10,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiadas subidas de imágenes, intente más tarde'
    }
  },
  standardHeaders: true,
  legacyHeaders: false
})

export const createUploadsRouter = () => {
  const router = Router()

  const uploadsController = new UploadsController()

  /**
   * @openapi
   * /api/images:
   *   post:
   *     tags: [Uploads]
   *     summary: Subir una imagen en base64
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               image:
   *                 type: string
   *                 description: Imagen en formato base64
   *               filename:
   *                 type: string
   *     responses:
   *       201:
   *         description: Imagen subida exitosamente
   *       400:
   *         description: Error de validación
   *       429:
   *         description: Demasiadas solicitudes
   */
  router.post('/images', uploadLimiter, validateBase64Image, uploadsController.agregarImagenes)
  /**
   * @openapi
   * /api/images/{filename}:
   *   get:
   *     tags: [Uploads]
   *     summary: Obtener una imagen por nombre de archivo
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: filename
   *         required: true
   *         schema:
   *           type: string
   *         description: Nombre del archivo
   *     responses:
   *       200:
   *         description: Imagen obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Imagen no encontrada
   */
  router.get('/images/:filename', uploadsController.obtenerImagenes)

  return router
}
