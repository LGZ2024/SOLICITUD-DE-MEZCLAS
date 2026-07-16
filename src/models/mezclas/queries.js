import { DbHelper } from '../../utils/dbHelper.js'
import logger from '../../utils/logger.js'
import { Solicitud } from '../../schema/mezclas.js'
import { includeFull, includeMinimal } from '../mezclas.includes.js'
import { formatMezcla, formatMezclaStatus, formatMezclaOne } from '../mezclas.formatters.js'
import {
  ValidationError,
  NotFoundError,
  CustomError,
  DatabaseError,
  MezclaOperationError
} from '../../utils/CustomError.js'
import { Op } from 'sequelize'
import sequelize from '../../db/db.js'
import { EMPRESAS_MICHOACAN } from '../../config/ranchRules.js'
import {
  _validarDatos,
  _ejecutarTransaccion,
  _ejecutarConsulta
} from './helpers.js'

export const queryMethods = {
  async obtenerStatusId ({ where, attributes, idUsuario, logContext, logger }) {
    return await DbHelper.executeQuery(async (sequelize) => {
      try {
        const resultado = await _ejecutarTransaccion('GET_MEZCLAS_STATUS_ID', async () => {
          let mezclasAdmin = []
          const mezclas = await Solicitud.findAll({
            where,
            include: includeFull(true, true),
            attributes
          })

          if (logContext.rol === 'adminMezclador') {
            logger.info('obteniendo solicitudes del admin mezclador', {
              logContext
            })
            mezclasAdmin = await Solicitud.findAll({
              where: {
                status: where.status,
                idUsuarioSolicita: idUsuario
              },
              include: includeFull(true, true),
              attributes,
              order: [['id', 'DESC']]
            })

            logger.info('Mezclas admin', {
              mezclasAdmin
            })
          }

          if (mezclasAdmin.length > 0) {
            mezclas.push(...mezclasAdmin)
          }

          const resultadosFormateados = mezclas.map(m => formatMezclaStatus(m.toJSON()))
          const resultadosUnicos = resultadosFormateados.filter((item, index, self) =>
            index === self.findIndex(t => t.id === item.id)
          )

          return {
            message: 'Mezclas obtenidas correctamente',
            data: resultadosUnicos
          }
        }, logContext)
        logger.logOperation('GET_MEZCLAS_STATUS_ID_modelo', 'completed', {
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
        throw new MezclaOperationError('GET_MEZCLAS_STATUS_ID', 'Error al obtener mezclas por status', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async obtenerMezclasMichoacan () {
    const logContext = {
      operation: 'GET_MEZCLAS_MICHOACAN',
      correlationId: logger.generateCorrelationId(),
      timestamp: new Date().toISOString()
    }

    try {
      logger.logOperation('GET_MEZCLAS_MICHOACAN', 'started', logContext)

      const mezclas = await Solicitud.findAll({
        where: {
          empresa: {
            [Op.or]: EMPRESAS_MICHOACAN
          }
        },
        include: includeFull(),
        attributes: [
          'id', 'ranchoDestino', 'variedad', 'notaMezcla',
          'folio', 'temporada', 'cantidad', 'presentacion',
          'metodoAplicacion', 'descripcion', 'status',
          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'
        ]
      })

      logger.logOperation('Solicitud', 'found', {
        count: mezclas.length,
        empresas: EMPRESAS_MICHOACAN
      })

      logger.logModelOperation('Solicitud', 'found', {
        count: mezclas.length,
        empresas: EMPRESAS_MICHOACAN
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON()))

      logger.logOperation('GET_MEZCLAS_MICHOACAN', 'completed', {
        ...logContext,
        count: resultadosFormateados.length,
        duration: Date.now() - new Date(logContext.timestamp).getTime()
      })

      return {
        message: 'Mezclas obtenidas correctamente',
        data: Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      }
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener mezclas de Michoacán', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async obtenerTablaMezclasEmpresa ({ status, empresa, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      return _ejecutarConsulta('GET_MEZCLAS_EMPRESA', async () => {
        _validarDatos({ status, empresa }, ['status', 'empresa'])

        const mezclas = await Solicitud.findAll({
          where: {
            empresa,
            status
          },
          include: includeFull(true, false),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega',
            'respuestaSolicitud', 'idAplicacion', 'idTipoAplicacion', 'convencional', 'intervalo'
          ]
        })
        logger.logModelOperation('Solicitud', 'found', {
          count: mezclas.length,
          empresa,
          status
        })
        const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), {
          tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',
          aplicacion: m.aplicacione || 'Aplicacion no encontrada',
          idAplicacion: m.idAplicacion,
          idTipoAplicacion: m.idTipoAplicacion,
          convencional: m.convencional,
          intervalo: m.intervalo,
          respuestaSolicitud: m.respuestaSolicitud
        }))
        logger.debug('resultadosFormateados:', resultadosFormateados[131])
        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      }, logContext)
    })
  },

  async obtenerTablaMezclasValidados ({ status, empresa, logContext, logger }) {
    if (!status || !empresa) {
      throw new ValidationError('Datos requeridos no proporcionados', {
        required: ['status', 'empresa'],
        received: { status, empresa }
      })
    }

    try {
      logger.info('Iniciando consulta de tablas de mezclas validadas', {
        status,
        empresa
      })

      const mezclas = await Solicitud.findAll({
        where: {
          empresa,
          status
        },
        include: includeFull(),
        attributes: [
          'id',
          'ranchoDestino',
          'variedad',
          'notaMezcla',
          'folio',
          'temporada',
          'cantidad',
          'presentacion',
          'metodoAplicacion',
          'descripcion',
          'status',
          'empresa',
          'fechaSolicitud',
          'fechaAplicacion',
          'imagenEntrega',
          'fechaEntrega',
          'respuestaSolicitud'
        ]
      })

      logger.debug('Mezclas encontradas', {
        count: mezclas.length,
        empresa,
        status
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))

      logger.info('Consulta completada exitosamente', {
        resultados: resultadosFormateados.length,
        empresa,
        status
      })

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      logger.error('Error al obtener mezclas por empresa', {
        error: error.message,
        stack: error.stack,
        params: { empresa, status }
      })

      if (error instanceof CustomError) {
        throw error
      }

      throw new DatabaseError('Error al obtener las mezclas', {
        originalError: error.message,
        context: {
          empresa,
          status
        }
      })
    }
  },

  async obtenerTablaMezclasValidadosMichoacan ({ status, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        logger.logOperation('GET_MEZCLAS_VALIDADAS_MICHOACAN', 'started', logContext)

        if (!status) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['status'],
            received: { status }
          })
        }

        const mezclas = await Solicitud.findAll({
          where: {
            empresa: {
              [Op.or]: EMPRESAS_MICHOACAN
            },
            status
          },
          include: includeMinimal(),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'imagenEntrega',
            'fechaEntrega', 'respuestaSolicitud'
          ]
        })

        logger.logModelOperation('Solicitud', 'found', {
          count: mezclas.length,
          empresas: EMPRESAS_MICHOACAN
        })

        const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))

        logger.logOperation('GET_MEZCLAS_VALIDADAS_MICHOACAN', 'completed', {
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

        throw new DatabaseError('Error al obtener mezclas validadas de Michoacán', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async obtenerTablaMezclasRancho ({ status, ranchoDestino, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        logger.logOperation('GET_MEZCLAS_RANCHO_modelo', 'started', logContext)

        if (!status || !ranchoDestino) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['status', 'ranchoDestino'],
            received: { status, ranchoDestino }
          })
        }

        const mezclas = await Solicitud.findAll({
          where: {
            ranchoDestino,
            status
          },
          include: includeFull(true, false),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega',
            'fechaEntrega', 'respuestaSolicitud', 'convencional', 'intervalo'
          ]
        })

        logger.logModelOperation('Solicitud', 'found', {
          count: mezclas.length,
          ranchoDestino,
          status
        })

        const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), {
          aplicacion: m.aplicacione || 'Aplicacion no encontrada',
          convencional: m.convencional,
          intervalo: m.intervalo
        }))

        logger.logOperation('GET_MEZCLAS_RANCHO', 'completed', {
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

        throw new DatabaseError('Error al obtener mezclas por rancho', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async obtenerTablaMezclasAll ({ status, rol, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        if (rol !== 'master') throw new ValidationError('Rol no autorizado')

        if (!status) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['status'],
            received: { status }
          })
        }

        const mezclas = await Solicitud.findAll({
          where: {
            status
          },
          include: includeFull(true, false),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'imagenEntrega',
            'fechaEntrega', 'respuestaSolicitud', 'intervalo', 'convencional'
          ]
        })

        const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), {
          aplicacion: m.aplicacione || 'Aplicacion no encontrada',
          convencional: m.convencional,
          intervalo: m.intervalo
        }))

        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al obtener mezclas por rancho', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async obtenerTablaMezclasUsuario ({ status, idUsuarioSolicita, logContext, logger: loggerParam }) {
    let mezclas = []

    try {
      if (!status || !idUsuarioSolicita) {
        throw new ValidationError('Datos requeridos no proporcionados', {
          required: ['status', 'idUsuarioSolicita'],
          received: { status, idUsuarioSolicita }
        })
      }

      mezclas = await Solicitud.findAll({
        where: {
          idUsuarioSolicita,
          status
        },
        include: includeFull(true, true),
        attributes: [
          'id', 'ranchoDestino', 'variedad', 'notaMezcla',
          'folio', 'temporada', 'cantidad', 'presentacion',
          'metodoAplicacion', 'descripcion', 'status',
          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega',
          'respuestaSolicitud', 'respuestaMezclador', 'convencional', 'intervalo'
        ]
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), {
        respuestaMezclador: m.respuestaMezclador,
        fechaProgramadaValidacion: m.fechaProgramadaValidacion,
        convencional: m.convencional,
        intervalo: m.intervalo
      }))

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener mezclas de usuario', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async obtenerTablaMezclasCancelada ({ idUsuario, confirmacion, rol, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      let mezclas

      try {
        if (!idUsuario || !rol) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['idUsuario', 'rol'],
            received: { idUsuario, rol }
          })
        }

        const queryConfig = {
          include: includeFull(true, true),
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'imagenEntrega', 'fechaEntrega',
            'respuestaSolicitud', 'respuestaMezclador', 'motivoCancelacion',
            'fechaAplicacion', 'confirmacion'
          ]
        }
        if (rol !== 'master') {
          queryConfig.where = { confirmacion }

          if (rol === 'adminMezclador') {
            queryConfig.where.idUsuarioValida = idUsuario
          } else if (rol === 'solicita' || rol === 'solicita2') {
            queryConfig.where.idUsuarioSolicita = idUsuario
          } else if (rol !== 'master' && rol !== 'administrativo') {
            queryConfig.where.idUsuarioSolicita = idUsuario
          } else {
            throw new ValidationError('Rol no válido')
          }
        }

        mezclas = await Solicitud.findAll(queryConfig)

        const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), {
          motivoCancelacion: m.motivoCancelacion,
          confirmacion: m.confirmacion,
          tipoAplicacion: `${m.idTipoAplicacion} - ${m.tipo_aplicacion?.nombre}`,
          aplicacion: m.aplicacione?.aplicacion || 'Aplicacion no encontrada',
          idAplicacion: m.idAplicacion,
          idTipoAplicacion: m.idTipoAplicacion
        }))

        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al obtener mezclas canceladas', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async obtenerTablaMezclasJalisco ({ status, confirmacion }) {
    const logContext = {
      operation: 'GET_MEZCLAS_JALISCO',
      correlationId: logger.generateCorrelationId(),
      status,
      confirmacion,
      timestamp: new Date().toISOString()
    }

    try {
      logger.logOperation('GET_MEZCLAS_JALISCO', 'started', logContext)

      if (!status) {
        throw new ValidationError('Datos requeridos no proporcionados', {
          required: ['status'],
          received: { status }
        })
      }

      const mezclas = await Solicitud.findAll({
        where: {
          ranchoDestino: {
            [Op.or]: ['', 'La Loma', 'Zapote', 'Ojo de Agua']
          },
          status,
          confirmacion
        },
        include: includeMinimal(),
        attributes: [
          'id',
          'ranchoDestino',
          'variedad',
          'notaMezcla',
          'folio',
          'temporada',
          'cantidad',
          'presentacion',
          'metodoAplicacion',
          'descripcion',
          'status',
          'empresa',
          'fechaSolicitud',
          'imagenEntrega',
          'fechaEntrega',
          'respuestaSolicitud'
        ]
      })

      logger.logModelOperation('Solicitud', 'found', {
        count: mezclas.length,
        ranchos: ['La Loma', 'Zapote', 'Ojo de Agua']
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON(), { respuestaSolicitud: m.respuestaSolicitud }))

      logger.logOperation('GET_MEZCLAS_JALISCO', 'completed', {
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

      throw new DatabaseError('Error al obtener mezclas de Jalisco', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async obtenerPorcentajes ({ id }) {
    const logContext = {
      operation: 'GET_PORCENTAJES',
      correlationId: logger.generateCorrelationId(),
      solicitudId: id,
      timestamp: new Date().toISOString()
    }

    try {
      if (!id) {
        throw new ValidationError('ID es requerido', {
          required: ['id'],
          received: { id }
        })
      }

      const mezclas = await Solicitud.findAll({
        where: { id },
        attributes: ['porcentajes', 'variedad']
      })

      if (mezclas.length === 0) {
        throw new NotFoundError('No se encontraron mezclas', {
          solicitudId: id
        })
      }

      return Array.isArray(mezclas) ? mezclas : []
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener porcentajes', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async obtenerDatosSolicitud ({ id }) {
    const logContext = {
      operation: 'GET_DATOS_SOLICITUD',
      correlationId: logger.generateCorrelationId(),
      solicitudId: id,
      timestamp: new Date().toISOString()
    }

    try {
      if (!id) {
        throw new ValidationError('ID es requerido', {
          required: ['id'],
          received: { id }
        })
      }

      const mezclas = await Solicitud.findAll({
        where: { id },
        attributes: [
          'cantidad',
          'presentacion',
          'metodoAplicacion',
          'descripcion'
        ]
      })

      return Array.isArray(mezclas) ? mezclas : []
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener datos de solicitud', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async getOneSolicita ({ id, idSolicita }) {
    const logContext = {
      operation: 'GET_ONE_SOLICITA',
      correlationId: logger.generateCorrelationId(),
      solicitudId: id,
      userId: idSolicita,
      timestamp: new Date().toISOString()
    }

    try {
      logger.logOperation('GET_ONE_SOLICITA', 'started', logContext)

      if (!id || !idSolicita) {
        throw new ValidationError('Datos requeridos no proporcionados', {
          required: ['id', 'idSolicita'],
          received: { id, idSolicita }
        })
      }

      const solicitud = await Solicitud.findOne({
        where: {
          id,
          idUsuarioSolicita: idSolicita
        },
        attributes: [
          'idUsuarioMezcla',
          'respuestaMezclador'
        ]
      })

      logger.logModelOperation('Solicitud', 'found', {
        solicitudId: id,
        encontrado: !!solicitud
      })

      if (!solicitud) {
        throw new NotFoundError('No se encontraron respuestas del mezclador', {
          solicitudId: id,
          idSolicita
        })
      }

      logger.logOperation('GET_ONE_SOLICITA', 'completed', {
        ...logContext,
        duration: Date.now() - new Date(logContext.timestamp).getTime()
      })

      return solicitud
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener respuesta del mezclador', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async getOneMezclador ({ id, idSolicita }) {
    const logContext = {
      operation: 'GET_ONE_MEZCLADOR',
      correlationId: logger.generateCorrelationId(),
      solicitudId: id,
      mezcladorId: idSolicita,
      timestamp: new Date().toISOString()
    }

    try {
      logger.logOperation('GET_ONE_MEZCLADOR', 'started', logContext)

      if (!id || !idSolicita) {
        throw new ValidationError('Datos requeridos no proporcionados', {
          required: ['id', 'idSolicita'],
          received: { id, idSolicita }
        })
      }

      const solicitud = await Solicitud.findOne({
        where: {
          id,
          idUsuarioMezcla: idSolicita
        },
        include: includeMinimal(),
        attributes: [
          'id',
          'folio',
          'ranchoDestino',
          'variedad',
          'temporada',
          'cantidad',
          'presentacion',
          'metodoAplicacion',
          'descripcion',
          'empresa',
          'fechaSolicitud',
          'respuestaSolicitud',
          'respuestaMezclador'
        ]
      })

      logger.logModelOperation('Solicitud', 'found', {
        solicitudId: id,
        encontrado: !!solicitud
      })

      if (!solicitud) {
        throw new NotFoundError('No se encontró la mezcla especificada', {
          solicitudId: id,
          mezcladorId: idSolicita
        })
      }

      const resultadoFormateado = formatMezclaOne(solicitud)

      logger.logOperation('GET_ONE_MEZCLADOR', 'completed', {
        ...logContext,
        duration: Date.now() - new Date(logContext.timestamp).getTime()
      })

      return {
        message: 'Mezcla obtenida correctamente',
        data: resultadoFormateado
      }
    } catch (error) {
      logger.logError(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener mezcla', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async getAllGeneral ({ status, confirmacion, idUsuario, logger, logContext }) {
    try {
      if (!status || !confirmacion) {
        throw new ValidationError('Datos requeridos no proporcionados', {
          required: ['status', 'confirmacion'],
          received: { status, confirmacion }
        })
      }

      const mezclas = await Solicitud.findAll({
        where: { status, confirmacion },
        include: includeFull(),
        attributes: [
          'id', 'ranchoDestino', 'variedad', 'notaMezcla',
          'folio', 'temporada', 'cantidad', 'presentacion',
          'metodoAplicacion', 'descripcion', 'status',
          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'
        ]
      })

      const resultadosFormateados = mezclas.map(m => formatMezcla(m.toJSON()))

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      logger.error(error, {
        ...logContext,
        stack: error.stack
      })

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener mezclas generales', {
        originalError: error.message,
        context: logContext
      })
    }
  },

  async catalogoSolicitudes ({ logContext, logger, rol }) {
    return await DbHelper.executeQuery(async () => {
      try {
        const catalogo = {}
        const data = await sequelize.query(
          'SELECT `usuario`, `empresa`, `rancho`, `temporada`, `centroCoste` FROM `total_precio_cantidad_solicitud` WHERE 1 GROUP BY `usuario`, `empresa`, `rancho`, `temporada`, `centroCoste`',
          { type: sequelize.QueryTypes.SELECT }
        )

        if (rol === 'adminMezclador') {
          const usuarioAdm = data.filter((item) => item.usuario === logContext.username)
          const usuariosEM = data.filter((item) => item.usuario && item.empresa === logContext.empresa)
          const usuarios = [...new Set([...usuarioAdm, ...usuariosEM].map((item) => item.usuario))]
          catalogo.usuarios = usuarios

          const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
          const empresaAdm = data.filter((item) => item.empresa && item.usuario === logContext.username)
          const empresasUnicas = [...new Set([...empresas, ...empresaAdm.map((item) => item.empresa)])]
          catalogo.empresas = empresasUnicas

          const ranchoEmpresa = data.filter((item) => item.rancho && item.empresa === logContext.empresa)
          const ranchosAdm = data.filter((item) => item.rancho && item.usuario === logContext.username)
          const ranchos = [...new Set([...ranchoEmpresa, ...ranchosAdm].map((item) => item.rancho))]
          catalogo.ranchos = ranchos

          const centrosCoste = data.filter((item) => item.centroCoste && item.empresa === logContext.empresa).map((item) => item.centroCoste)
          const centrosCosteadm = data.filter((item) => item.centroCoste && item.usuario === logContext.username).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set([...centrosCoste, ...centrosCosteadm])]
        } else if (rol === 'administrativo') {
          if (logContext.empresa) {
            const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
            catalogo.empresas = [...new Set(empresas)]
            const ranchos = data.filter((item) => item.rancho && item.empresa === logContext.empresa).map((item) => item.rancho)
            catalogo.ranchos = [...new Set(ranchos)]
            const centrosCosteFilter = data.filter((item) => item.centroCoste && item.empresa === logContext.empresa).map((item) => item.centroCoste)
            catalogo.centrosCoste = [...new Set(centrosCosteFilter)]
            const usuarios = data.filter((item) => item.usuario && item.empresa === logContext.empresa)
            catalogo.usuarios = usuarios
          } else if (logContext.rancho && logContext.rancho !== 'General') {
            const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
            catalogo.empresas = [...new Set(empresas)]
            const ranchos = data.filter((item) => item.rancho === logContext.rancho).map((item) => item.rancho)
            catalogo.ranchos = [...new Set(ranchos)]
            const centrosCoste = data.filter((item) => item.centroCoste && item.rancho === logContext.rancho).map((item) => item.centroCoste)
            catalogo.centrosCoste = [...new Set(centrosCoste)]
            const usuarios = data.filter((item) => item.usuario && item.rancho === logContext.rancho).map((item) => item.usuario)
            catalogo.usuarios = [...new Set(usuarios)]
          }
          const empresas = data.map((item) => item.empresa)
          catalogo.empresas = [...new Set(empresas)]
          const rancho = data.filter((item) => item.rancho).map((item) => item.rancho)
          catalogo.ranchos = [...new Set(rancho)]
          const centrosCoste = data.filter((item) => item.centroCoste).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set(centrosCoste)]
          const usuarios = data.map((item) => item.usuario)
          catalogo.usuarios = [...new Set(usuarios)]
        } else {
          const empresas = data.map((item) => item.empresa)
          catalogo.empresas = [...new Set(empresas)]
          const rancho = data.filter((item) => item.rancho).map((item) => item.rancho)
          catalogo.ranchos = [...new Set(rancho)]
          const centrosCoste = data.filter((item) => item.centroCoste).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set(centrosCoste)]
          const usuarios = data.map((item) => item.usuario)
          catalogo.usuarios = [...new Set(usuarios)]
        }
        const temporadas = [...new Set(data.map((item) => item.temporada))]
        catalogo.temporadas = temporadas

        logger.debug(catalogo)
        return catalogo
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new MezclaOperationError('CATALOGO', 'Error al obtener catalogo de mezclas', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }
}
