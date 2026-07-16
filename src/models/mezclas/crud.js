import { DbHelper } from '../../utils/dbHelper.js'
import { Solicitud } from '../../schema/mezclas.js'
import { SolicitudProductos } from '../../schema/solicitud_receta.js'
import { includeFull, includeMinimal } from '../mezclas.includes.js'
import { formatMezcla, formatMezclaId } from '../mezclas.formatters.js'
import {
  ValidationError,
  CustomError,
  DatabaseError,
  MezclaOperationError
} from '../../utils/CustomError.js'
import { sanitizeFields } from '../../utils/sanitizeFields.js'
import {
  _validarDatos,
  _ejecutarTransaccion,
  _procesarVariedades,
  _crearSolicitudBase,
  _crearSolicitudBaseAdmin,
  _procesarProductos
} from './helpers.js'

export const crudMethods = {
  async create ({ data, idUsuario, rol, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logModelOperation('CREATE_MEZCLA_modelo', 'started', logContext)
        _validarDatos(data, ['empresaPertece', 'rancho', 'centroCoste', 'productos'])
        const resultado = await _ejecutarTransaccion('CREATE_MEZCLA', async () => {
          const { variedad, porcentajes } = await _procesarVariedades({
            data,
            transaction
          })
          const solicitud = await _crearSolicitudBase({
            data,
            variedad,
            porcentajes,
            idUsuario,
            rol,
            transaction
          })
          if (!solicitud || !solicitud.id) {
            throw new Error('Error al crear la solicitud: no se generó ID')
          }

          if (data.productos?.length) {
            await _procesarProductos({
              productos: data.productos,
              idSolicitud: solicitud.id,
              transaction
            })
          }

          return {
            message: 'Solicitud de mezcla registrada correctamente',
            idSolicitud: solicitud.id,
            fechaSolicitud: solicitud.fechaSolicitud,
            data: solicitud
          }
        }, logContext)

        logger.logOperation('CREATE_MEZCLA_modelo', 'completed', {
          ...logContext,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return resultado
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error
        throw new MezclaOperationError('CREATE', 'Error al registrar solicitud de mezcla', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async registrarSolicitud ({ data, idUsuario, imagen, rol, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logModelOperation('CREATE_MEZCLA_modelo', 'started', logContext)
        _validarDatos(data, ['empresaPertece', 'rancho', 'centroCoste', 'productos'])
        const resultado = await _ejecutarTransaccion('CREATE_MEZCLA', async () => {
          const { variedad, porcentajes } = await _procesarVariedades({
            data,
            transaction
          })

          const solicitud = await _crearSolicitudBaseAdmin({
            data,
            variedad,
            porcentajes,
            idUsuario,
            imagen,
            transaction
          })

          if (!solicitud || !solicitud.id) {
            throw new Error('Error al crear la solicitud: no se generó ID')
          }

          if (data.productos?.length) {
            await _procesarProductos({
              productos: data.productos,
              idSolicitud: solicitud.id,
              transaction
            })
          }

          return {
            message: 'Solicitud de mezcla registrada correctamente',
            idSolicitud: solicitud.id,
            fechaSolicitud: solicitud.fechaSolicitud,
            data: solicitud
          }
        }, logContext)

        logger.logOperation('CREATE_MEZCLA_modelo', 'completed', {
          ...logContext,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return resultado
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error
        throw new MezclaOperationError('CREATE', 'Error al registrar solicitud de mezcla', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async getAll ({ logContext, logger }) {
    try {
      logger.info('GET_ALL_MEZCLAS', logContext)

      const mezclas = await Solicitud.findAll({
        include: includeFull(),
        attributes: [
          'id', 'ranchoDestino', 'variedad', 'notaMezcla',
          'folio', 'temporada', 'cantidad', 'presentacion',
          'metodoAplicacion', 'descripcion', 'status',
          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'
        ]
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON()))

      logger.logOperation('GET_ALL_MEZCLAS', 'completed', {
        ...logContext,
        count: resultadosFormateados.length,
        duration: Date.now() - new Date(logContext.timestamp).getTime()
      })

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      logger.error(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener todas las mezclas', {
        context: logContext
      })
    }
  },

  async obtenerTablaMezclasId ({ id, usuario, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        if (!id || !usuario) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['id', 'usuario'],
            received: { id: !!id, usuario: !!usuario }
          })
        }

        const mezclas = await Solicitud.findAll({
          where: { id },
          include: includeMinimal(),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'folio',
            'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'imagenEntrega'
          ]
        })

        logger.logModelOperation('Solicitud', 'found', {
          solicitudId: id,
          count: mezclas.length
        })

        const resultadosFormateados = mezclas.map(m => {
          logger.debug('Procesando mezcla', {
            id: m.id,
            usuario: m.usuario?.nombre,
            centroCoste: m.centrocoste?.centroCoste
          })
          return formatMezclaId(m.toJSON())
        })

        logger.logOperation('GET_MEZCLA_BY_ID', 'completed', {
          ...logContext,
          count: resultadosFormateados.length,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al obtener mezcla por ID', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async delete ({ id, logContext, logger }) {
    logger.debug(id)

    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const solicitud = await Solicitud.findByPk(id, { transaction })

        if (!solicitud) {
          throw new ValidationError('Solicitud no encontrada', {
            required: ['idSolicitud'],
            received: { id }
          })
        }

        await solicitud.destroy({ transaction })

        logger.logOperation('DELETE_SOLICITUD', 'completed', {
          ...logContext,
          solicitudId: id,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return { message: 'Solicitud eliminada exitosamente', id }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new MezclaOperationError('DELETE', 'Error al eliminar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async duplicar ({ idSolicitud, data, idUsuario, logContext, logger, rol }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const solicitud = await Solicitud.findByPk(idSolicitud, { transaction })

        if (!solicitud) {
          throw new ValidationError('Solicitud no encontrada', {
            required: ['idSolicitud'],
            received: { idSolicitud }
          })
        }

        const solicitudDuplicada = await _crearSolicitudBase({
          data: solicitud.dataValues,
          idUsuario,
          rol,
          transaction
        })

        const Receta = await SolicitudProductos.findAll({ where: { id_solicitud: idSolicitud }, transaction })

        if (!Receta) {
          throw new ValidationError('Solicitud receta no encontrada', {
            required: ['idSolicitud'],
            received: { idSolicitud }
          })
        }

        await _procesarProductos({
          productos: Receta,
          idSolicitud: solicitudDuplicada.id,
          transaction
        })

        logger.logOperation('DUPLICATE_SOLICITUD', 'completed', {
          ...logContext,
          solicitudId: idSolicitud,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return { message: 'Solicitud duplicada exitosamente', idSolicitud: solicitudDuplicada.id }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new MezclaOperationError('DUPLICATE', 'Error al duplicar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async update ({ idSolicitud, data, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const solicitud = await Solicitud.findByPk(idSolicitud, { transaction })

        if (!solicitud) {
          throw new ValidationError('Solicitud no encontrada', {
            required: ['idSolicitud'],
            received: { idSolicitud }
          })
        }

        const allowedFields = [
          'descripcion', 'cantidad', 'presentacion', 'metodoAplicacion', 'folio',
          'notaMezcla', 'observaciones', 'temporada', 'idTipoAplicacion', 'idAplicacion',
          'convencional', 'intervalo', 'ranchoDestino', 'idCentroCoste', 'variedad'
        ]
        await solicitud.update(sanitizeFields(data, allowedFields), { transaction })

        logger.logOperation('UPDATE_SOLICITUD', 'completed', {
          ...logContext,
          solicitudId: idSolicitud,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return { message: 'Solicitud actualizada exitosamente', idSolicitud }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new MezclaOperationError('UPDATE', 'Error al actualizar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }
}
