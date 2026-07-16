import { Router } from 'express'
import { UsuarioController } from '../controller/usuario.controller.js'
import { authenticate } from '../middlewares/authMiddleware.js'
import { loginLimiter, passwordChangeLimiter } from '../middlewares/rateLimit.js'
import { validate } from '../validators/validate.middleware.js'
import { idParamSchema } from '../validators/common.schema.js'
import {
  createUsuarioSchema,
  loginSchema,
  updateUsuarioSchema,
  changePasswordSchema,
  setupPasswordSchema
} from '../validators/usuario.schema.js'

export const createUsuarioRouter = ({ usuarioModel }) => {
  const router = Router()

  const usuarioController = new UsuarioController({ usuarioModel })

  /**
   * @openapi
   * /api/usuario/:
   *   post:
   *     tags: [Usuarios]
   *     summary: Crear un nuevo usuario
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               email:
   *                 type: string
   *                 format: email
   *               password:
   *                 type: string
   *               rol:
   *                 type: string
   *               id_empresa:
   *                 type: integer
   *     responses:
   *       201:
   *         description: Usuario creado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.post('/', authenticate, validate(createUsuarioSchema), usuarioController.create)
  /**
   * @openapi
   * /api/usuario/usuarios:
   *   get:
   *     tags: [Usuarios]
   *     summary: Obtener listado completo de usuarios
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de usuarios obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/usuarios', authenticate, usuarioController.getUsuarios)
  /**
   * @openapi
   * /api/usuario/solicitantes:
   *   get:
   *     tags: [Usuarios]
   *     summary: Obtener usuarios solicitantes
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de solicitantes obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/solicitantes', authenticate, usuarioController.getSolicitantes)
  /**
   * @openapi
   * /api/usuario/mezcladores:
   *   get:
   *     tags: [Usuarios]
   *     summary: Obtener usuarios mezcladores
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de mezcladores obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/mezcladores', authenticate, usuarioController.getMezcladores)
  /**
   * @openapi
   * /api/usuario/:
   *   get:
   *     tags: [Usuarios]
   *     summary: Obtener todos los usuarios
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Lista de usuarios obtenida exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   */
  router.get('/', authenticate, usuarioController.getAll)
  /**
   * @openapi
   * /api/usuario/{id}:
   *   get:
   *     tags: [Usuarios]
   *     summary: Obtener un usuario por ID
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *     responses:
   *       200:
   *         description: Usuario obtenido exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Usuario no encontrado
   */
  router.get('/:id', authenticate, validate(idParamSchema, 'params'), usuarioController.getOne)
  /**
   * @openapi
   * /api/usuario/{id}:
   *   patch:
   *     tags: [Usuarios]
   *     summary: Actualizar parcialmente un usuario
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               nombre:
   *                 type: string
   *               email:
   *                 type: string
   *               rol:
   *                 type: string
   *     responses:
   *       200:
   *         description: Usuario actualizado exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Usuario no encontrado
   */
  router.patch('/:id', authenticate, validate(updateUsuarioSchema), usuarioController.update)
  /**
   * @openapi
   * /api/usuario/{id}:
   *   delete:
   *     tags: [Usuarios]
   *     summary: Eliminar un usuario
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *     responses:
   *       200:
   *         description: Usuario eliminado exitosamente
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Usuario no encontrado
   */
  router.delete('/:id', authenticate, validate(idParamSchema, 'params'), usuarioController.delete)
  /**
   * @openapi
   * /api/usuario/{id}:
   *   put:
   *     tags: [Usuarios]
   *     summary: Cambiar contraseña de un usuario
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: integer
   *         description: ID del usuario
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               password:
   *                 type: string
   *                 description: Nueva contraseña
   *               confirmPassword:
   *                 type: string
   *                 description: Confirmación de la nueva contraseña
   *     responses:
   *       200:
   *         description: Contraseña actualizada exitosamente
   *       400:
   *         description: Error de validación
   *       401:
   *         $ref: '#/components/responses/UnauthorizedError'
   *       404:
   *         description: Usuario no encontrado
   */
  router.put('/:id', authenticate, passwordChangeLimiter, validate(changePasswordSchema), usuarioController.changePassword)
  /**
   * @openapi
   * /api/usuario/login:
   *   post:
   *     tags: [Usuarios]
   *     summary: Iniciar sesión
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - email
   *               - password
   *             properties:
   *               email:
   *                 type: string
   *                 format: email
   *               password:
   *                 type: string
   *     responses:
   *       200:
   *         description: Inicio de sesión exitoso
   *       401:
   *         description: Credenciales inválidas
   */
  router.post('/login', loginLimiter, validate(loginSchema), usuarioController.login)
  /**
   * @openapi
   * /api/usuario/setup-password:
   *   post:
   *     tags: [Usuarios]
   *     summary: Configurar contraseña por primera vez
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               token:
   *                 type: string
   *                 description: Token de setup
   *               password:
   *                 type: string
   *               confirmPassword:
   *                 type: string
   *     responses:
   *       200:
   *         description: Contraseña configurada exitosamente
   *       400:
   *         description: Error de validación
   */
  router.post('/setup-password', loginLimiter, validate(setupPasswordSchema), usuarioController.setupPassword)
  /**
   * @openapi
   * /api/usuario/verify-token:
   *   get:
   *     tags: [Usuarios]
   *     summary: Verificar validez del token JWT
   *     responses:
   *       200:
   *         description: Token válido
   *       401:
   *         description: Token inválido o expirado
   */
  router.get('/verify-token', usuarioController.verifyToken)

  return router
}
