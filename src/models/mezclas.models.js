// Modelos de Base de Datos

import { Solicitud } from '../schema/mezclas.js'

import { SolicitudProductos } from '../schema/solicitud_receta.js'

import { Usuario } from '../schema/usuarios.js'

import { Centrocoste } from '../schema/centro.js'

import { Aplicaciones } from '../schema/aplicaciones.js'

import { TipoAplicacion } from '../schema/tipo_aplicacion.js'

// Configuraciones

import { enviarCorreo } from '../config/smtp.js'

import { PushService } from '../services/push.service.js'

// Modelos de Negocio

import { CentroCosteModel } from '../models/centro.models.js'

import { UsuarioModel } from '../models/usuario.models.js'

// Utilidades

import { format } from 'date-fns'

import { DbHelper } from '../utils/dbHelper.js'

import logger from '../utils/logger.js'

import {

  ValidationError,

  NotFoundError,

  DatabaseError,

  CustomError,

  MezclaOperationError

} from '../utils/CustomError.js'

import { Op } from 'sequelize'
import sequelize from '../db/db.js'
export class MezclaModel {
  // Métodos auxiliares de validación

  static #validarDatos (datos = {}, camposRequeridos = []) {
    const errores = []

    const recibidos = {}

    camposRequeridos.forEach(campo => {
      if (!datos[campo]) {
        errores.push(`El campo ${campo} es requerido`)
      }

      recibidos[campo] = !!datos[campo]
    })

