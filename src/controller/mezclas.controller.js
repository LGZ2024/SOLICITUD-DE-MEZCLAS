// Utilidades
import { asyncHandler } from '../utils/asyncHandler.js'
import { NotificationService } from '../services/notification.service.js'
import { ValidationError } from '../utils/CustomError.js'
import { ADMIN_RANCHO_EMPRESA, RANCHOS_CONFIRMACION } from '../config/ranchRules.js'
export class MezclasController {
  constructor ({ mezclaModel, usuarioModel, almacenModel }) {
    this.mezclaModel = mezclaModel
    this.usuarioModel = usuarioModel
    this.almacenModel = almacenModel
  }

  // crear solicitudes
  create = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger // Logger con correlación

    const logContext = {
      operation: 'CREATE_MEZCLA',
      userId: user.id,
      userRole: user.rol,
      name: user.nombre,
      requestBody: {
        ...req.body,
        productos: req.body.productos?.length,
        imagen: req.file ? req.file.filename : null
      }
    }
    // Inicio de operación
    logger.info('Iniciando creación de mezcla', logContext)

    // Validación de datos manejada por middleware Joi en la ruta
    // pasamos los datos de la solicitud al modelo
    const result = await this.mezclaModel.create({
      data: req.body,
      imagen: req.file, // Pasar el archivo al modelo
      idUsuario: user.id,
      rol: user.rol,
      logContext,
      logger
    })

