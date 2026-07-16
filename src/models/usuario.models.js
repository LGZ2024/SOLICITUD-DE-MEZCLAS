import { Usuario } from '../schema/usuarios.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { Op } from 'sequelize'
import { envs } from '../config/env.mjs'
import { RANCHO_EXCLUIDO } from '../config/ranchRules.js'
import { NotFoundError, ValidationError, DatabaseError, CustomError } from '../utils/CustomError.js'
import logger from '../utils/logger.js'
import { DbHelper } from '../utils/dbHelper.js'
import { sanitizeFields } from '../utils/sanitizeFields.js'
/**
Los operadores de Sequelize (Op) son necesarios para realizar consultas complejas. Algunos operadores comunes son:
Op.eq: Igual
Op.ne: No igual
Op.gt: Mayor que
Op.lt: Menor que
Op.in: Dentro de un array
Op.like: Búsqueda con comodín
 */
export class UsuarioModel {
  // obtener todos los datos
  static async getAll () {
    try {
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'usuario', 'email', 'rol', 'empresa', 'ranchos', 'variedad']
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  static async getUsuarios ({ nombre, rol, empresa }) {
    const logContext = {
      operation: 'getUsuarios Model',
      correlationId: logger.generateCorrelationId(),
      nombre,
      rol,
      empresa,
      timestamp: new Date().toISOString()
    }
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!nombre || !rol || !empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }

      // Filtrar por empresa y rancho no nulo
      if (empresa === 'Bioagricultura' && rol === 'adminMezclador') {
        const usuario = await Usuario.findAll({
          attributes: ['id', 'nombre', 'rol', 'empresa', 'ranchos'],
          where: {
            empresa,
            rol: { [Op.in]: ['solicita', 'solicita2'] }, // Filtrar por rol
            ranchos: { [Op.ne]: RANCHO_EXCLUIDO }
          }
        })
        // Verificar si se encontraron resultados
        if (usuario.length === 0) {
          throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
        }
        return usuario
      } else if (empresa === 'General' && rol === 'adminMezclador') {
        const usuario = await Usuario.findAll({
          attributes: ['id', 'nombre', 'rol', 'empresa', 'ranchos'],
          where: {
            empresa,
            rol: { [Op.in]: ['solicita', 'solicita2'] }, // Filtrar por rol
            ranchos: { [Op.eq]: RANCHO_EXCLUIDO }
          }
        })
        // Verificar si se encontraron resultados
        if (usuario.length === 0) {
          throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
        }
        return usuario
      }
      return { message: 'No se encontraron usuarios para los criterios especificados' }
    } catch (e) {
      logger.logError(e, {
        ...logContext,
        stack: e.stack
      })
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios', {
        originalError: e.message,
        context: logContext
      })
    }
  }

  static async getSolicitantes () {
    try {
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'rol', 'empresa', 'ranchos'],
        where: {
          rol: { [Op.in]: ['solicita', 'solicita2', 'adminMezclador'] } // Filtrar por rol
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      throw new DatabaseError('Error al obtener todos los usuarios', {
        originalError: e.message
      })
    }
  }

  static async getMezcladores () {
    try {
      const usuarios = await Usuario.findAll({
        attributes: ['id', 'nombre', 'rol', 'empresa', 'ranchos'],
        where: { rol: 'mezclador' }
      })
      if (usuarios.length === 0) {
        throw new NotFoundError('No se encontraron usuarios mezcladores')
      }
      return usuarios
    } catch (e) {
      throw new DatabaseError('Error al obtener usuarios mezcladores', {
        originalError: e.message
      })
    }
  }

  // uso
  static async getUserEmail ({ rol, empresa }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'email', 'ranchos', 'empresa'],
        where: {
          rol,
          [Op.or]: [
            { empresa },
            { empresa: 'General' }
          ]
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  // uso
  static async getUserEmailRancho ({ rol, empresa, rancho }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !empresa || !rancho) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'email', 'ranchos', 'empresa'],
        where: {
          rol, // Se filtra por rol
          empresa, // Se filtra por empresa
          ranchos: rancho // Se filtra por rancho
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  static async getUserEmailRanchoRol ({ rol, rancho }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !rancho) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'email', 'ranchos', 'empresa'],
        where: {
          rol, // Se filtra por rol
          ranchos: rancho // Se filtra por rancho
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  static async getUserEmailGerente ({ rol, idUsuario }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !idUsuario) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findAll({
        attributes: ['nombre', 'email', 'ranchos', 'empresa'],
        where: {
          rol, // Se filtra por rol
          id: idUsuario // Se filtra por rancho
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  // uso
  static async getUserEmailEmpresa ({ rol, empresa }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findAll({
        attributes: ['id', 'nombre', 'email', 'ranchos', 'empresa'],
        where: {
          rol, // Se filtra por rol
          empresa // Se filtra por empresa
        }
      })
      // Verificar si se encontraron resultados
      if (usuario.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  // obtener todos los un ato por id
  static async getOne ({ rol, empresa }) {
    try {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!rol || !empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      const usuario = await Usuario.findOne({
        where: { rol, empresa },
        attributes: ['nombre', 'email', 'rol']
      })
      // Verificar si se encontraron resultados
      if (!usuario) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }
      return usuario
    } catch (error) {
      logger.error('Error al determinar destinatarios de notificación', {
        error: {
          name: error.name,
          message: error.message,
          stack: error.stack
        }
      })
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  static async getOneId ({ id }) {
    try {
      if (!id) {
        throw new ValidationError('ID no proporcionados')
      }
      const usuario = await Usuario.findOne({
        where: { id },
        attributes: ['id', 'nombre', 'email', 'rol', 'empresa']
      })
      // Verificar si se encontraron resultados
      if (!usuario) {
        throw new NotFoundError('No se encontro usuario')
      }
      return usuario
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener todos los usuarios')
    }
  }

  // eliminar usuario
  static async delete ({ id, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        // Verificar si se proporcionaron los parámetros requeridos
        if (!id) {
          throw new ValidationError('ID no proporcionados')
        }
        const usuario = await Usuario.findByPk(id)
        if (!usuario) throw new NotFoundError('Usuario no encontrado')

        await usuario.destroy({ transaction })

        return { message: `Usuario eliminado correctamente con id ${id}` }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          error: error.message
        })
        if (error instanceof CustomError) throw error
        throw new DatabaseError('Error al eliminar usuario')
      }
    })
  }

  // crear usuario
  static async create ({ data }) {
    return await DbHelper.withTransaction(async (transaction) => {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!data.usuario || !data.email || !data.password || !data.rol || !data.empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      // verificamos que no exista el usuario
      const usuario = await Usuario.findOne({ where: { usuario: data.usuario, email: data.email }, transaction })
      if (usuario) throw new ValidationError('El usuario o email ya existe')
      // creamos el usuario
      const allowedFields = ['nombre', 'usuario', 'email', 'password', 'empresa', 'ranchos', 'variedad']
      const newUser = await Usuario.create(sanitizeFields(data, allowedFields), { transaction })
      return { message: `usuario registrado exitosamente ${data.nombre}`, user: newUser }
    })
  }

  // para actualizar datos de usuario
  static async update ({ id, data }) {
    return await DbHelper.withTransaction(async (transaction) => {
      // Verificar si se proporcionaron los parámetros requeridos
      if (!id || !data.nombre || !data.email || !data.password || !data.rol || !data.empresa) {
        throw new ValidationError('Datos requeridos no proporcionados')
      }
      // verificamos si existe alguna empresa con el id proporcionado
      const usuario = await Usuario.findByPk(id, { transaction })
      if (!usuario) return { error: 'usuario no encontrado' }
      // Actualiza solo los campos permitidos (sin rol)
      const allowedFields = ['nombre', 'email', 'empresa']
      const safeData = sanitizeFields(data, allowedFields)
      if (safeData.nombre) usuario.nombre = safeData.nombre
      if (safeData.email) usuario.email = safeData.email
      if (safeData.empresa) usuario.empresa = safeData.empresa

      await usuario.save({ transaction })

      return { message: 'usuario actualizada correctamente', rol: data.rol }
    })
  }

  // funcion login
  static async login ({ user, password, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        // Verificar si se proporcionaron los parámetros requeridos
        if (!user || !password) {
          throw new ValidationError('Datos requeridos no proporcionados')
        }

        const usuario = await Usuario.findOne({ where: { usuario: user } })

        // Check account lockout
        if (usuario && usuario.lockout_until && new Date(usuario.lockout_until) > new Date()) {
          const remainingMs = new Date(usuario.lockout_until) - new Date()
          const remainingMin = Math.ceil(remainingMs / 60000)
          throw new ValidationError(`Cuenta bloqueada. Intente de nuevo en ${remainingMin} minutos`)
        }

        const isValidPassword = usuario ? await bcrypt.compare(password, usuario.password) : false

        if (!usuario || !isValidPassword) {
          if (usuario) {
            const attempts = (usuario.failed_attempts || 0) + 1
            const updateData = { failed_attempts: attempts }
            if (attempts >= 5) {
              updateData.lockout_until = new Date(Date.now() + 15 * 60 * 1000)
            }
            await Usuario.update(updateData, { where: { id: usuario.id } })
          }
          throw new ValidationError('Credenciales inválidas')
        }

        // Login exitoso — resetear contadores
        await Usuario.update({ failed_attempts: 0, lockout_until: null }, { where: { id: usuario.id } })

        // creamos jwt
        const token = jwt.sign({ id: usuario.id, nombre: usuario.nombre, rol: usuario.rol, empresa: usuario.empresa, ranchos: usuario.ranchos, cultivo: usuario.variedad }, envs.SECRET_JWT_KEY, { expiresIn: '24h' })

        return { message: 'Usuario logueado correctamente', token, rol: usuario.rol, user: { id: usuario.id, nombre: usuario.nombre, rol: usuario.rol, empresa: usuario.empresa } }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          error: error.message
        })
        if (error instanceof CustomError) throw error
        throw new DatabaseError('Error al iniciar sesión')
      }
    })
  }

  // funcion cambiar contraseña usuario
  static async changePassword ({ id, oldPassword, newPassword, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const usuario = await Usuario.findByPk(id)
        if (!usuario) return { error: 'usuario no encontrado' }
        const isValidPassword = await bcrypt.compare(oldPassword, usuario.password)
        if (!isValidPassword) return { error: 'contraseña actual incorrecta' }
        usuario.password = newPassword
        await usuario.save({ transaction })
        return { message: 'contraseña cambiada correctamente' }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          error: error.message
        })
        if (error instanceof CustomError) throw error
        throw new ValidationError('Error al actulizar la contraseña')
      }
    })
  }

  // funcion cambiar contraseña Admin
  static async changePasswordAdmin ({ id, newPassword, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.debug('cambiar contraseña Admin', id)
        // Verificar si se proporcionaron los parámetros requeridos
        if (!id || !newPassword) {
          throw new ValidationError('Datos requeridos no proporcionados')
        }
        const usuario = await Usuario.findByPk(id)
        if (!usuario) throw new NotFoundError('usuario no encontrado')
        usuario.password = newPassword
        await usuario.save({ transaction })
        return { message: 'Contraseña cambiada correctamente' }
      } catch (e) {
        logger.logError(e, {
          ...logContext,
          error: e.message
        })
        if (e instanceof CustomError) throw e
        throw new DatabaseError('Error al cambiar contraseña')
      }
    })
  }
}
