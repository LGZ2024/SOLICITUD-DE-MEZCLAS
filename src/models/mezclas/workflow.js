import { DbHelper } from '../../utils/dbHelper.js'
import { Solicitud } from '../../schema/mezclas.js'
import {
  ValidationError,
  NotFoundError,
  DatabaseError,
  CustomError,
  MezclaOperationError
} from '../../utils/CustomError.js'
import { RANCHOS_CONFIRMACION } from '../../config/ranchRules.js'
import {
  _validarDatos,
  _ejecutarTransaccion,
  _buscarSolicitud,
  _actualizarSolicitud,
  _procesarSolicitud
} from './helpers.js'

export const workflowMethods = {
  async cerrarSolicitud ({ imagen, idSolicitud, idUsuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('CERRAR_SOLICITUD_modelo', 'started', logContext)
        const resultado = await _ejecutarTransaccion('CERRAR_SOLICITUD', async (transaction) => {
          const solicitud = await _buscarSolicitud({
            id: idSolicitud,
            transaction
          })

          const imagenPath = `/uploads/fotos_mezclas/${imagen.filename}`
          const { solicitudActualizada } = await _actualizarSolicitud({
            solicitud,
            data: {
              imagenPath,
              fecha: new Date()
            },
            idUsuario,
            transaction,
            logContext
          })

          return {
            message: 'Solicitud cerrada correctamente',
            status: solicitudActualizada.status,
            idUsuarioSolicita: solicitudActualizada.idUsuarioSolicita,
            id: solicitudActualizada.id
          }
        }, logContext, transaction)

        logger.logOperation('CERRAR_SOLICITUD', 'completed', {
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
        throw new MezclaOperationError('CLOSE', 'Error al cerrar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async validacion ({ data, idUsuario, user, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        _validarDatos({ data, idUsuario }, ['data', 'idUsuario'])
        const resultados = await Promise.all(data.map(async (estado) => {
          try {
            return await _procesarSolicitud({
              estado,
              idUsuario,
              user,
              transaction,
              logger,
              logContext
            })
          } catch (error) {
            logger.error('Error procesando solicitud individual', {
              ...logContext,
              solicitudId: estado.id_solicitud,
              error: error.message
            })
            throw error
          }
        }))

        logger.info('Validación de solicitudes completada', {
          ...logContext,
          resultadosCount: resultados.length
        })

        return {
          message: 'Solicitudes confirmadas correctamente',
          resultados
        }
      } catch (error) {
        logger.error('Error en validación de solicitudes', {
          ...logContext,
          error: error.message,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error
        throw new DatabaseError('Error al validar solicitudes', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async validaciones ({ idSolicitud, data, user, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        _validarDatos({ idSolicitud, data }, ['idSolicitud', 'data'])
        logger.info('Iniciando validación de solicitudes', {
          ...logContext,
          solicitudesCount: data.length
        })

        const solicitud = await Solicitud.findByPk(idSolicitud)
        if (!solicitud) {
          throw new NotFoundError(`Solicitud ${idSolicitud} no encontrada`)
        }

        const updateData = {
          fechaAplicacion: data.fechaAplicacion,
          fechaSolicitud: new Date(),
          convencional: data.convencional,
          intervalo: data.intervalo ? data.intervalo : solicitud.intervalo
        }

        if (data.idAlmacen) {
          updateData.idAlmacen = data.idAlmacen
        }

        if (RANCHOS_CONFIRMACION.includes(data.ranchoDestino)) {
          if (user.rol === 'adminMezclador') {
            await solicitud.update({
              ...updateData,
              status: 'Pendiente'
            }, { transaction })
          } else {
            await solicitud.update({
              ...updateData,
              status: 'Confirmacion'
            }, { transaction })
          }
        } else {
          await solicitud.update({
            ...updateData,
            status: 'Pendiente'
          }, { transaction })
        }

        logger.info('Validación de solicitudes completada', {
          ...logContext,
          solicitudId: idSolicitud,
          validacion: solicitud.validacion
        })

        return {
          message: 'Solicitud validada correctamente',
          status: solicitud.status,
          solicitud
        }
      } catch (error) {
        logger.error('Error en validación de solicitudes', {
          ...logContext,
          error: error.message,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al validar solicitudes', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async cancelar ({ idSolicitud, data, idUsuario, logContext, logger, rol }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        if (!idSolicitud || !data || !idUsuario) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['idSolicitud', 'data', 'idUsuario'],
            received: { idSolicitud, data: !!data, idUsuario }
          })
        }

        try {
          const solicitud = await Solicitud.findByPk(idSolicitud)

          if (!solicitud) {
            throw new NotFoundError(`Solicitud ${idSolicitud} no encontrada`)
          }

          solicitud.status = 'Cancelada'
          solicitud.idUsuarioValida = idUsuario || solicitud.idUsuarioValida
          solicitud.motivoCancelacion = data.motivo || solicitud.motivoCancelacion

          await solicitud.save({ transaction })

          logger.logOperation('CANCELAR_MEZCLA completed', {
            ...logContext,
            duration: Date.now() - new Date(logContext.timestamp).getTime()
          })

          return {
            message: 'Solicitud cancelada correctamente',
            solicitudId: solicitud.id,
            idUsuarioSolicita: solicitud.idUsuarioSolicita,
            empresa: solicitud.empresa,
            ranchoDestino: solicitud.ranchoDestino,
            motivo: data.motivo || solicitud.motivoCancelacion
          }
        } catch (error) {
          logger.logDBTransaction('CANCELAR_MEZCLA', 'rolled_back', {
            error: error.message,
            correlationId: logContext.correlationId || logger.generateCorrelationId()
          })

          throw error
        }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        throw new DatabaseError('Error al cancelar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async mezclaConfirmar ({ idSolicitud, data, usuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('CONFIRMAR_MEZCLA_modelo', 'started', logContext)

        if (!idSolicitud || !data) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['idSolicitud', 'data'],
            received: { idSolicitud, data: !!data }
          })
        }

        try {
          const solicitud = await Solicitud.findByPk(idSolicitud)

          if (!solicitud) {
            throw new NotFoundError(`Solicitud ${idSolicitud} no encontrada`)
          }

          const cambios = {
            status: 'Pendiente',
            ...(data.comentarios && { comentarios: data.comentarios }),
            ...(data.fechaSolicitud && { fechaSolicitud: data.fechaSolicitud }),
            ...(data.empresa && { empresa: data.empresa }),
            ...(data.ranchoDestino && { ranchoDestino: data.ranchoDestino }),
            ...(data.descripcion && { descripcion: data.descripcion }),
            ...(data.folio && { folio: data.folio }),
            ...(data.temporada && { temporada: data.temporada }),
            ...(data.cantidad && { cantidad: data.cantidad }),
            ...(data.presentacion && { presentacion: data.presentacion }),
            ...(data.metodoAplicacion && { metodoAplicacion: data.metodoAplicacion })
          }

          Object.assign(solicitud, cambios)

          await solicitud.save({ transaction })

          logger.logModelOperation('Solicitud', 'updated', {
            solicitudId: solicitud.id,
            cambios
          })

          logger.logOperation('CONFIRMAR_MEZCLA_modelo', 'completed', {
            ...logContext,
            duration: Date.now() - new Date(logContext.timestamp).getTime()
          })

          return {
            message: 'Solicitud actualizada correctamente',
            solicitudId: solicitud.id,
            idUsuarioValida: solicitud.idUsuarioValida,
            folio: solicitud.folio,
            cantidad: solicitud.cantidad,
            presentacion: solicitud.presentacion,
            metodoAplicacion: solicitud.metodoAplicacion,
            motivo: solicitud.motivoCancelacion,
            comentario: solicitud.comentario
          }
        } catch (error) {
          logger.logDBTransaction('CONFIRMAR_MEZCLA_modelo', 'rolled_back', {
            error: error.message,
            correlationId: logContext.correlationId || logger.generateCorrelationId()
          })

          throw error
        }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al confirmar mezcla', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async estadoProceso ({ id, data, usuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        if (!id || !data) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['id', 'data'],
            received: { id, data: !!data }
          })
        }

        try {
          const solicitud = await Solicitud.findByPk(id)

          if (!solicitud) {
            throw new NotFoundError(`Solicitud con ID ${id} no encontrada`, {
              solicitudId: id
            })
          }

          const cambios = {
            ...(data.notaMezcla && { notaMezcla: data.notaMezcla }),
            ...(data.status && { status: data.status || 'Proceso' })
          }

          logger.debug(cambios)

          Object.assign(solicitud, cambios)

          await solicitud.save({ transaction })

          return {
            message: 'Solicitud actualizada correctamente',
            idUsuarioSolicita: solicitud.idUsuarioSolicita
          }
        } catch (error) {
          logger.logDBTransaction('ACTUALIZAR_ESTADO', 'rolled_back', {
            error: error.message,
            correlationId: logContext.correlationId || logger.generateCorrelationId()
          })

          throw error
        }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al actualizar estado de solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async mensajeSolicita ({ id, mensajes, idUsuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('MENSAJE_SOLICITUD', 'started', logContext)

        if (!id || !mensajes || !idUsuario) {
          throw new ValidationError('Datos requeridos no proporcionados', {
            required: ['id', 'mensajes', 'idUsuario'],
            received: { id, mensajes: !!mensajes, idUsuario }
          })
        }

        try {
          logger.logDBTransaction('MENSAJE_SOLICITUD', 'started', {
            solicitudId: id,
            correlationId: logContext.correlationId || logger.generateCorrelationId()
          })

          const solicitud = await Solicitud.findByPk(id)

          if (!solicitud) {
            throw new NotFoundError(`Solicitud con ID ${id} no encontrada`, {
              solicitudId: id
            })
          }

          logger.logModelOperation('Solicitud', 'found', {
            solicitudId: solicitud.id,
            mensajeAnterior: solicitud.respuestaSolicitud
          })

          solicitud.respuestaSolicitud = mensajes

          await solicitud.save({ transaction })

          logger.logModelOperation('Solicitud', 'updated', {
            solicitudId: solicitud.id,
            nuevoMensaje: mensajes
          })

          logger.logOperation('MENSAJE_SOLICITUD', 'completed', {
            ...logContext,
            duration: Date.now() - new Date(logContext.timestamp).getTime()
          })

          return {
            message: 'Notificación guardada correctamente',
            solicitudId: id
          }
        } catch (error) {
          await transaction.rollback()

          logger.logDBTransaction('MENSAJE_SOLICITUD', 'rolled_back', {
            error: error.message,
            correlationId: logContext.correlationId || logger.generateCorrelationId()
          })

          throw error
        }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al guardar mensaje de solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async programacion ({ idSolicitud, data, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('PROGRAM_MEZCLA_modelo', 'started', logContext)

        const resultado = await _ejecutarTransaccion('PROGRAM_MEZCLA', async () => {
          const solicitud = await _buscarSolicitud({
            id: idSolicitud,
            transaction
          })

          solicitud.fechaProgramacion = data.fechaProgramacion

          if (data.fechaProgramacion) {
            const _d = new Date(data.fechaProgramacion)
            if (!isNaN(_d.getTime())) solicitud.fechaProgramadaValidacion = _d
          }

          if (data.fechaAplicacion) {
            const _d = new Date(`${data.fechaAplicacion}T00:00:00`)
            if (!isNaN(_d.getTime())) solicitud.fechaProgramadaValidacion = _d
          }

          solicitud.convencional = data.convencional

          if (data.intervalo) {
            solicitud.intervalo = data.intervalo
          }

          if (data.idAlmacen) {
            solicitud.idAlmacen = data.idAlmacen
          }

          const solicitudActualizada = await solicitud.save({ transaction })

          return {
            message: 'Solicitud programada correctamente',
            status: solicitudActualizada.status,
            idUsuarioSolicita: solicitudActualizada.idUsuarioSolicita,
            id: solicitudActualizada.id
          }
        }, logContext)

        logger.logOperation('PROGRAM_MEZCLA', 'completed', {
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

        throw new MezclaOperationError('PROGRAM', 'Error al programar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  },

  async revalidacion ({ idSolicitud, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('REVALIDATE_MEZCLA_modelo', 'started', logContext)

        const resultado = await _ejecutarTransaccion('REVALIDATE_MEZCLA', async () => {
          const solicitud = await _buscarSolicitud({
            id: idSolicitud,
            transaction
          })

          solicitud.status = 'Validacion'

          const solicitudActualizada = await solicitud.save({ transaction })

          return {
            message: 'Solicitud revalidada correctamente',
            status: solicitudActualizada.status,
            id: solicitudActualizada.id
          }
        }, logContext)

        logger.logOperation('REVALIDATE_MEZCLA', 'completed', {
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

        throw new MezclaOperationError('REVALIDATE', 'Error al revalidar solicitud', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }
}