    return res.status(201).json({
      message: result.message,
      idSolicitud: result.idSolicitud
    })
  })

  // eliminar solicitud
  delete = asyncHandler(async (req, res) => {
    const { user } = req.session
    const id = req.params.id
    const logger = req.logger // Logger con correlación

    const logContext = {
      operation: 'ELIMINAR_SOLICITUD_MEZCLA',
      name: user.nombre,
      userId: user.id,
      userRole: user.rol,
      solicitudId: id
    }
    logger.info('Eliminando solicitud', logContext)

    const result = await this.mezclaModel.delete({
      id,
      logContext,
      logger
    })
    logger.info('Solicitud eliminada exitosamente', logContext)

    return res.json({
      message: result.message,
      idSolicitud: result.idSolicitud
    })
  })

  // update solicitud
  update = asyncHandler(async (req, res) => {
    const { user } = req.session
    const id = req.params.idSolicitud
    const logger = req.logger // Logger con correlación

    const logContext = {
      operation: 'ACTUALIZAR_SOLICITUD_MEZCLA',
      name: user.nombre,
      userId: user.id,
      userRole: user.rol,
      solicitudId: id,
      data: { ...req.body }
    }
    logger.info('Actualizando solicitud', logContext)

    const result = await this.mezclaModel.update({
      idSolicitud: id,
      data: req.body,
      logContext,
      logger
    })
    logger.info('Solicitud actualizada exitosamente', logContext)

    return res.json({
      message: result.message,
      idSolicitud: result.idSolicitud
    })
  })

  // registrar solicitudes completadas
  registrarSolicitud = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger // Logger con correlación
    const archivo = req.file // IMAGEN
    const logContext = {
      operation: 'REGISTRAR_SOLICITUD_MEZCLA',
      name: user.nombre,
      userId: user.id,
      userRole: user.rol,
      requestBody: {
        ...req.body,
        imagen: archivo.filename
      }
    }
    // Inicio de operación
    logger.info('Iniciando registro de mezcla', logContext)

    // Validación de datos manejada por middleware Joi en la ruta
    // Convertir productos a JSON si es una cadena
    if (typeof req.body.productos === 'string') {
      req.body.productos = JSON.parse(req.body.productos)
    }
    const result = await this.mezclaModel.registrarSolicitud({
      data: req.body,
      idUsuario: user.id,
      imagen: archivo.filename,
      rol: user.rol,
      logContext,
      logger
    })

    // Log de finalización
    logger.info('Mezcla creada exitosamente', {
      ...logContext,
      solicitudId: result.idSolicitud,
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.status(201).json({
      message: result.message,
      idSolicitud: result.idSolicitud
    })
  })

  //
  estadoProceso = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const logger = req.logger

    const logContext = {
      operation: 'UPDATE_MEZCLA_STATUS_PROCESO',
      solicitudId: idSolicitud,
      name: user.nombre,
      userId: user.id,
      userRole: user.rol,
      id_solocitud: idSolicitud,
      requestBody: {
        status: req.body.status,
        tipo: req.body.tipo,
        totalProductos: req.body.productos?.length
      }
    }

    // Validación inicial
    this.#validarRolYPermisos(user, 'UPDATE_MEZCLAS')

    logger.info('Iniciando actualización de estado', logContext)

    // Actualizar estado
    const result = await this.mezclaModel.estadoProceso({
      id: idSolicitud,
      data: req.body,
      usuario: user,
      logContext,
      logger
    })

    logger.debug('Estado actualizado, obteniendo información del solicitante', {
      ...logContext,
      nuevoEstado: req.body.status
    })

    // Obtener información del solicitante
    const solicitante = await this.usuarioModel.getOneId({
      id: result.idUsuarioSolicita
    })

    if (!solicitante) {
      throw new ValidationError('No se encontró el solicitante')
    }

    // Enviar notificación
    logger.debug('Enviando notificación por correo', {
      ...logContext,
      solicitanteId: result.idUsuarioSolicita
    })

    NotificationService.notifyStatusChange({
      solicitanteId: result.idUsuarioSolicita,
      solicitudId: idSolicitud,
      status: req.body.status,
      usuario: user,
      data: { observaciones: req.body.observaciones }
    }).catch(err => logger.error('[Notification] Error en estadoProceso:', { error: err.message }))

    logger.info('Estado actualizado exitosamente', {
      ...logContext,
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.json({
      success: true,
      message: result.message,
      data: {
        id: result.id,
        status: result.status,
        updatedAt: result.updatedAt
      }
    })
  })

  cerrarSolicitid = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const logger = req.logger // Logger with correlation
    const archivo = req.file
    const logContext = {
      operation: 'Cerrar Solicitud',
      name: user.nombre,
      userId: user.id,
      userRole: user.rol,
      idSolicitud
    }

    logger.info('Iniciando actualización de estado', logContext)

    const result = await this.mezclaModel.cerrarSolicitud({
      imagen: archivo,
      idSolicitud,
      idUsuario: user.id,
      logContext,
      logger
    })

    logger.debug('Notificación enviada', {
      solicitanteId: result.idUsuarioSolicita
    })

    NotificationService.notifyStatusChange({
      solicitanteId: result.idUsuarioSolicita,
      solicitudId: result.id,
      status: result.status,
      usuario: user,
      data: {
        rancho: result.rancho || req.body.rancho,
        descripcion: result.descripcion || req.body.descripcion,
        folio: result.folio || req.body.folio
      }
    }).catch(err => logger.error('[Notification] Error en cerrarSolicitud:', { error: err.message }))

    logger.info('Operación cerrar solicitud exitosa', {
      ...logContext,
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.json({
      success: true,
      message: result.message
    })
  })

  //

  obtenerTablaMezclasEmpresa = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { status } = req.params
    const logger = req.logger
    let params = {}
    const logContext = {
      operation: 'GET_MEZCLAS_EMPRESA',
      userId: user.id,
      userRole: user.rol,
      name: user.nombre,
      status,
      empresa: user.empresa
    }

    logger.info('Iniciando obtención de mezclas', logContext)

    // Validación inicial
    if (!status) {
      logger.warn('Status no proporcionado', logContext)
      throw new ValidationError('El estado es requerido')
    }

    // Parámetros base
    params = {
      status
    }

    // Obtener resultados según rol
    const result = await this.#obtenerMezclasSegunRol(user, params, logContext, logger)

    // Log de finalización
    logger.info('Consulta completada exitosamente', logContext)

    return res.json(result.data || result)
  })

  //
  obtenerStatusId = asyncHandler(async (req, res) => {
    const { user } = req.session
    const status = req.params.status
    const logger = req.logger
    const logContext = {
      operation: 'GET_MEZCLAS_STATUS_ID',
      id_Usuario: user.id,
      rol: user.rol,
      nombre: user.nombre,
      status
    }

    let attributes
    if (status === 'Validacion') {
      attributes = [
        'id', 'ranchoDestino', 'variedad', 'notaMezcla',
        'folio', 'temporada', 'cantidad', 'presentacion',
        'metodoAplicacion', 'descripcion', 'status',
        'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega', 'fechaProgramadaValidacion',
        'convencional', 'intervalo'
      ]
    } else if (status === 'Cancelada') {
      attributes = [
        'id', 'ranchoDestino', 'variedad', 'notaMezcla',
        'folio', 'temporada', 'cantidad', 'presentacion',
        'metodoAplicacion', 'descripcion', 'status',
        'empresa', 'fechaSolicitud', 'fechaAplicacion', 'motivoCancelacion', 'convencional', 'intervalo'
      ]
    } else {
      attributes = [
        'id', 'ranchoDestino', 'variedad', 'notaMezcla',
        'folio', 'temporada', 'cantidad', 'presentacion',
        'metodoAplicacion', 'descripcion', 'status',
        'empresa', 'fechaSolicitud', 'fechaAplicacion', 'imagenEntrega', 'fechaEntrega', 'convencional', 'intervalo'
      ]
    }

    const where = {}

    if (user.rol === 'solicita') {
      where.idUsuarioSolicita = user.id
      where.status = status
    } else if (user.rol === 'mezclador') {
      const almacenes = await this.almacenModel.getAlmacenByAlmacenista(user.id)
      where.status = status
      where.idAlmacen = almacenes.id_almacen
    } else if (user.rol === 'adminMezclador') {
      where.status = status
      where.empresa = user.empresa
    } else if (user.rol === 'administrativo') {
      where.status = status
      if (user.empresa && user.empresa !== 'General') {
        where.empresa = user.empresa
      }
      if (user.ranchos && user.ranchos !== 'General') {
        where.ranchoDestino = user.ranchos
      }
    } else if (user.rol === 'master') {
      where.status = status
    }

    const result = await this.mezclaModel.obtenerStatusId({
      where,
      attributes,
      idUsuario: user.id,
      logContext,
      logger
    })

    logger.info('Consulta completada exitosamente', logContext)
    return res.json(result)
  })

  obtenerTablaMezclasId = asyncHandler(async (req, res) => {
    const { user } = req.session
    const id = req.params.id
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'Obtener mesclas por id',
      username: user.nombre,
      id_usuario: user.id,
      rol: user.rol,
      mezclasId: id
    }

    logger.info('Obtener mesclas por id', 'started', logContext)

    const result = await this.mezclaModel.obtenerTablaMezclasId({
      id,
      usuario: user.nombre,
      logContext,
      logger
    })

    logger.info('Obtener mesclas por id', 'completed', {
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.json(result.data)
  })

  //
  obtenerTablasConfirmar = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'GET_TABLAS_CONFIRMAR',
      userId: user.id,
      username: user.nombre,
      userRole: user.rol,
      userEmpresa: user.empresa
    }

    logger.info('GET_TABLAS_CONFIRMAR started', logContext)

    let result = []
    const status = 'Confirmacion'

    if (user.rol === 'adminMezclador' && user.empresa === ADMIN_RANCHO_EMPRESA.Atemajac) {
      logger.info('GET_TABLAS_CONFIRMAR fetching_bioagricultura', logContext)

      const [res2, res1] = await Promise.all([
        this.mezclaModel.obtenerTablaMezclasRancho({
          status,
          ranchoDestino: RANCHOS_CONFIRMACION[0],
          logContext,
          logger
        }),
        this.mezclaModel.obtenerTablaMezclasUsuario({
          status,
          idUsuarioSolicita: user.id,
          logContext,
          logger
        })
      ])

      if (Array.isArray(res2)) result = result.concat(res2)
      if (Array.isArray(res1)) result = result.concat(res1)
    } else if (user.rol === 'adminMezclador' && user.empresa === ADMIN_RANCHO_EMPRESA['Seccion 7 Fresas']) {
      logger.info('GET_TABLAS_CONFIRMAR fetching_lugar_agricola', logContext)

      const [res2] = await Promise.all([
        this.mezclaModel.obtenerTablaMezclasRancho({
          status,
          ranchoDestino: RANCHOS_CONFIRMACION[1],
          logContext,
          logger
        }),
        this.mezclaModel.obtenerTablaMezclasUsuario({
          status,
          idUsuarioSolicita: user.id,
          logContext,
          logger
        })
      ])
      if (Array.isArray(res2)) result = result.concat(res2)
    } else if (user.rol === 'adminMezclador' && user.empresa) {
      // Aqui se podria agregar mas logica para otros tipos de empresas
      const [res2, res1] = await Promise.all([
        this.mezclaModel.obtenerTablaMezclasEmpresa({
          status,
          empresa: user.empresa,
          logContext,
          logger
        }),
        this.mezclaModel.obtenerTablaMezclasUsuario({
          status,
          idUsuarioSolicita: user.id,
          logContext,
          logger
        })
      ])

      if (Array.isArray(res2)) result = result.concat(res2)
      if (Array.isArray(res1)) result = result.concat(res1)
    } else if (user.rol === 'master') {
      result = await this.mezclaModel.obtenerTablaMezclasAll({ status, rol: user.rol, logContext, logger })
    }
    const uniqueResults = this.#eliminarDuplicados(result)

    logger.info('GET_TABLAS_CONFIRMAR', 'completed', {
      resultCount: uniqueResults.length,
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.json(uniqueResults)
  })

  //
  mezclaConfirmar = asyncHandler(async (req, res) => {
    const { user } = req.session
    const idSolicitud = req.params.idSolicitud
    const logger = req.logger

    const logContext = {
      operation: 'CONFIRM_MEZCLA',
      userId: user.id,
      userRole: user.rol,
      username: user.nombre,
      solicitudId: idSolicitud,
      requestBody: {
        status: req.body.status,
        tipo: req.body.tipo
      }
    }

    logger.info('CONFIRM_MEZCLA started', logContext)

    const response = await this.mezclaModel.mezclaConfirmar({
      idSolicitud,
      data: req.body,
      usuario: user,
      logContext,
      logger
    })

    if (response.idUsuarioValida) {
      NotificationService.notifyReevaluacion({
        mezcladorId: response.idUsuarioValida,
        solicitudId: response.solicitudId,
        usuario: user,
        data: {
          folio: response.folio,
          cantidad: response.cantidad,
          presentacion: response.presentacion,
          metodoAplicacion: response.metodoAplicacion,
          motivo: response.motivo,
          comentario: response.comentario
        }
      }).catch(err => logger.error('[Notification] Error en reevaluacion:', { error: err.message }))
    }

    logger.info('CONFIRM_MEZCLA completed', logContext)

    return res.json({
      success: true,
      message: response.message
    })
  })

  obtenerTablasCancelada = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'GET_CANCELLED_MEZCLAS',
      username: user.nombre,
      userId: user.id,
      userRole: user.rol
    }
    logger.info('GET_CANCELLED_MEZCLAS started', logContext)

    const resultado = await this.mezclaModel.obtenerTablaMezclasCancelada({
      idUsuario: user.id,
      rol: user.rol,
      empresa: user.empresa,
      logContext,
      logger
    })

    logger.info('GET_CANCELLED_MEZCLAS completed', {
      resultCount: Array.isArray(resultado) ? resultado.length : 0,
      duration: Date.now() - new Date(logContext.timestamp).getTime()
    })

    return res.json(resultado)
  })

  validacion = asyncHandler(async (req, res) => {
    const { user } = req.session
    const data = req.body
    const logger = req.logger

    const logContext = {
      operation: 'Confirmacion de mezcla',
      username: user.nombre,
      userId: user.id,
      userRole: user.rol,
      requestBody: data
    }

    logger.info('VALIDATE_MEZCLA started', logContext)

    const result = await this.mezclaModel.validacion({
      data,
      idUsuario: user.id,
      user,
      logContext,
      logger
    })

    // Notificar fuera de la transacción
    for (const r of result.resultados || []) {
      const notif = r.notificaciones
      if (!notif) continue

      try {
        let mezcladores = []
        if (notif.idAlmacen) {
          mezcladores = await this.almacenModel.getUsuariosByAlmacen(notif.idAlmacen)
        } else {
          const targets = await NotificationService.determinarDestinatarios({
            rancho: notif.ranchoDestino,
            empresa: notif.empresa,
            user
          })
          mezcladores = targets
        }

        const solicitante = await this.usuarioModel.getOneId({ id: notif.idUsuarioSolicita })
        if (mezcladores?.length && solicitante) {
          await NotificationService.enviarCorreoNotificacion({
            ress: mezcladores,
            solicitud: r.idSolicitud,
            user,
            requestData: notif,
            logger,
            logContext
          })
        }
      } catch (err) {
        logger.error('[Notificacion] Error en validacion:', { error: err.message, solicitudId: r.idSolicitud })
      }
    }

    logger.info('VALIDATE_MEZCLA Finish')
    return res.json(result)
  })

  validaciones = asyncHandler(async (req, res) => {
    const { user } = req.session
    const data = req.body
    const logger = req.logger // Logger with correlation
    const { idSolicitud } = req.params

    const logContext = {
      operation: 'Validar solicitudes',
      username: user.nombre,
      id_usuario: user.id,
      rol: user.rol,
      id_solicitud: idSolicitud,
      requestBody: data
    }

    logger.info('VALIDATE_MEZCLA started', logContext)

    const result = await this.mezclaModel.validaciones({
      idSolicitud,
      data,
      user,
      logContext,
      logger
    })

    // Usar NotificationService
    const notificationTargets = await NotificationService.determinarDestinatarios({
      rancho: result.solicitud.ranchoDestino,
      empresa: result.solicitud.empresa,
      user
    })

    logger.info('Notificaciones enviadas', {
      ...logContext,
      count: notificationTargets.length
    })

    await NotificationService.enviarCorreoNotificacion({
      ress: notificationTargets, // El servicio espera 'ress' o array directo? revisemos servicio: espera {ress} en determinar y {ress} en enviar.
      solicitud: idSolicitud,
      user,
      requestData: result.solicitud.dataValues || result.solicitud,
      logger,
      logContext
    })

    logger.info('VALIDATE_MEZCLA Finish')
    return res.json(result)
  })

  cancelar = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const data = req.body
    const logger = req.logger

    const logContext = {
      operation: 'CANCEL_MEZCLA',
      username: user.nombre,
      userId: user.id,
      solicitudId: idSolicitud,
      requestBody: data
    }

    logger.info('CANCEL_MEZCLA INICIADO', logContext)

    const result = await this.mezclaModel.cancelar({
      idSolicitud,
      data,
      idUsuario: user.id,
      logContext,
      logger,
      rol: user.rol
    })

    if (user.rol !== 'solicita' && result.idUsuarioSolicita) {
      NotificationService.notifyCancelacion({
        solicitanteId: result.idUsuarioSolicita,
        solicitudId: result.solicitudId,
        usuario: user,
        data: { motivo: result.motivo, ranchoDestino: result.ranchoDestino }
      }).catch(err => logger.error('[Notification] Error en cancelacion:', { error: err.message }))
    }

    logger.info('CANCEL_MEZCLA COMPLETADO', { ...logContext })

    return res.json(result)
  })

  programacion = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const data = req.body
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'PROGRAM_MEZCLA',
      username: user.nombre,
      userId: user.id,
      solicitudId: idSolicitud,
      requestBody: data
    }

    logger.info('PROGRAM_MEZCLA INICIADO', logContext)

    const result = await this.mezclaModel.programacion({
      idSolicitud,
      data,
      idUsuario: user.id,
      logContext,
      logger,
      rol: user.rol
    })

    logger.info('PROGRAM_MEZCLA COMPLETADO', { ...logContext })

    return res.json(result)
  })

  duplicar = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'DUPLICATE_MEZCLA',
      username: user.nombre,
      userId: user.id,
      solicitudId: idSolicitud
    }

    logger.info('DUPLICATE_MEZCLA INICIADO', logContext)

    const result = await this.mezclaModel.duplicar({
      idSolicitud,
      idUsuario: user.id,
      logContext,
      logger,
      rol: user.rol
    })

    logger.info('DUPLICATE_MEZCLA COMPLETADO', { ...logContext })

    return res.json(result)
  })

  revalidacion = asyncHandler(async (req, res) => {
    const { user } = req.session
    const { idSolicitud } = req.params
    const data = req.body
    const logger = req.logger // Logger with correlation

    const logContext = {
      operation: 'REVALIDATE_MEZCLA',
      username: user.nombre,
      userId: user.id,
      solicitudId: idSolicitud,
      requestBody: data
    }

    logger.info('REVALIDATE_MEZCLA INICIADO', logContext)

    const result = await this.mezclaModel.revalidacion({
      idSolicitud,
      logContext,
      logger
    })
    logger.info('REVALIDATE_MEZCLA COMPLETADO', { ...logContext })

    return res.json(result)
  })

  catalogoSolicitudes = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger // Logger with correlation

    const logContext = {
      operacion: 'CATALOGO_MEZCLAS',
      usuario: user.nombre,
      userId: user.id,
      rol: user.rol,
      empresa: user.empresa,
      ranchos: user.ranchos,
      username: user.nombre
    }

    logger.info('CATALOGO_MEZCLAS INICIADO', logContext)

    const result = await this.mezclaModel.catalogoSolicitudes({
      logContext,
      logger,
      rol: user.rol
    })

    logger.debug(result)
    logger.info('CATALOGO_MEZCLAS COMPLETADO', { ...logContext })

    return res.json(result)
  })

  #eliminarDuplicados = (array) => {
    const uniqueIds = new Set()
    return array.filter(item => {
      if (!uniqueIds.has(item.id)) {
        uniqueIds.add(item.id)
        return true
      }
      return false
    })
  }

  #obtenerMezclasSegunRol = async (user, params, logContext, logger) => {
    const { status, idUsuario } = params

    switch (user.rol) {
      case 'mezclador':
        return await this.#obtenerMezclasParaMezclador(user, params, logContext, logger)
      case 'solicita':
        if (status === 'Validacion') {
          return await this.mezclaModel.obtenerTablaMezclasUsuario({
            status,
            idUsuarioSolicita: idUsuario,
            validacion: false,
            logContext,
            logger
          })
        } else {
          return await this.mezclaModel.obtenerTablaMezclasUsuario({
            status,
            idUsuarioSolicita: idUsuario,

            logContext,
            logger
          })
        }
      case 'solicita2':
        return await this.mezclaModel.obtenerTablaMezclasEmpresa({
          status,
          empresa: user.empresa,
          idUsuario
        })
      case 'supervisor':
        return await this.mezclaModel.getAll()
      case 'administrativo':
        return await this.#obtenerMezclasParaAdministrativo(user, params, logContext, logger)
      case 'adminMezclador':
        return await this.mezclaModel.obtenerTablaMezclasUsuario({
          status,
          idUsuarioSolicita: idUsuario,
          validacion: false,
          logContext,
          logger
        })

      case 'master':
        return await this.mezclaModel.getAllGeneral({ status: params.status, confirmacion: params.confirmacion, logger, logContext })

      default:
        logger.warn('Rol no autorizado', { ...logContext, rol: user.rol })
        throw new ValidationError('Rol no autorizado')
    }
  }

  #obtenerMezclasParaAdministrativo = async (user, params, logContext, logger) => {
    const { status, confirmacion, idUsuario } = params

    logger.debug('Obteniendo mezclas para administrativo', {
      ...logContext,
      empresa: user.empresa,
      ranchos: user.ranchos
    })

    if (user.empresa === 'General' && user.ranchos) {
      return await this.mezclaModel.getAllGeneral({
        status,
        confirmacion,
        idUsuario
      })
    }

    const [mezclasPorEmpresa, mezclasPorUsuario] = await Promise.all([
      this.mezclaModel.obtenerTablaMezclasEmpresa({
        status,
        empresa: user.empresa,
        confirmacion,
        idUsuario,
        logContext,
        logger
      }),
      this.mezclaModel.obtenerTablaMezclasUsuario({
        status,
        idUsuarioSolicita: idUsuario,
        confirmacion,
        logContext,
        logger
      })
    ])

    return this.#combinarYFiltrarResultados([
      mezclasPorEmpresa || [],
      mezclasPorUsuario || []
    ])
  }

  #obtenerMezclasParaMezclador = async (user, params, logContext, logger) => {
    const { status, confirmacion, idUsuario } = params
    if (user.ranchos === 'General') {
      return await this.mezclaModel.obtenerTablaMezclasEmpresa({
        status,
        empresa: user.empresa,
        confirmacion,
        idUsuario,
        logContext,
        logger
      })
    }

    if (RANCHOS_CONFIRMACION.includes(user.ranchos)) {
      const [mezclasRancho, mezclasEmpresa] = await Promise.all([
        this.mezclaModel.obtenerTablaMezclasRancho({
          status,
          ranchoDestino: user.ranchos,
          confirmacion,
          validacion: true,
          idUsuario,
          logContext,
          logger
        }),
        this.mezclaModel.obtenerTablaMezclasEmpresa({
          status,
          empresa: 'Lugar Agricola',
          confirmacion,
          idUsuario,
          logContext,
          logger
        })
      ])

      return this.#combinarYFiltrarResultados([
        mezclasRancho || [],
        mezclasEmpresa || []
      ])
    }

    return await this.mezclaModel.obtenerTablaMezclasRancho({
      status,
      ranchoDestino: user.ranchos,
      confirmacion,
      idUsuario,
      logContext,
      logger
    }) || []
  }

  #combinarYFiltrarResultados = (arrays) => {
    const resultados = arrays.flat()
    return resultados.length > 0 ? this.#eliminarDuplicados(resultados) : []
  }

  // Helper adicional para validar roles y permisos
  #validarRolYPermisos = (user, operacion) => {
    const rolesPermitidos = {
      GET_MEZCLAS: ['mezclador', 'solicita', 'solicita2', 'supervisor', 'administrativo', 'adminMezclador', 'master'],
      VALIDATE_MEZCLAS: ['adminMezclador', 'supervisor', 'master'],
      CONFIRM_MEZCLAS: ['adminMezclador', 'master'],
      CANCEL_MEZCLAS: ['adminMezclador', 'supervisor', 'master'],
      UPDATE_MEZCLAS: ['adminMezclador', 'supervisor', 'administrativo', 'mezclador', 'master']
    }

    if (!rolesPermitidos[operacion]?.includes(user.rol)) {
      throw new ValidationError(`No tienes permisos para ${operacion}`)
    }
  }
}
