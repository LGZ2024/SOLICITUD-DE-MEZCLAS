import { enviarCorreo } from '../config/smtp.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ValidationError } from '../utils/CustomError.js'
import jwt from 'jsonwebtoken'
import { envs } from '../config/env.mjs'

export class UsuarioController {
  constructor ({ usuarioModel }) {
    this.usuarioModel = usuarioModel
  }

  // Verificar token del cliente
  verifyToken = asyncHandler(async (req, res) => {
    try {
      const token = req.cookies.access_token

      if (!token) {
        return res.json({ valid: false, message: 'No hay token' })
      }

      const decoded = jwt.verify(token, envs.SECRET_JWT_KEY)

      if (decoded && decoded.id) {
        return res.json({
          valid: true,
          user: {
            id: decoded.id,
            nombre: decoded.nombre,
            rol: decoded.rol
          }
        })
      }

      res.json({ valid: false, message: 'Token inválido' })
    } catch (error) {
      res.json({ valid: false, message: 'Token inválido' })
    }
  })

  delete = asyncHandler(async (req, res) => {
    const { id } = req.params
    const logger = req.logger
    const { user } = req.session
    const logContext = {
      operation: 'ELIMINAR USUARIO',
      nombre: user.nombre,
      rol: user.rol,
      id_eliminado: id
    }
    logger.info('Iniciando controlador', logContext)
    const result = await this.usuarioModel.delete({ id, logContext, logger })
    logger.info('Finalizando controlador', logContext)
    res.json({ message: `${result.message}` })
  })

  // obtener  usuario
  getAll = asyncHandler(async (req, res) => {
    const usuario = await this.usuarioModel.getAll()
    return res.json(usuario)
  })

  // obtener todos los usuarios solicitantes
  getSolicitantes = asyncHandler(async (req, res) => {
    const usuario = await this.usuarioModel.getSolicitantes()
    return res.json(usuario)
  })

  // obtener todos los usuarios mezcladores
  getMezcladores = asyncHandler(async (req, res) => {
    const usuarios = await this.usuarioModel.getMezcladores()
    return res.json(usuarios)
  })

  // obtener todos los usuarios por empresa
  getUsuarios = asyncHandler(async (req, res) => {
    const { user } = req.session

    const usuario = await this.usuarioModel.getUsuarios({ nombre: user.nombre, rol: user.rol, empresa: user.empresa })
    return res.json(usuario)
  })

  create = asyncHandler(async (req, res) => {
    const result = await this.usuarioModel.create({ data: req.body })

    await enviarCorreo({ email: req.body.email, subject: 'Bienvenido Nuevo Usuario', password: req.body.password })// si se creo con exito el usuario enviamos correo con la contraseña
    return res.json({ message: result.message })
  })

  update = asyncHandler(async (req, res) => {
    const { id } = req.params
    const result = await this.usuarioModel.update({ id, data: req.body })

    return res.json({ message: result.message })
  })

  login = asyncHandler(async (req, res) => {
    const { user, password } = req.body
    const logger = req.logger
    const logContext = {
      operation: 'LOGIN',
      user
    }
    try {
      logger.info('LOGIN started', logContext)
      const result = await this.usuarioModel.login({ user, password, logContext, logger })

      // Determinar configuración de cookies según el entorno
      const isLocalhost = req.hostname === 'localhost' || req.hostname === '127.0.0.1'

      return res
        .cookie('access_token', result.token, {
          httpOnly: true, // la cookie solo se puede acceder en el servidor
          secure: !isLocalhost, // HTTPS en producción y túneles, no en localhost
          sameSite: isLocalhost ? 'lax' : 'none', // 'lax' para localhost, 'none' para túneles
          maxAge: 60 * 60 * 24 * 30 * 1000, // 30 días en milisegundos
          expires: new Date(Date.now() + 60 * 60 * 24 * 30 * 1000), // 30 días como fecha explícita
          path: '/', // disponible en todo el sitio
          domain: undefined // no especificar dominio para que funcione en cualquier dominio
        })
        .send({ message: result.message, rol: result.rol, user: result.user })
    } catch (error) {
      // Log detallado del error
      logger.error('Error al iniciar sesion', {
        ...logContext,
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack,
          code: error.code
        }
      })
      throw error
    }
  })

  // actualizar contraseña del usuario
  changePassword = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { contrasenaRes, contrasenaRepRes } = req.body
    const logger = req.logger
    const { user } = req.session
    const logContext = {
      operation: 'Cambio de contraseña',
      nombre: user.nombre,
      rol: user.rol,
      id_cambio: id
    }
    if (contrasenaRes !== contrasenaRepRes) {
      throw new ValidationError('Las contraseñas no coinciden', {
        statusCode: 400,
        logContext
      })
    }
    logger.info('Iniciando controlador', logContext)
    const result = await this.usuarioModel.changePasswordAdmin({ id, newPassword: contrasenaRes, logContext, logger })
    logger.info('Finalizando controlador', logContext)
    return res.json({ message: result.message })
  })

  // obtener una empresa
  getOne = async (req, res) => {
    const { id } = req.params
    const usuario = await this.usuarioModel.getOne({ id })
    return res.json(usuario)
  }
}
