import {
  ValidationError,
  NotFoundError,
  CustomError,
  MezclaOperationError
} from '../../utils/CustomError.js'
import logger from '../../utils/logger.js'
import { Solicitud } from '../../schema/mezclas.js'
import { SolicitudProductos } from '../../schema/solicitud_receta.js'
import { CentroCosteModel } from '../../models/centro.models.js'

export function _validarDatos (datos = {}, camposRequeridos = []) {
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

export async function _ejecutarTransaccion (operacion, callback, logContext, transaction) {
  try {
    const resultado = await callback(transaction)
    return resultado
  } catch (error) {
    logger.logDBTransaction(operacion, 'rolled_back', {
      error: error.message,
      correlationId: logContext.correlationId || logger.generateCorrelationId()
    })
    throw error
  }
}

export async function _procesarVariedades ({ data, transaction }) {
  if (data.variedad !== 'todo') {
    return {
      variedad: data.variedad,
      porcentajes: '100'
    }
  }

  const variedades = await CentroCosteModel.getVariedadPorCentroCoste({
    id: data.centroCoste
  })

  const { variedadesFiltradas, porcentajesFiltrados } = _filtrarVariedades(
    variedades[0].dataValues
  )

  logger.debug('variedadesFiltradas', variedadesFiltradas)
  logger.debug('porcentajesFiltrados', porcentajesFiltrados)

  return {
    variedad: variedadesFiltradas.join(','),
    porcentajes: porcentajesFiltrados.join(',')
  }
}

export function _filtrarVariedades (datos) {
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

export async function _procesarProductos ({ productos, idSolicitud, transaction }) {
  logger.debug('=== DEBUG #procesarProductos ===')
  logger.debug('idSolicitud recibido:', idSolicitud)
  logger.debug('productos recibidos:', productos)
  logger.debug('transaction activa:', !!transaction)

  if (!idSolicitud) {
    throw new Error('idSolicitud es requerido y no puede ser nulo o undefined')
  }

  const productosValidos = productos.filter(producto =>
    producto.id_producto &&
    producto.unidad_medida &&
    producto.cantidad
  )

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

export async function _crearSolicitudBase ({ data, variedad, porcentajes, idUsuario, rol, imagen, transaction }) {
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

export async function _crearSolicitudBaseAdmin ({ data, variedad, porcentajes, idUsuario, imagen, transaction }) {
  let solicitudData = {}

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

export async function _buscarSolicitud ({ id, transaction }) {
  const solicitud = await Solicitud.findByPk(id, { transaction })

  if (!solicitud) {
    throw new NotFoundError(`Solicitud con ID ${id} no encontrada`, {
      solicitudId: id
    })
  }

  return solicitud
}

export async function _actualizarSolicitud ({ solicitud, data, idUsuario, transaction, logContext }) {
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

export async function _procesarSolicitud ({ estado, idUsuario, user, transaction, logger: log, logContext }) {
  try {
    log.info('Buscando solicitud', {
      ...logContext,
      id_solicitud: estado.id_solicitud
    })
    const solicitud = await Solicitud.findByPk(estado.id_solicitud, { transaction })
    if (!solicitud) {
      throw new NotFoundError(`Solicitud ${estado.id_solicitud} no encontrada`)
    }

    log.debug('Actualizando solicitud', {
      ...estado
    })

    solicitud.status = 'Pendiente'
    solicitud.idUsuarioValida = idUsuario

    if (estado.idAlmacen) {
      solicitud.idAlmacen = estado.idAlmacen
    }

    await solicitud.save({ transaction })

    return {
      idSolicitud: estado.id_solicitud,
      empresa: solicitud.empresa,
      status: 'procesado',
      notificaciones: {
        idAlmacen: solicitud.idAlmacen,
        ranchoDestino: solicitud.ranchoDestino,
        empresa: solicitud.empresa,
        folio: solicitud.folio,
        cantidad: solicitud.cantidad,
        presentacion: solicitud.presentacion,
        metodoAplicacion: solicitud.metodoAplicacion,
        idUsuarioSolicita: solicitud.idUsuarioSolicita,
        idUsuarioValida: idUsuario
      }
    }
  } catch (error) {
    log.error('Error procesando solicitud', {
      ...logContext,
      solicitudId: estado.id_solicitud,
      error: error.message
    })

    throw error
  }
}

export async function _ejecutarConsulta (operacion, callback, logContext) {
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
