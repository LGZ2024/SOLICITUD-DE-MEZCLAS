import { SolicitudProductos } from '../schema/solicitud_receta.js'
import { Solicitud } from '../schema/mezclas.js'
import { Usuario } from '../schema/usuarios.js'
import { Productos } from '../schema/productos.js' // Asegúrate de importar el modelo de Usuario
// utlis
import logger from '../utils/logger.js'
import { NotFoundError, ValidationError, DatabaseError, CustomError } from '../utils/CustomError.js'
import { DbHelper } from '../utils/dbHelper.js'
import { enviarCorreo } from '../config/smtp.js'
import { PushService } from '../services/push.service.js'
export class ProductosSolicitudModel {
  // crear asistencia

  static async obtenerProductosSolicitud ({ idSolicitud, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        const productosSolicitud = await SolicitudProductos.findAll({
          where: {
            id_solicitud: idSolicitud
          },
          include: [
            {
              model: Productos, // producto
              attributes: ['nombre', 'id_sap'] // Campos que quieres obtener del usuario
            }
          ],
          attributes: [
            'id',
            'id_solicitud',
            'id_producto',
            'unidad_medida',
            'cantidad'
          ]
        })

        // Transformar los resultados
        const resultadosFormateados = productosSolicitud.map(productos => {
          const m = productos.toJSON()
          return {
            id_receta: m.id,
            id_solicitud: m.id_solicitud,
            id_sap: m.producto.id_sap,
            nombre_producto: m.producto && m.producto.nombre ? m.producto.nombre : 'Producto no encontrado',
            unidad_medida: m.unidad_medida,
            cantidad: m.cantidad
          }
        })

        // Devolver los resultados
        return resultadosFormateados || []
      } catch (e) {
        logger.logError(e, {
          ...logContext,
          error: e.message
        })
        if (e instanceof CustomError) throw e
        throw new DatabaseError('Error al obtener las mezclas')
      }
    })
  }

  static async obtenerTablaMezclasId ({ id, logContext, logger }) {
    return await DbHelper.executeQuery(async () => {
      try {
        // Consulta para obtener las mezclas filtradas por empresa y status
        const mezclas = await SolicitudProductos.findAll({
          where: {
            id
          },
          include: [
            {
              model: Productos, // Modelo de Usuario
              attributes: ['nombre'] // Campos que quieres obtener del usuario
            }
          ],
          attributes: [
            'id',
            'ranchoDestino',
            'variedad',
            'folio',
            'temporada',
            'cantidad',
            'presentacion',
            'metodoAplicacion',
            'descripcion',
            'status',
            'empresa',
            'fechaSolicitud',
            'imagenSolicitud'
          ]
        })

        // Verificar si se encontraron resultados
        if (mezclas.length === 0) {
          throw new NotFoundError('No se encontraron mezclas para los criterios especificados')
        }

        // Transformar los resultados
        const resultadosFormateados = mezclas.map(mezcla => {
          const m = mezcla.toJSON()
          return {
            id: m.id,
            Solicita: m.usuario ? m.usuario.nombre : 'Usuario no encontrado',
            fechaSolicitud: m.fechaSolicitud,
            ranchoDestino: m.ranchoDestino,
            empresa: m.empresa,
            centroCoste: m.centrocoste ? m.centrocoste.centroCoste : 'Centro no encontrado',
            variedad: m.variedad,
            FolioReceta: m.folio,
            temporada: m.temporada,
            cantidad: m.cantidad,
            prensetacion: m.presentacion,
            metodoAplicacion: m.metodoAplicacion,
            imagen: m.imagenSolicitud,
            descripcion: m.descripcion,
            status: m.status
          }
        })

        // Devolver los resultados
        return {
          message: 'Mezclas obtenidas correctamente',
          data: resultadosFormateados
        }
      } catch (e) {
        logger.logError(e, {
          ...logContext,
          error: e.message
        })
        if (e instanceof CustomError) throw e
        throw new DatabaseError('Error al obtener las mezclas')
      }
    })
  }

  static async obtenerProductoNoDisponibles ({ idSolicitud }) {
    try {
      const productoSolicitud = await SolicitudProductos.findAll({
        where: {
          id_solicitud: idSolicitud,
          status: 0
        },
        include: [
          {
            model: Productos, // producto
            attributes: ['nombre', 'id_sap'] // Campos que quieres obtener del usuario
          }
        ],
        attributes: [
          'id_solicitud',
          'id_producto',
          'unidad_medida',
          'cantidad'
        ]
      })

      // Verificar si se encontraron resultados
      if (productoSolicitud.length === 0) {
        throw new NotFoundError('No se encontraron productos para los criterios especificados')
      }

      // Transformar los resultados
      const resultadosFormateados = productoSolicitud.map(productos => {
        const m = productos.toJSON()
        return {
          id_solicitud: m.id_solicitud,
          id_sap: m.producto.id_sap,
          nombre_producto: m.producto && m.producto.nombre ? m.producto.nombre : 'Producto no encontrado',
          unidad_medida: m.unidad_medida,
          cantidad: m.cantidad
        }
      })

      // Devolver los resultados
      return resultadosFormateados
    } catch (e) {
      if (e instanceof CustomError) throw e
      throw new DatabaseError('Error al obtener los producto solicitud')
    }
  }

  static async create ({ data, idUsuario, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        // Validación inicial de datos
        this.validarDatosProducto(data)

        // Verificar si el producto ya existe
        const productoExistente = await SolicitudProductos.findOne({
          where: {
            id_solicitud: data.idSolicitud,
            id_producto: data.producto
          }
        })

        if (productoExistente) {
          logger.warn('Intento de crear producto duplicado', {
            ...logContext,
            productoId: data.producto
          })
          throw new ValidationError('Producto ya existe en la solicitud')
        }

        logger.logOperation('Creando nuevo producto', 'iniciando', {
          ...logContext,
          producto: data.producto
        })

        // Crear el producto
        const nuevoProducto = await SolicitudProductos.create({
          id_solicitud: data.idSolicitud,
          id_producto: data.producto,
          unidad_medida: data.unidadMedida,
          cantidad: data.cantidad
        }, { transaction })

        logger.logOperation('Producto creado exitosamente', 'finalizado', {
          ...logContext,
          productoId: nuevoProducto.id,
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })

        return {
          status: 'success',
          message: `Producto procesado exitosamente: ${data.producto}`,
          data: {
            id: nuevoProducto.id,
            idSolicitud: nuevoProducto.id_solicitud,
            producto: nuevoProducto.id_producto
          }
        }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          error: error.message
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al procesar producto', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }

  static async EliminarPorducto ({ id, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('ELIMINAR_PRODUCTO_MODELO', 'started', logContext)
        // validamos que el id sea un numero
        if (isNaN(id)) throw new ValidationError('El id debe ser un numero')

        // Comprobar que el producto exista
        const producto = await SolicitudProductos.findByPk(id) // Usar findByPk correctamente
        if (!producto) throw new NotFoundError(`Producto con ID ${id} no encontrado`)

        // Eliminar el producto
        await producto.destroy({ transaction })

        logger.logOperation('ELIMINAR_PRODUCTO_MODELO completed', logContext, {
          duration: Date.now() - new Date(logContext.timestamp).getTime()
        })
        return { message: `Producto eliminado correctamente con id ${id}` }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          stack: error.stack
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al actualizar estados de productos', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }

  /**
   * Actualiza el estado de los productos y crea notificaciones relacionadas
   */
  static async actualizarEstado ({ user, idSolicitud, data, idUsuarioMezcla, logContext, logger }) {
    return await DbHelper.withTransaction(async (transaction) => {
      try {
        logger.logOperation('ACTUALIZAR_ESTADO_PRODUCTOS MODELO', 'started', {
          ...logContext
        })
        // Validación inicial
        await this.#validarDatosActualizacion(data, idUsuarioMezcla)

        // Procesar estados
        const resultado = await this.#procesarActualizacionEstados({
          user,
          idSolicitud,
          idUsuarioMezcla,
          data,
          transaction,
          logContext,
          logger
        })

        logger.logOperation('ACTUALIZAR_ESTADO_PRODUCTOS MODELO', 'completed', {
          ...logContext,
          duration: Date.now() - new Date(logContext.timestamp).getTime(),
          ...resultado
        })

        return { ...resultado }
      } catch (error) {
        logger.logError(error, {
          ...logContext,
          error: error.message
        })

        if (error instanceof CustomError) throw error

        throw new DatabaseError('Error al actualizar estados de productos', {
          originalError: error.message,
          context: logContext
        })
      }
    })
  }

  // Método auxiliar para validación
  static validarDatosProducto (data) {
    const errores = []

    if (!data.idSolicitud) errores.push('El ID de solicitud es requerido')
    if (!data.producto) errores.push('El ID de producto es requerido')
    if (!data.unidadMedida) errores.push('La unidad de medida es requerida')
    if (!data.cantidad || data.cantidad <= 0) errores.push('La cantidad debe ser mayor a 0')

    if (errores.length > 0) {
      throw new ValidationError('Datos de producto inválidos', { details: errores })
    }
  }

  static async procesarEstadosProductos ({ data, noExistencia, transaction }) {
    try {
      const idsRecetas = data.estados.map(e => e.id_receta)
      const recetas = await SolicitudProductos.findAll({
        where: { id_receta: idsRecetas },
        transaction
      })
      const recetaMap = Object.fromEntries(recetas.map(r => [r.id_receta, r]))

      for (const estado of data.estados) {
        if (!estado.existe) {
          noExistencia.push({ id_receta: estado.id_receta })
        }
        const receta = recetaMap[estado.id_receta]
        if (!receta) {
          throw new Error(`Producto ${estado.id_receta} no encontrado`)
        }
        receta.status = estado.existe
      }

      for (const receta of Object.values(recetaMap)) {
        await receta.save({ transaction })
      }

      return recetas[recetas.length - 1] || null
    } catch (error) {
      logger.error(error)
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al procesar estados productos')
    }
  }

  static async actualizarSolicitudYNotificacion ({ id, idUsuarioMezcla, status, mensaje, motivoCancelacion, transaction }) {
    logger.info('Actualizando solicitud y notificación', { id, idUsuarioMezcla, mensaje, status })
    try {
      const solicitud = await Solicitud.findByPk(id, {
        transaction,
        lock: true // Bloqueo explícito
      })
      if (!solicitud) throw new NotFoundError('No se encontró la solicitud')

      solicitud.idUsuarioMezcla = idUsuarioMezcla
      if (mensaje) solicitud.respuestaMezclador = mensaje
      if (motivoCancelacion) solicitud.motivoCancelacion = motivoCancelacion
      if (status) solicitud.status = status

      await solicitud.save({ transaction })
    } catch (error) {
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al actualizar solicitud y notificacion')
    }
  }

  static async obtenerProductosNoDisponibles (noExistencia) {
    const idsRecetas = noExistencia.map(item => item.id_receta)
    try {
      const productos = await SolicitudProductos.findAll({
        where: { id_receta: idsRecetas },
        include: [{
          model: Productos,
          attributes: ['nombre']
        }],
        attributes: [
          'id_producto',
          'unidad_medida',
          'cantidad']
      })
      // Verificar si se encontraron resultados
      if (productos.length === 0) {
        throw new NotFoundError('No se encontraron productos para los criterios especificados')
      }

      return productos.map(item => ({
        id_producto: item.id_producto,
        nombre_producto: item.producto?.nombre || 'Producto no encontrado',
        unidad_medida: item.unidad_medida,
        cantidad: item.cantidad
      }))
    } catch (error) {
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al obtener productos no disponibles')
    }
  }

  static async obtenerDatosUsuarioSolicitante (idSolicitud) {
    try {
      const usuarios = await Solicitud.findAll({
        where: { id: idSolicitud },
        include: [{
          model: Usuario,
          attributes: ['id', 'nombre', 'email']
        }],
        attributes: ['folio', 'idUsuarioSolicita']
      })
      // Verificar si se encontraron resultados
      if (usuarios.length === 0) {
        throw new NotFoundError('No se encontraron usuarios para los criterios especificados')
      }

      return usuarios.map(item => ({
        nombre: item.usuario?.nombre || 'No se encontró Nombre',
        email: item.usuario?.email || 'No se encontró Correo',
        idUsuarioSolicita: item.idUsuarioSolicita
      }))
    } catch (error) {
      logger.error(error)
      if (error instanceof CustomError) throw error
      throw new DatabaseError('Error al obtener datos usuario solicitante')
    }
  }

  // Métodos privados auxiliares
  static async #validarDatosActualizacion (data, idUsuarioMezcla) {
    if (!data?.estados?.length || !idUsuarioMezcla) {
      throw new ValidationError('Datos requeridos no proporcionados')
    }
  }

  static async #procesarActualizacionEstados ({ user, idSolicitud, idUsuarioMezcla, data, transaction, logContext, logger }) {
    const noExistencia = []

    logger.info('Procesando actualización de estados', { estados: data.estados })
    // Si hay productos no existentes
    if (data.estados.some(estado => !estado.existe)) {
      return this.#procesarProductosNoExistentes({
        user,
        idSolicitud,
        data,
        noExistencia,
        transaction,
        logContext
      })
    } else if (data.estados.every(estado => estado.existe)) {
      logger.info('Todos los productos existen')
      // Si todos los productos existen
      logger.info('Procesando todos los productos existen')

      return this.#procesarProductosExistentes({ user, idSolicitud, idUsuarioMezcla, status: 'Proceso', data, noExistencia, transaction, logger, logContext })
      // logger.info('Procesado todos los productos existen', { data, noExistencia })
    }
    return { message: 'Mezcla Guardada correctamente' }
  }

  static async #procesarProductosNoExistentes ({ user, idSolicitud, data, noExistencia, transaction, logContext }) {
    logger.info('Procesando productos no existentes', { data, noExistencia })
    const receta = await this.procesarEstadosProductos({ idSolicitud, data, noExistencia, transaction })
    logger.info('Receta obtenida', { receta })

    if (!receta?.dataValues?.id) {
      throw new NotFoundError('No se pudo obtener el ID de la solicitud')
    }

    await this.actualizarSolicitudYNotificacion({
      id: receta.dataValues.id_solicitud,
      idUsuarioMezcla: logContext.userId,
      mensaje: data.mensaje,
      motivoCancelacion: data.motivo || data.mensaje,
      transaction
    })
    const datosUsuario = await this.obtenerDatosUsuarioSolicitante(idSolicitud)

    if (noExistencia.length > 0) {
      const productosNoDisponibles = await this.obtenerProductosNoDisponibles(noExistencia)

      await enviarCorreo({
        type: 'notificacion',
        email: datosUsuario[0].email,
        nombre: datosUsuario[0].nombre,
        solicitudId: idSolicitud,
        data: productosNoDisponibles,
        usuario: user
      })

      // ── Push al solicitante en paralelo ──
      PushService.enviarPush({
        userIds: datosUsuario[0].idUsuarioSolicita,
        type: 'notificacion',
        data: { solicitudId: idSolicitud }
      }).catch(err => logger.error('[Push] Error en notificacion sin stock:', { error: err.message }))
    }
    return {
      message: 'Notificación enviada correctamente'
    }
  }

  static async #procesarProductosExistentes ({ user, idSolicitud, idUsuarioMezcla, status, data, noExistencia, transaction, logger, logContext }) {
    logger.info('Procesando productos existentes', { data, noExistencia })
    const receta = await this.procesarEstadosProductos({ data, noExistencia, transaction })
    logger.info('Receta obtenida', { receta })

    logger.info('Receta IDS', { id_solicitud: receta.id_solicitud, ID: receta.dataValues.id })

    if (!receta) {
      throw new NotFoundError('No se pudo obtener el ID de la solicitud')
    }

    await this.actualizarSolicitudYNotificacion({
      id: receta.dataValues.id_solicitud || receta.id_solicitud || idSolicitud,
      idUsuarioMezcla,
      status,
      transaction
    })
    const datosUsuario = await this.obtenerDatosUsuarioSolicitante(idSolicitud)
    await enviarCorreo({
      type: 'status',
      email: datosUsuario[0].email,
      nombre: datosUsuario[0].nombre,
      solicitudId: idSolicitud,
      status,
      usuario: user,
      data: {
        observaciones: data.observaciones,
        fecha: new Date().toISOString()
      }
    })

    // ── Push al solicitante en paralelo ──
    PushService.enviarPush({
      userIds: datosUsuario[0].idUsuarioSolicita,
      type: 'status',
      data: { solicitudId: idSolicitud, status }
    }).catch(err => logger.error('[Push] Error en status update:', { error: err.message }))

    return {
      message: 'Mezcla Guardada correctamente 1'
    }
  }
} // fin modelo
