import { enviarCorreo } from '../config/smtp.js'
import { asyncHandler } from '../utils/asyncHandler.js'
import { ValidationError, ForbiddenError } from '../utils/CustomError.js'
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
        return res.json({ valid: true })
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

    if (user.rol !== 'master' && user.rol !== 'admin') {
      throw new ForbiddenError('No tienes permiso para eliminar usuarios')
    }
    if (user.id === parseInt(id)) {
      throw new ValidationError('No puedes eliminarte a ti mismo')
    }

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

    const setupToken = jwt.sign(
      { id: result.user.id, email: req.body.email, purpose: 'password-setup' },
      envs.SECRET_JWT_KEY,
      { expiresIn: '24h' }
    )

    await enviarCorreo({ type: 'usuario', email: req.body.email, token: setupToken })
    return res.status(201).json({ message: result.message })
  })

  update = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { user } = req.session

    if (user.rol !== 'master' && user.rol !== 'admin' && user.id !== parseInt(id)) {
      throw new ForbiddenError('No tienes permiso para actualizar este usuario')
    }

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
    logger.info('LOGIN started', logContext)
    const result = await this.usuarioModel.login({ user, password, logContext, logger })

    return res
      .cookie('access_token', result.token, {
        httpOnly: true,
        secure: envs.MODE !== 'development',
        sameSite: envs.MODE !== 'development' ? 'strict' : 'lax',
        maxAge: 24 * 60 * 60 * 1000,
        path: '/'
      })
      .send({ message: result.message, rol: result.rol, user: result.user })
  })

  // actualizar contraseña del usuario
  changePassword = asyncHandler(async (req, res) => {
    const { id } = req.params
    const { contrasenaRes, contrasenaRepRes } = req.body
    const logger = req.logger
    const { user } = req.session
    if (user.rol !== 'master' && user.rol !== 'admin' && user.id !== parseInt(id, 10)) {
      throw new ForbiddenError('No tienes permiso para cambiar esta contraseña')
    }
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

  setupPassword = asyncHandler(async (req, res) => {
    const { token, password } = req.body

    let decoded
    try {
      decoded = jwt.verify(token, envs.SECRET_JWT_KEY)
    } catch {
      throw new ValidationError('El enlace ha expirado o es inválido')
    }

    if (decoded.purpose !== 'password-setup') {
      throw new ValidationError('Token inválido para esta operación')
    }

    const result = await this.usuarioModel.changePasswordAdmin({
      id: decoded.id,
      newPassword: password,
      logContext: { operation: 'SETUP_PASSWORD', id: decoded.id },
      logger: req.logger
    })

    return res.json({ message: result.message })
  })

  // obtener una empresa
  getOne = asyncHandler(async (req, res) => {
    const { id } = req.params
    const usuario = await this.usuarioModel.getOne({ id })
    return res.json(usuario)
  })
}