    if (errores.length > 0) {
      throw new ValidationError('Datos requeridos no proporcionados', {

        errores,

        recibidos

      })
    }
  }

  static async #ejecutarTransaccion (operacion, callback, logContext, transaction) {
    try {
      const resultado = await callback(transaction)

      return resultado
    } catch (error) {
      logger.logDBTransaction(operacion, 'rolled_back', {

        error: error.message,

        correlationId: logContext.correlationId

      })

      throw error
    }
  }

  // funciones privadas

  static async create ({ data, idUsuario, rol, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logModelOperation('CREATE_MEZCLA_modelo', 'started', logContext)

        this.#validarDatos(data, ['empresaPertece', 'rancho', 'centroCoste', 'productos'])

        const resultado = await this.#ejecutarTransaccion('CREATE_MEZCLA', async () => {
          const { variedad, porcentajes } = await this.#procesarVariedades({
            data,
            transaction
          })

          const solicitud = await this.#crearSolicitudBase({
            data,
            variedad,
            porcentajes,
            idUsuario,
            rol,
            transaction
          })

          // Validar que la solicitud se creó correctamente y tiene ID
          if (!solicitud || !solicitud.id) {
            throw new Error('Error al crear la solicitud: no se generó ID')
          }

          if (data.productos?.length) {
            await this.#procesarProductos({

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
  }

  static async obtenerStatusId ({ where, attributes, idUsuario, logContext, logger }) {
    return await DbHelper.executeQuery(async (sequelize) => {
      try {
        const resultado = await this.#ejecutarTransaccion('GET_MEZCLAS_STATUS_ID', async () => {
          let mezclasAdmin = []
          const mezclas = await Solicitud.findAll({
            where,
            include: [
              {
                model: Usuario,
                attributes: ['nombre']
              },
              {
                model: Centrocoste,
                attributes: ['centroCoste']
              },
              {
                model: Aplicaciones,
                attributes: ['id', 'aplicacion']
              },
              {
                model: TipoAplicacion,
                attributes: ['id', 'nombre'],
                as: 'tipo_aplicacion'
              }

            ],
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
              include: [
                {
                  model: Usuario,
                  attributes: ['nombre']
                },
                {
                  model: Centrocoste,
                  attributes: ['centroCoste']
                },
                {
                  model: Aplicaciones,
                  attributes: ['id', 'aplicacion']
                },
                {
                  model: TipoAplicacion,
                  attributes: ['id', 'nombre'],
                  as: 'tipo_aplicacion'
                }

              ],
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

          const resultadosFormateados = mezclas.map(mezcla => {
            const m = mezcla.toJSON()

            return {

              id: m.id,

              usuario: m.usuario?.nombre || 'Usuario no encontrado',

              fechaSolicitud: m.fechaSolicitud,

              fechaAplicacion: m.fechaAplicacion,

              ranchoDestino: m.ranchoDestino,

              notaMezcla: m.notaMezcla,

              empresa: m.empresa,

              centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

              variedad: m.variedad,

              FolioReceta: m.folio,

              temporada: m.temporada,

              cantidad: m.cantidad,

              prensetacion: m.presentacion,

              metodoAplicacion: m.metodoAplicacion,

              tipoAplicacion: m.tipo_aplicacion,

              aplicacion: m.aplicacione,

              imagenEntrega: m.imagenEntrega,

              descripcion: m.descripcion,

              fechaEntrega: m.fechaEntrega,

              status: m.status,

              intervalo: m.intervalo,

              convencional: m.convencional,

              fechaProgramadaValidacion: m.fechaProgramadaValidacion,

              ...m.status === 'Cancelada' && { motivoCancelacion: m.motivoCancelacion }

            }
          })
          // eliminar duplicados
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
  }

  static async registrarSolicitud ({ data, idUsuario, imagen, rol, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logModelOperation('CREATE_MEZCLA_modelo', 'started', logContext)

        this.#validarDatos(data, ['empresaPertece', 'rancho', 'centroCoste', 'productos'])

        const resultado = await this.#ejecutarTransaccion('CREATE_MEZCLA', async () => {
          const { variedad, porcentajes } = await this.#procesarVariedades({

            data,

            transaction

          })

          const solicitud = await this.#crearSolicitudBaseAdmin({

            data,

            variedad,

            porcentajes,

            idUsuario,

            imagen,

            transaction

          })

          // Validar que la solicitud se creó correctamente y tiene ID
          if (!solicitud || !solicitud.id) {
            throw new Error('Error al crear la solicitud: no se generó ID')
          }

          if (data.productos?.length) {
            await this.#procesarProductos({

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
        console.log(error)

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
  }

  static async cerrarSolicitud ({ imagen, idSolicitud, idUsuario, logContext, logger }) {
    console.log(imagen, idSolicitud)

    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('CERRAR_SOLICITUD_modelo', 'started', logContext)

        const resultado = await this.#ejecutarTransaccion('CERRAR_SOLICITUD', async (transaction) => {
          const solicitud = await this.#buscarSolicitud({

            id: idSolicitud,

            transaction

          })

          const imagenPath = `/uploads/fotos_mezclas/${imagen.filename}`

          const { solicitudActualizada } = await this.#actualizarSolicitud({

            solicitud,

            data: {

              imagenPath,

              fecha: new Date()

            },

            idUsuario,

            transaction,

            logContext

          })

          await this.#notificarCierreSolicitud({

            solicitud: solicitudActualizada,

            idUsuario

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
  }

  static async validacion ({ data, idUsuario, user, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        // Validar datos de entrada

        this.#validarDatos({ data, idUsuario }, ['data', 'idUsuario'])

        // Procesar todas las solicitudes en paralelo

        const resultados = await Promise.all(data.map(async (estado) => {
          try {
            return await this.#procesarSolicitud({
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
  }

  static async validaciones ({ idSolicitud, data, user, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        this.#validarDatos({ idSolicitud, data }, ['idSolicitud', 'data'])

        logger.info('Iniciando validación de solicitudes', {

          ...logContext,

          solicitudesCount: data.length

        })

        const solicitud = await Solicitud.findByPk(idSolicitud)

        if (!solicitud) {
          throw new NotFoundError(`Solicitud ${idSolicitud} no encontrada`)
        }

        // configuracion para jalisco atemajac y seccion 7 fresas
        if (data.ranchoDestino === 'Atemajac' || data.ranchoDestino === 'Seccion 7 Fresas') {
          if (user.rol === 'adminMezclador') {
            await solicitud.update({
              status: 'Pendiente',
              fechaAplicacion: data.fechaAplicacion,
              fechaSolicitud: new Date(),
              convencional: data.convencional,
              intervalo: data.intervalo ? data.intervalo : solicitud.intervalo
            }, { transaction })
          } else {
            await solicitud.update({
              status: 'Confirmacion',
              fechaAplicacion: data.fechaAplicacion,
              fechaSolicitud: new Date(),
              convencional: data.convencional,
              intervalo: data.intervalo ? data.intervalo : solicitud.intervalo
            }, { transaction })
          }
        } else {
        // configuracion para el resto de ranchos
          await solicitud.update({
            status: 'Pendiente',
            fechaAplicacion: data.fechaAplicacion,
            fechaSolicitud: new Date(),
            convencional: data.convencional,
            intervalo: data.intervalo ? data.intervalo : solicitud.intervalo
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
  }

  // eliminar solicitud

  static async cancelar ({ idSolicitud, data, idUsuario, logContext, logger, rol }) {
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

          // Actualizar solicitud

          solicitud.status = 'Cancelada'

          solicitud.idUsuarioValida = idUsuario || solicitud.idUsuarioValida

          solicitud.motivoCancelacion = data.motivo || solicitud.motivoCancelacion

          await solicitud.save({ transaction })

          // si es distinto de solicita envio correo ya que la notificacion se envia al solicitante

          if (rol !== 'solicita') {
            // Notificación por correo

            const solicitante = await UsuarioModel.getOneId({

              id: solicitud.idUsuarioSolicita

            })

            if (solicitante?.email) {
              const respuesta = await enviarCorreo({

                type: 'cancelacion',

                email: solicitante.email,

                nombre: solicitante.nombre,

                solicitudId: solicitud.id,

                usuario: {

                  empresa: solicitud.empresa,

                  ranchos: solicitud.ranchoDestino

                },

                data: {

                  motivo: data.motivo

                }

              })

              PushService.enviarPush({

                userIds: solicitante.id,

                type: 'cancelacion',

                data: { solicitudId: solicitud.id, motivo: data.motivo }

              }).catch(err => logger.error('[Push] Error en cancelacion:', { error: err.message }))

              logger.logModelOperation('Notificacion enviada ', {

                solicitudId: solicitud.id,

                destinatario: solicitante.email,

                status: respuesta.error ? 'error' : 'success'

              })
            }
          }

          logger.logOperation('CANCELAR_MEZCLA completed', {

            ...logContext,

            duration: Date.now() - new Date(logContext.timestamp).getTime()

          })

          return {

            message: 'Solicitud cancelada correctamente',

            solicitudId: solicitud.id

          }
        } catch (error) {
          logger.logDBTransaction('CANCELAR_MEZCLA', 'rolled_back', {

            error: error.message,

            correlationId: logContext.correlationId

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
  }

  static async mezclaConfirmar ({ idSolicitud, data, usuario, logContext, logger }) {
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

          // Actualizar campos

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

          // Notificar al mezclador

          const mezclador = await UsuarioModel.getOneId({

            id: solicitud.idUsuarioValida

          })

          if (mezclador?.email) {
            const respuesta = await enviarCorreo({

              type: 'reevaluacion',

              email: mezclador.email,

              nombre: usuario.nombre,

              solicitudId: solicitud.id,

              usuario: {

                empresa: usuario.empresa,

                ranchos: mezclador.ranchoDestino

              },

              data: {

                folio: solicitud.folio || 'No Aplica',

                cantidad: solicitud.cantidad || 'No Aplica',

                presentacion: solicitud.presentacion || 'No Aplica',

                metodoAplicacion: solicitud.metodoAplicacion,

                motivo: solicitud.motivoCancelacion,

                comentarios: solicitud.comentario || 'Por favor, revisar las proporciones'

              }

            })

            logger.logModelOperation('Notificacion', 'sent', {

              solicitudId: solicitud.id,

              destinatario: mezclador.email,

              status: respuesta.error ? 'error' : 'success'

            })
          }

          logger.logOperation('CONFIRMAR_MEZCLA_modelo', 'completed', {

            ...logContext,

            duration: Date.now() - new Date(logContext.timestamp).getTime()

          })

          return {

            message: 'Solicitud actualizada correctamente',

            solicitudId: solicitud.id

          }
        } catch (error) {
          logger.logDBTransaction('CONFIRMAR_MEZCLA_modelo', 'rolled_back', {

            error: error.message,

            correlationId: logContext.correlationId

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
  }

  static async estadoProceso ({ id, data, usuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        // Validación de datos

        if (!id || !data) {
          throw new ValidationError('Datos requeridos no proporcionados', {

            required: ['id', 'data'],

            received: { id, data: !!data }

          })
        }

        try {
          // Buscar solicitud

          const solicitud = await Solicitud.findByPk(id)

          if (!solicitud) {
            throw new NotFoundError(`Solicitud con ID ${id} no encontrada`, {

              solicitudId: id

            })
          }

          // Actualizar campos

          const cambios = {

            ...(data.notaMezcla && { notaMezcla: data.notaMezcla }),

            ...(data.status && { status: data.status || 'Proceso' })

          }

          console.log(cambios)

          Object.assign(solicitud, cambios)

          await solicitud.save({ transaction })

          return {

            message: 'Solicitud actualizada correctamente',

            idUsuarioSolicita: solicitud.idUsuarioSolicita

          }
        } catch (error) {
          logger.logDBTransaction('ACTUALIZAR_ESTADO', 'rolled_back', {

            error: error.message,

            correlationId: logContext.correlationId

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
  }

  static async mensajeSolicita ({ id, mensajes, idUsuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('MENSAJE_SOLICITUD', 'started', logContext)

        // Validación de datos

        if (!id || !mensajes || !idUsuario) {
          throw new ValidationError('Datos requeridos no proporcionados', {

            required: ['id', 'mensajes', 'idUsuario'],

            received: { id, mensajes: !!mensajes, idUsuario }

          })
        }

        try {
          logger.logDBTransaction('MENSAJE_SOLICITUD', 'started', {

            solicitudId: id,

            correlationId: logContext.correlationId

          })

          // Buscar solicitud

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

          // Actualizar mensaje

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

            correlationId: logContext.correlationId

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
  }

  // metodos de consultas especificos

  //

  static async getAll ({ logContext, logger }) {
    try {
      logger.info('GET_ALL_MEZCLAS', logContext)

      const mezclas = await Solicitud.findAll({

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          },

          {

            model: Aplicaciones,

            attributes: ['aplicacion']

          },

          {

            model: TipoAplicacion,

            attributes: ['nombre'],

            as: 'tipo_aplicacion'

          }

        ],

        attributes: [

          'id', 'ranchoDestino', 'variedad', 'notaMezcla',

          'folio', 'temporada', 'cantidad', 'presentacion',

          'metodoAplicacion', 'descripcion', 'status',

          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'

        ]

      })

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        return {

          id: m.id,

          Solicita: m.usuario?.nombre || 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          fechaAplicacion: m.fechaAplicacion,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',

          aplicacion: m.aplicacion?.aplicacion || 'Aplicacion no encontrada',

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status

        }
      })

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
  }

  //

  static async obtenerMezclasMichoacan () {
    const logContext = {

      operation: 'GET_MEZCLAS_MICHOACAN',

      timestamp: new Date().toISOString()

    }

    try {
      logger.logOperation('GET_MEZCLAS_MICHOACAN', 'started', logContext)

      const mezclas = await Solicitud.findAll({

        where: {

          empresa: {

            [Op.or]: ['Moras Finas', 'Bayas del Centro']

          }

        },

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          },

          {

            model: Aplicaciones,

            attributes: ['aplicacion']

          },

          {

            model: TipoAplicacion,

            attributes: ['nombre'],

            as: 'tipo_aplicacion'

          }

        ],

        attributes: [

          'id', 'ranchoDestino', 'variedad', 'notaMezcla',

          'folio', 'temporada', 'cantidad', 'presentacion',

          'metodoAplicacion', 'descripcion', 'status',

          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'

        ]

      })

      logger.logModelOperation('Solicitud', 'found', {

        count: mezclas.length,

        empresas: ['Moras Finas', 'Bayas del Centro']

      })

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        logger.debug('Procesando mezcla', {

          id: m.id,

          usuario: m.usuario?.nombre

        })

        return {

          id: m.id,

          Solicita: m.usuario?.nombre || 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          fechaAplicacion: m.fechaAplicacion,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',

          aplicacion: m.aplicacion?.aplicacion || 'Aplicacion no encontrada',

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status

        }
      })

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
  }

  //

  static async obtenerTablaMezclasEmpresa ({ status, empresa, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      return this.#ejecutarConsulta('GET_MEZCLAS_EMPRESA', async () => {
        this.#validarDatos({ status, empresa }, ['status', 'empresa'])

        const mezclas = await Solicitud.findAll({
          where: {
            empresa,
            status
          },
          include: [
            {
              model: Usuario,
              attributes: ['nombre']
            },
            {
              model: Centrocoste,
              attributes: ['centroCoste']
            },
            {
              model: Aplicaciones,
              attributes: ['aplicacion', 'id']
            },
            {
              model: TipoAplicacion,
              attributes: ['nombre', 'id'],
              as: 'tipo_aplicacion'
            }
          ],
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
        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()
          return {
            id: m.id,
            Solicita: m.usuario?.nombre || 'Usuario no encontrado',
            fechaSolicitud: m.fechaSolicitud,
            fechaAplicacion: m.fechaAplicacion,
            ranchoDestino: m.ranchoDestino,
            notaMezcla: m.notaMezcla,
            empresa: m.empresa,
            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',
            variedad: m.variedad,
            FolioReceta: m.folio,
            temporada: m.temporada,
            cantidad: m.cantidad,
            prensetacion: m.presentacion,
            metodoAplicacion: m.metodoAplicacion,
            tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',
            idTipoAplicacion: m.idTipoAplicacion,
            convencional: m.convencional,
            intervalo: m.intervalo,
            aplicacion: m.aplicacione || 'Aplicacion no encontrada',
            idAplicacion: m.idAplicacion,
            imagenEntrega: m.imagenEntrega,
            descripcion: m.descripcion,
            fechaEntrega: m.fechaEntrega,
            status: m.status,
            respuestaSolicitud: m.respuestaSolicitud
          }
        })
        console.log('resultadosFormateados:', resultadosFormateados[131])
        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      }, logContext)
    })
  }

  //

  static async obtenerTablaMezclasValidados ({ status, empresa, logContext, logger }) {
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

      // Consulta para obtener las mezclas filtradas por empresa y status

      const mezclas = await Solicitud.findAll({

        where: {

          empresa,

          status

        },

        include: [

          {

            model: Usuario, // Modelo de Usuario

            attributes: ['nombre'] // Campos que quieres obtener del usuario

          },

          {

            model: Centrocoste, // Modelo de CentroCoste

            attributes: ['centroCoste'] // Campos que quieres obtener del centro de coste

          },

          {

            model: Aplicaciones,

            attributes: ['aplicacion']

          },

          {

            model: TipoAplicacion,

            attributes: ['nombre'],

            as: 'tipo_aplicacion'

          }

        ],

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

      // 4. Logging de resultados encontrados

      logger.debug('Mezclas encontradas', {

        count: mezclas.length,

        empresa,

        status

      })

      // Transformar los resultados

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        return {

          id: m.id,

          Solicita: m.usuario ? m.usuario.nombre : 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          fechaAplicacion: m.fechaAplicacion,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste ? m.centrocoste.centroCoste : 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',

          aplicacion: m.aplicacion?.aplicacion || 'Aplicacion no encontrada',

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status,

          respuestaSolicitud: m.respuestaSolicitud

        }
      })

      // 6. Logging final

      logger.info('Consulta completada exitosamente', {

        resultados: resultadosFormateados.length,

        empresa,

        status

      })

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      console.log(error)

      // 8. Manejo de errores

      logger.error('Error al obtener mezclas por empresa', {

        error: error.message,

        stack: error.stack,

        params: { empresa, status }

      })

      // Re-throw de errores conocidos

      if (error instanceof CustomError) {
        throw error
      }

      // Error general de base de datos

      throw new DatabaseError('Error al obtener las mezclas', {

        originalError: error.message,

        context: {

          empresa,

          status

        }

      })
    }
  }

  //

  static async obtenerTablaMezclasValidadosMichoacan ({ status, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        logger.logOperation('GET_MEZCLAS_VALIDADAS_MICHOACAN', 'started', logContext)

        // Validación de datos

        if (!status) {
          throw new ValidationError('Datos requeridos no proporcionados', {

            required: ['status'],

            received: { status }

          })
        }

        const mezclas = await Solicitud.findAll({

          where: {

            empresa: {

              [Op.or]: ['Moras Finas', 'Bayas del Centro']

            },

            status

          },

          include: [

            {

              model: Usuario,

              attributes: ['nombre']

            },

            {

              model: Centrocoste,

              attributes: ['centroCoste']

            }

          ],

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

          empresas: ['Moras Finas', 'Bayas del Centro']

        })

        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()

          logger.debug('Procesando mezcla', {

            id: m.id,

            usuario: m.usuario?.nombre,

            centroCoste: m.centrocoste?.centroCoste

          })

          return {

            id: m.id,

            Solicita: m.usuario?.nombre || 'Usuario no encontrado',

            fechaSolicitud: m.fechaSolicitud,

            ranchoDestino: m.ranchoDestino,

            notaMezcla: m.notaMezcla,

            empresa: m.empresa,

            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

            variedad: m.variedad,

            FolioReceta: m.folio,

            temporada: m.temporada,

            cantidad: m.cantidad,

            prensetacion: m.presentacion,

            metodoAplicacion: m.metodoAplicacion,

            imagenEntrega: m.imagenEntrega,

            descripcion: m.descripcion,

            fechaEntrega: m.fechaEntrega,

            status: m.status,

            respuestaSolicitud: m.respuestaSolicitud

          }
        })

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
  }

  //

  static async obtenerTablaMezclasRancho ({ status, ranchoDestino, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        logger.logOperation('GET_MEZCLAS_RANCHO_modelo', 'started', logContext)

        // Validación de datos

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

          include: [

            {

              model: Usuario,

              attributes: ['nombre']

            },

            {

              model: Centrocoste,

              attributes: ['centroCoste']

            },

            {

              model: Aplicaciones,

              attributes: ['aplicacion', 'id']

            },

            {

              model: TipoAplicacion,

              attributes: ['nombre', 'id'],

              as: 'tipo_aplicacion'

            }

          ],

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

        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()

          return {

            id: m.id,

            Solicita: m.usuario?.nombre || 'Usuario no encontrado',

            fechaSolicitud: m.fechaSolicitud,

            ranchoDestino: m.ranchoDestino,

            fechaAplicacion: m.fechaAplicacion,

            notaMezcla: m.notaMezcla,

            empresa: m.empresa,

            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

            variedad: m.variedad,

            FolioReceta: m.folio,

            temporada: m.temporada,

            cantidad: m.cantidad,

            prensetacion: m.presentacion,

            metodoAplicacion: m.metodoAplicacion,

            tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',

            aplicacion: m.aplicacione || 'Aplicacion no encontrada',

            imagenEntrega: m.imagenEntrega,

            descripcion: m.descripcion,

            fechaEntrega: m.fechaEntrega,

            status: m.status,

            respuestaSolicitud: m.respuestaSolicitud,
            convencional: m.convencional,
            intervalo: m.intervalo
          }
        })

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
  }

  static async obtenerTablaMezclasAll ({ status, rol, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        if (rol !== 'master') throw ValidationError('Rol no autorizado')

        // Validación de datos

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

          include: [

            {

              model: Usuario,

              attributes: ['nombre']

            },

            {

              model: Centrocoste,

              attributes: ['centroCoste']

            },

            {

              model: Aplicaciones,

              attributes: ['aplicacion', 'id']

            },

            {

              model: TipoAplicacion,

              attributes: ['nombre', 'id'],

              as: 'tipo_aplicacion'

            }

          ],

          attributes: [

            'id', 'ranchoDestino', 'variedad', 'notaMezcla',

            'folio', 'temporada', 'cantidad', 'presentacion',

            'metodoAplicacion', 'descripcion', 'status',

            'empresa', 'fechaSolicitud', 'imagenEntrega',

            'fechaEntrega', 'respuestaSolicitud', 'intervalo', 'convencional'

          ]

        })

        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()
          return {

            id: m.id,

            Solicita: m.usuario?.nombre || 'Usuario no encontrado',

            fechaSolicitud: m.fechaSolicitud,

            ranchoDestino: m.ranchoDestino,

            fechaAplicacion: m.fechaAplicacion,

            notaMezcla: m.notaMezcla,

            empresa: m.empresa,

            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

            variedad: m.variedad,

            FolioReceta: m.folio,

            temporada: m.temporada,

            cantidad: m.cantidad,

            prensetacion: m.presentacion,

            metodoAplicacion: m.metodoAplicacion,

            tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',

            aplicacion: m.aplicacione || 'Aplicacion no encontrada',

            imagenEntrega: m.imagenEntrega,
            descripcion: m.descripcion,

            fechaEntrega: m.fechaEntrega,

            status: m.status,

            respuestaSolicitud: m.respuestaSolicitud,

            convencional: m.convencional,

            intervalo: m.intervalo

          }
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
  }

  static async obtenerTablaMezclasUsuario ({ status, idUsuarioSolicita, logContext, logger: loggerParam }) {
    let mezclas = []

    try {
      // Validación de datos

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

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          },

          {

            model: Aplicaciones,

            attributes: ['id', 'aplicacion']

          },

          {

            model: TipoAplicacion,

            attributes: ['id', 'nombre'],

            as: 'tipo_aplicacion'

          }

        ],

        attributes: [

          'id', 'ranchoDestino', 'variedad', 'notaMezcla',

          'folio', 'temporada', 'cantidad', 'presentacion',

          'metodoAplicacion', 'descripcion', 'status',

          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega',

          'respuestaSolicitud', 'respuestaMezclador', 'convencional', 'intervalo'

        ]

      })

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        return {

          id: m.id,

          Solicita: m.usuario?.nombre || 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          fechaAplicacion: m.fechaAplicacion,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          tipoAplicacion: m.tipo_aplicacion || 'Tipo no encontrado',

          aplicacion: m.aplicacione || 'Aplicacion no encontrada',

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status,

          respuestaSolicitud: m.respuestaSolicitud,

          respuestaMezclador: m.respuestaMezclador,

          fechaProgramadaValidacion: m.fechaProgramadaValidacion,

          convencional: m.convencional,
          intervalo: m.intervalo

        }
      })

      return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
    } catch (error) {
      console.log(error)

      if (error instanceof CustomError) throw error

      throw new DatabaseError('Error al obtener mezclas de usuario', {

        originalError: error.message,

        context: logContext

      })
    }
  }

  static async obtenerTablaMezclasCancelada ({ idUsuario, confirmacion, rol, logContext, logger }) {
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
          include: [
            {
              model: Usuario,
              attributes: ['nombre']
            },
            {
              model: Centrocoste,
              attributes: ['centroCoste']
            },
            {
              model: Aplicaciones,
              attributes: ['id', 'aplicacion']
            },
            {
              model: TipoAplicacion,
              attributes: ['id', 'nombre']
            }
          ],
          attributes: [
            'id', 'ranchoDestino', 'variedad', 'notaMezcla',
            'folio', 'temporada', 'cantidad', 'presentacion',
            'metodoAplicacion', 'descripcion', 'status',
            'empresa', 'fechaSolicitud', 'imagenEntrega', 'fechaEntrega',
            'respuestaSolicitud', 'respuestaMezclador', 'motivoCancelacion',
            'fechaAplicacion', 'confirmacion'
          ]
        }
        // Solo agregar where si no es rol master
        if (rol !== 'master') {
          queryConfig.where = { confirmacion }

          if (rol === 'adminMezclador') {
            queryConfig.where.idUsuarioValida = idUsuario
          } else if (rol === 'solicita' || rol === 'solicita2') {
            queryConfig.where.idUsuarioSolicita = idUsuario
          } else if (rol !== 'master' || rol !== 'administrativo') {
            queryConfig.where.idUsuarioSolicita = idUsuario
          } else {
            throw new ValidationError('Rol no válido')
          }
        }

        mezclas = await Solicitud.findAll(queryConfig)

        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()

          return {

            id: m.id,

            Solicita: m.usuario?.nombre || 'Usuario no encontrado',

            fechaSolicitud: m.fechaSolicitud,

            ranchoDestino: m.ranchoDestino,

            notaMezcla: m.notaMezcla,

            empresa: m.empresa,

            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

            variedad: m.variedad,

            FolioReceta: m.folio,

            temporada: m.temporada,

            cantidad: m.cantidad,

            prensetacion: m.presentacion,

            metodoAplicacion: m.metodoAplicacion,

            imagenEntrega: m.imagenEntrega,

            descripcion: m.descripcion,

            fechaEntrega: m.fechaEntrega,

            status: m.status,

            motivoCancelacion: m.motivoCancelacion,

            fechaAplicacion: m.fechaAplicacion,

            tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',

            idTipoAplicacion: m.tipo_aplicacion?.id || null,

            aplicacion: m.aplicacione?.aplicacion || 'Aplicacion no encontrada',

            idAplicacion: m.aplicacione?.id || null,

            confirmacion: m.confirmacion

          }
        })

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
  }

  //

  static async obtenerTablaMezclasId ({ id, usuario, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        // Validación de datos

        if (!id || !usuario) {
          throw new ValidationError('Datos requeridos no proporcionados', {

            required: ['id', 'usuario'],

            received: { id: !!id, usuario: !!usuario }

          })
        }

        // Consulta de mezclas

        const mezclas = await Solicitud.findAll({

          where: { id },

          include: [

            {

              model: Usuario,

              attributes: ['nombre']

            },

            {

              model: Centrocoste,

              attributes: ['centroCoste']

            }

          ],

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

        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()

          logger.debug('Procesando mezcla', {

            id: m.id,

            usuario: m.usuario?.nombre,

            centroCoste: m.centrocoste?.centroCoste

          })

          return {

            id: m.id,

            Solicita: m.usuario?.nombre || 'Usuario no encontrado',

            fechaSolicitud: m.fechaSolicitud,

            ranchoDestino: m.ranchoDestino,

            empresa: m.empresa,

            centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

            variedad: m.variedad,

            FolioReceta: m.folio,

            temporada: m.temporada,

            cantidad: m.cantidad,

            prensetacion: m.presentacion,

            metodoAplicacion: m.metodoAplicacion,

            imagen: m.imagenEntrega,

            descripcion: m.descripcion,

            status: m.status

          }
        })

        logger.logOperation('GET_MEZCLA_BY_ID', 'completed', {

          ...logContext,

          count: resultadosFormateados.length,

          duration: Date.now() - new Date(logContext.timestamp).getTime()

        })

        return Array.isArray(resultadosFormateados) ? resultadosFormateados : []
      } catch (error) {
        console.log(error)

        console.log(error.message)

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
  }

  //

  static async obtenerTablaMezclasJalisco ({ status, confirmacion }) {
    const logContext = {

      operation: 'GET_MEZCLAS_JALISCO',

      status,

      confirmacion,

      timestamp: new Date().toISOString()

    }

    try {
      logger.logOperation('GET_MEZCLAS_JALISCO', 'started', logContext)

      // Validar datos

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

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          }

        ],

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

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        logger.debug('Procesando mezcla', {

          id: m.id,

          usuario: m.usuario?.nombre,

          centroCoste: m.centrocoste?.centroCoste

        })

        return {

          id: m.id,

          Solicita: m.usuario ? m.usuario.nombre : 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste ? m.centrocoste.centroCoste : 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status,

          respuestaSolicitud: m.respuestaSolicitud

        }
      })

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
  }

  //

  static async obtenerPorcentajes ({ id }) {
    const logContext = {

      operation: 'GET_PORCENTAJES',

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
  }

  //

  static async obtenerDatosSolicitud ({ id }) {
    const logContext = {

      operation: 'GET_DATOS_SOLICITUD',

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
  }

  //

  static async getOneSolicita ({ id, idSolicita }) {
    const logContext = {

      operation: 'GET_ONE_SOLICITA',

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
  }

  //

  static async getOneMezclador ({ id, idSolicita }) {
    const logContext = {

      operation: 'GET_ONE_MEZCLADOR',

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

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          }

        ],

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

      const resultadoFormateado = {

        id: solicitud.id,

        Solicita: solicitud.usuario?.nombre || 'Usuario no encontrado',

        fechaSolicitud: solicitud.fechaSolicitud,

        ranchoDestino: solicitud.ranchoDestino,

        empresa: solicitud.empresa,

        centroCoste: solicitud.centrocoste?.centroCoste || 'Centro no encontrado',

        variedad: solicitud.variedad,

        FolioReceta: solicitud.folio,

        temporada: solicitud.temporada,

        cantidad: solicitud.cantidad,

        prensetacion: solicitud.presentacion,

        metodoAplicacion: solicitud.metodoAplicacion,

        descripcion: solicitud.descripcion,

        respuestaSolicitud: solicitud.respuestaSolicitud,

        respuestaMezclador: solicitud.respuestaMezclador

      }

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
  }

  //

  static async getAllGeneral ({ status, confirmacion, idUsuario, logger, logContext }) {
    try {
      if (!status || !confirmacion) {
        throw new ValidationError('Datos requeridos no proporcionados', {

          required: ['status', 'confirmacion'],

          received: { status, confirmacion }

        })
      }

      const mezclas = await Solicitud.findAll({

        where: { status, confirmacion },

        include: [

          {

            model: Usuario,

            attributes: ['nombre']

          },

          {

            model: Centrocoste,

            attributes: ['centroCoste']

          },

          {

            model: Aplicaciones,

            attributes: ['aplicacion']

          },

          {

            model: TipoAplicacion,

            attributes: ['nombre'],

            as: 'tipo_aplicacion'

          }

        ],

        attributes: [

          'id', 'ranchoDestino', 'variedad', 'notaMezcla',

          'folio', 'temporada', 'cantidad', 'presentacion',

          'metodoAplicacion', 'descripcion', 'status',

          'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega'

        ]

      })

      const resultadosFormateados = mezclas.map(mezcla => {
        const m = mezcla.toJSON()

        return {

          id: m.id,

          Solicita: m.usuario?.nombre || 'Usuario no encontrado',

          fechaSolicitud: m.fechaSolicitud,

          fechaAplicacion: m.fechaAplicacion,

          ranchoDestino: m.ranchoDestino,

          notaMezcla: m.notaMezcla,

          empresa: m.empresa,

          centroCoste: m.centrocoste?.centroCoste || 'Centro no encontrado',

          variedad: m.variedad,

          FolioReceta: m.folio,

          temporada: m.temporada,

          cantidad: m.cantidad,

          prensetacion: m.presentacion,

          metodoAplicacion: m.metodoAplicacion,

          tipoAplicacion: m.tipo_aplicacion?.nombre || 'Tipo no encontrado',

          aplicacion: m.aplicacion?.aplicacion || 'Aplicacion no encontrada',

          imagenEntrega: m.imagenEntrega,

          descripcion: m.descripcion,

          fechaEntrega: m.fechaEntrega,

          status: m.status

        }
      })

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
  }

  static async programacion ({ idSolicitud, data, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('PROGRAM_MEZCLA_modelo', 'started', logContext)

        const resultado = await this.#ejecutarTransaccion('PROGRAM_MEZCLA', async () => {
          const solicitud = await this.#buscarSolicitud({

            id: idSolicitud,

            transaction

          })

          solicitud.fechaProgramacion = data.fechaProgramacion

          // Si la UI envía fecha+hora en 'fechaProgramacion' (datetime-local), usarla para la validación programada

          if (data.fechaProgramacion) {
            const _d = new Date(data.fechaProgramacion)

            if (!isNaN(_d.getTime())) solicitud.fechaProgramadaValidacion = _d
          }

          if (data.fechaAplicacion) {
            // Compatibilidad: si sólo se envía fechaAplicacion (fecha sin hora), guardarla como inicio del día

            const _d = new Date(`${data.fechaAplicacion}T00:00:00`)

            if (!isNaN(_d.getTime())) solicitud.fechaProgramadaValidacion = _d
          }

          solicitud.convencional = data.convencional

          if (data.intervalo) {
            solicitud.intervalo = data.intervalo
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
        console.log(error)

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
  }

  static async revalidacion ({ idSolicitud, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('REVALIDATE_MEZCLA_modelo', 'started', logContext)

        const resultado = await this.#ejecutarTransaccion('REVALIDATE_MEZCLA', async () => {
          const solicitud = await this.#buscarSolicitud({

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

  // Métodos auxiliares y utilitarios

  static async #procesarVariedades ({ data, transaction }) {
    if (data.variedad !== 'todo') {
      return {
        variedad: data.variedad,
        porcentajes: '100'

      }
    }

    const variedades = await CentroCosteModel.getVariedadPorCentroCoste({

      id: data.centroCoste

    })

    const { variedadesFiltradas, porcentajesFiltrados } = this.#filtrarVariedades(

      variedades[0].dataValues

    )

    console.log('variedadesFiltradas', variedadesFiltradas)
    console.log('porcentajesFiltrados', porcentajesFiltrados)

    return {

      variedad: variedadesFiltradas.join(','),

      porcentajes: porcentajesFiltrados.join(',')

    }
  }

  static #filtrarVariedades (datos) {
    const variedadesArray = datos.variedad.split(',').slice(0, -1)

    const porcentajesArray = datos.porcentajes.split(',').slice(0, -1)

    return variedadesArray.reduce((acc, variedad, index) => {
      if (parseInt(porcentajesArray[index].trim()) !== 0) {
        acc.variedadesFiltradas.push(variedad)

        acc.porcentajesFiltrados.push(porcentajesArray[index])
      }

      return acc
    }, { variedadesFiltradas: [], porcentajesFiltrados: [] })
  }

  static #procesarProductos = async ({ productos, idSolicitud, transaction }) => {
    console.log('=== DEBUG #procesarProductos ===')
    console.log('idSolicitud recibido:', idSolicitud)
    console.log('productos recibidos:', productos)
    console.log('transaction activa:', !!transaction)

    if (!idSolicitud) {
      throw new Error('idSolicitud es requerido y no puede ser nulo o undefined')
    }

    const productosValidos = productos.filter(producto =>

      producto.id_producto &&

      producto.unidad_medida &&

      producto.cantidad

    )

    // Validar que haya productos

    if (productosValidos.length === 0) {
      throw new ValidationError('No se encontraron productos válidos para procesar')
    }

    return Promise.all(productosValidos.map(async (producto, index) => {
      const productoData = {

        id_solicitud: idSolicitud,

        id_producto: parseInt(producto.id_producto),

        unidad_medida: producto.unidad_medida,

        cantidad: producto.cantidad

      }

      await SolicitudProductos.create(productoData, { transaction })
    }))
  }

  static #crearSolicitudBase = async ({ data, variedad, porcentajes, idUsuario, rol, imagen, transaction }) => {
    let solicitudData = {}

    solicitudData = {

      idUsuarioSolicita: idUsuario,

      cantidad: data.cantidad || null,

      idCentroCoste: data.centroCoste || data.idCentroCoste,

      empresa: data.empresaPertece || data.empresa,

      folio: data.folio || '',

      metodoAplicacion: data.metodoAplicacion,

      presentacion: data.presentacion,

      ranchoDestino: data.rancho || data.ranchoDestino,

      temporada: data.temporada,

      variedad: variedad || data.variedad,

      descripcion: data.descripcion || null,

      porcentajes: data.porcentajes || porcentajes,

      idTipoAplicacion: data.idTipoAplicacion || null,

      idAplicacion: data.idAplicacion || null,

      convencional: data.convencional || true,

      intervalo: data.intervalo || 0

    }

    return Solicitud.create(solicitudData, { transaction })
  }

  static #crearSolicitudBaseAdmin = async ({ data, variedad, porcentajes, idUsuario, imagen, transaction }) => {
    let solicitudData = {}

    // estas mesclaz pasan autorizadas

    solicitudData = {

      idUsuarioSolicita: data.listaDeUsuarios,

      cantidad: data.cantidad || null,

      idCentroCoste: data.centroCoste,

      empresa: data.empresaPertece,

      folio: data.folio || '',

      metodoAplicacion: data.metodoAplicacion || null,

      presentacion: data.presentacion,

      ranchoDestino: data.rancho,

      temporada: data.temporada,

      variedad,

      descripcion: data.descripcion || null,

      porcentajes,

      status: 'Completada',

      fechaEntrega: data.fechaEntrega,

      confirmacion: 'Confirmada',

      idUsuarioValida: idUsuario,

      fechaAplicacion: data.fechaAplicacion,

      idTipoAplicacion: data.TipoAplicacion,

      idAplicacion: data.aplicacion,

      validacion: true,

      fechaSolicitud: data.fecha_de_solicitud,

      imagenEntrega: `/uploads/fotos_mezclas/${imagen}`

    }

    return Solicitud.create(solicitudData, { transaction })
  }

  static async #buscarSolicitud ({ id, transaction }) {
    const solicitud = await Solicitud.findByPk(id, { transaction })

    if (!solicitud) {
      if (!solicitud) {
        throw new NotFoundError(`Solicitud con ID ${id} no encontrada`, {

          solicitudId: id

        })
      }
    }

    return solicitud
  }

  static async #actualizarSolicitud ({ solicitud, data, idUsuario, transaction, logContext }) {
    try {
      const cambios = {

        status: 'Completada',

        idUsuarioMezcla: idUsuario,

        fechaEntrega: data.fecha || new Date()

      }

      if (data.imagenPath) {
        cambios.imagenEntrega = data.imagenPath
      }

      Object.assign(solicitud, cambios)

      await solicitud.save({ transaction })

      return {

        solicitudActualizada: solicitud,

        cambiosRealizados: cambios

      }
    } catch (error) {
      logger.error('Error al actualizar solicitud', {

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
  }

  static async #notificarCierreSolicitud ({ solicitud, idUsuario }) {
    try {
      const solicitante = await UsuarioModel.getOneId({

        id: solicitud.idUsuarioSolicita

      })

      if (solicitante?.email) {
        await enviarCorreo({

          type: 'cierre_solicitud',

          email: solicitante.email,

          nombre: solicitante.nombre,

          solicitudId: solicitud.id,

          data: {

            fechaEntrega: solicitud.fechaEntrega,

            status: solicitud.status

          }

        })
      }
    } catch (error) {
      logger.warn('Error al enviar notificación de cierre', {

        error: error.message,

        solicitudId: solicitud.id,

        userId: idUsuario

      })

      // No lanzamos el error para no interrumpir el flujo principal
    }
  }

  static async #procesarSolicitud ({ estado, idUsuario, user, transaction, logger, logContext }) {
    try {
      // Buscar la solicitud
      logger.info('Buscando solicitud', {
        ...logContext,
        id_solicitud: estado
      })
      const solicitud = await Solicitud.findByPk(estado.id_solicitud, { transaction })
      if (!solicitud) {
        throw new NotFoundError(`Solicitud ${estado.id_solicitud} no encontrada`)
      }

      // Actualizar solicitud
      logger.debug('Actualizando solicitud', {
        ...estado
      })

      solicitud.status = 'Pendiente'

      solicitud.idUsuarioValida = idUsuario

      await solicitud.save({ transaction })

      // Obtener mezclador según la empresa

      let mezcladores = []

      if (solicitud.empresa === 'Moras Finas' || solicitud.empresa === 'Bayas del Centro') {
        mezcladores = await UsuarioModel.getUserEmail({

          rol: 'mezclador',

          empresa: solicitud.empresa

        })
      } else if (solicitud.empresa === 'Lugar Agricola') {
        mezcladores = await UsuarioModel.getUserEmailRancho({

          rol: 'mezclador',
          empresa: 'Bioagricultura',
          rancho: 'Atemajac'

        })
      } else {
        mezcladores = await UsuarioModel.getUserEmailRancho({

          rol: 'mezclador',

          empresa: solicitud.empresa,

          rancho: solicitud.ranchoDestino

        })
      }

      // Obtener solicitante

      const solicitante = await UsuarioModel.getOneId({

        id: solicitud.idUsuarioSolicita

      })

      // Enviar notificaciones

      if (mezcladores?.length && solicitante) {
        console.log('enviando notificaciones')

        await this.#enviarNotificaciones({

          mezcladores,

          solicitante,

          solicitud,

          user,

          logger,

          logContext

        })
      }

      return {

        idSolicitud: estado.id_solicitud,

        empresa: solicitud.empresa,

        status: 'procesado'

      }
    } catch (error) {
      logger.error('Error procesando solicitud', {

        ...logContext,

        solicitudId: estado.id_solicitud,

        error: error.message

      })

      throw error
    }
  }

  static async #enviarNotificaciones ({ mezcladores, solicitante, solicitud, user, logger, logContext }) {
    try {
      // Debug: Verificar quién es quién

      logger.info('DEBUG - Destinatarios de notificaciones:', {

        mezcladores: mezcladores.map(m => ({ id: m.id, nombre: m.nombre, rol: m.rol })),

        solicitante: { id: solicitante?.id, nombre: solicitante?.nombre, rol: solicitante?.rol },

        usuarioQueValida: { id: user.id, nombre: user.nombre, rol: user.rol }

      })

      for (const mezclador of mezcladores) {
        logger.info('Enviando notificación "solicitud" a mezclador:', {

          id: mezclador.id,

          nombre: mezclador.nombre,

          email: mezclador.email

        })

        await enviarCorreo({

          type: 'solicitud',

          email: mezclador.email,

          nombre: mezclador.nombre,

          solicitudId: solicitud.id,

          fechaSolicitud: format(solicitud.fechaSolicitud, 'dd/MM/yyyy HH:mm:ss'),

          data: solicitud,

          usuario: {

            nombre: solicitante.nombre,

            empresa: solicitante.empresa,

            ranchos: solicitud.ranchoDestino

          }

        })

        await PushService.enviarPush({

          userIds: mezclador.id,

          type: 'solicitud',

          data: {

            solicitudId: solicitud.id,

            rancho: solicitud.ranchoDestino

          }

        })
      }

      if (solicitante) {
        logger.info('Enviando notificación "aprobada" a solicitante:', {

          id: solicitante.id,

          nombre: solicitante.nombre,

          email: solicitante.email,

          adminsitrados: user.nombre

        })

        await enviarCorreo({

          type: 'aprobada',

          email: solicitante.email,

          nombre: solicitante.nombre,

          solicitudId: solicitud.id,

          usuario: {

            empresa: solicitante.empresa,

            ranchos: solicitud.ranchoDestino

          },

          data: {

            folio: solicitud.folio,

            cantidad: solicitud.cantidad,

            presentacion: solicitud.presentacion,

            metodoAplicacion: solicitud.metodoAplicacion,

            administrador: user.nombre
          }

        })

        await PushService.enviarPush({

          userIds: solicitante.id,

          type: 'aprobada',

          data: {

            solicitudId: solicitud.id,
            administrador: user.nombre

          }

        })
      }
    } catch (error) {
      logger.error('Error enviando notificaciones', {

        ...logContext,

        solicitudId: solicitud.id,

        error: error.message

      })
    }
  }

  static async #ejecutarConsulta (operacion, callback, logContext) {
    try {
      logger.logOperation(operacion, 'started', logContext)

      const resultado = await callback()

      logger.logOperation(operacion, 'completed', {

        ...logContext,

        count: Array.isArray(resultado) ? resultado.length : 1,

        duration: Date.now() - new Date(logContext.timestamp).getTime()

      })

      return resultado
    } catch (error) {
      console.log(error)

      logger.logError(error, {

        ...logContext,

        stack: error.stack

      })

      if (error instanceof CustomError) throw error

      throw new MezclaOperationError('QUERY', `Error al ejecutar consulta ${operacion}`, {

        originalError: error.message,

        context: logContext

      })
    }
  }

  // eliminar solicitud

  static async delete ({ id, logContext, logger }) {
    console.log(id)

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
  }

  // duplicar solicitud

  static async duplicar ({ idSolicitud, data, idUsuario, logContext, logger, rol }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const solicitud = await Solicitud.findByPk(idSolicitud, { transaction })

        if (!solicitud) {
          throw new ValidationError('Solicitud no encontrada', {

            required: ['idSolicitud'],

            received: { idSolicitud }

          })
        }

        const solicitudDuplicada = await this.#crearSolicitudBase({

          data: solicitud.dataValues,

          idUsuario,

          rol,

          transaction

        })

        // obtener datos de solicitud receta

        const Receta = await SolicitudProductos.findAll({ where: { id_solicitud: idSolicitud }, transaction })

        if (!Receta) {
          throw new ValidationError('Solicitud receta no encontrada', {

            required: ['idSolicitud'],

            received: { idSolicitud }

          })
        }

        await this.#procesarProductos({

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
        console.log(error)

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
  }

  // actulizas solicitud
  static async update ({ idSolicitud, data, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const solicitud = await Solicitud.findByPk(idSolicitud, { transaction })

        if (!solicitud) {
          throw new ValidationError('Solicitud no encontrada', {
            required: ['idSolicitud'],
            received: { idSolicitud }
          })
        }

        // Actualizar la solicitud base
        await solicitud.update({
          ...data
        }, { transaction })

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

  static async catalogoSolicitudes ({ logContext, logger, rol }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        const catalogo = {}
        // obtenemos catalogo
        const data = await sequelize.query(
          'SELECT `usuario`, `empresa`, `rancho`, `temporada`, `centroCoste` FROM `total_precio_cantidad_solicitud` WHERE 1 GROUP BY `usuario`, `empresa`, `rancho`, `temporada`, `centroCoste`',
          { type: sequelize.QueryTypes.SELECT } // Esto devolverá un array simple
        )

        // realizamos la separacion de los datos para los filtros
        if (rol === 'adminMezclador') {
          // valores unicos usuarios
          const usuarioAdm = data.filter((item) => item.usuario === logContext.username)
          const usuariosEM = data.filter((item) => item.usuario && item.empresa === logContext.empresa)
          const usuarios = [...new Set([...usuarioAdm, ...usuariosEM].map((item) => item.usuario))]
          catalogo.usuarios = usuarios

          // obtenemos empresas
          const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
          const empresaAdm = data.filter((item) => item.empresa && item.usuario === logContext.username)
          const empresasUnicas = [...new Set([...empresas, ...empresaAdm.map((item) => item.empresa)])]
          catalogo.empresas = empresasUnicas

          // obtenemos ranchos
          const ranchoEmpresa = data.filter((item) => item.rancho && item.empresa === logContext.empresa)
          const ranchosAdm = data.filter((item) => item.rancho && item.usuario === logContext.username)
          const ranchos = [...new Set([...ranchoEmpresa, ...ranchosAdm].map((item) => item.rancho))]
          catalogo.ranchos = ranchos

          // obtenemos centros de costo
          const centrosCoste = data.filter((item) => item.centroCoste && item.empresa === logContext.empresa).map((item) => item.centroCoste)
          const centrosCosteadm = data.filter((item) => item.centroCoste && item.usuario === logContext.username).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set([...centrosCoste, ...centrosCosteadm])]
        } else if (rol === 'administrativo') {
          if (logContext.empresa) {
            // obtenemos empresas
            const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
            catalogo.empresas = [...new Set(empresas)]
            // ranchos
            const ranchos = data.filter((item) => item.rancho && item.empresa === logContext.empresa).map((item) => item.rancho)
            catalogo.ranchos = [...new Set(ranchos)]
            // centros de costo
            const centrosCosteFilter = data.filter((item) => item.centroCoste && item.empresa === logContext.empresa).map((item) => item.centroCoste)
            catalogo.centrosCoste = [...new Set(centrosCosteFilter)]

            const usuarios = data.filter((item) => item.usuario && item.empresa === logContext.empresa)
            catalogo.usuarios = usuarios
          } else if (logContext.rancho && logContext.rancho !== 'General') {
            const empresas = data.filter((item) => item.empresa === logContext.empresa).map((item) => item.empresa)
            catalogo.empresas = [...new Set(empresas)]
            // obtenemos ranchos
            const ranchos = data.filter((item) => item.rancho === logContext.rancho).map((item) => item.rancho)
            catalogo.ranchos = [...new Set(ranchos)]

            // centros de costo
            const centrosCoste = data.filter((item) => item.centroCoste && item.rancho === logContext.rancho).map((item) => item.centroCoste)
            catalogo.centrosCoste = [...new Set(centrosCoste)]

            const usuarios = data.filter((item) => item.usuario && item.rancho === logContext.rancho).map((item) => item.usuario)
            catalogo.usuarios = [...new Set(usuarios)]
          }
          // obtenemos empresas
          const empresas = data.map((item) => item.empresa)
          catalogo.empresas = [...new Set(empresas)]
          // obtenemos ranchos
          const rancho = data.filter((item) => item.rancho).map((item) => item.rancho)
          catalogo.ranchos = [...new Set(rancho)]
          // obtenemos centros de costo
          const centrosCoste = data.filter((item) => item.centroCoste).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set(centrosCoste)]
          // obtenemos usuarios
          const usuarios = data.map((item) => item.usuario)
          catalogo.usuarios = [...new Set(usuarios)]
        } else {
          // obtenemos empresas
          const empresas = data.map((item) => item.empresa)
          catalogo.empresas = [...new Set(empresas)]
          // obtenemos ranchos
          const rancho = data.filter((item) => item.rancho).map((item) => item.rancho)
          catalogo.ranchos = [...new Set(rancho)]
          // obtenemos centros de costo
          const centrosCoste = data.filter((item) => item.centroCoste).map((item) => item.centroCoste)
          catalogo.centrosCoste = [...new Set(centrosCoste)]
          // obtenemos usuarios
          const usuarios = data.map((item) => item.usuario)
          catalogo.usuarios = [...new Set(usuarios)]
        }
        // obtenemos temporadas
        const temporadas = [...new Set(data.map((item) => item.temporada))]
        catalogo.temporadas = temporadas

        console.log(catalogo)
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
