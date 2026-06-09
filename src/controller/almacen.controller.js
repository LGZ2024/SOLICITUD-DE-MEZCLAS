import { asyncHandler } from '../utils/asyncHandler.js'
import { AlmacenModel } from '../models/almacen.models.js'

export class AlmacenController {
  getAlmacenesByUsuario = asyncHandler(async (req, res) => {
    const { user } = req.session
    const logger = req.logger

    const logContext = {
      operation: 'GET_ALMACENES_BY_USUARIO',
      userId: user?.id
    }

    logger.info('Obteniendo almacenes por usuario', logContext)

    const almacenes = await AlmacenModel.getAlmacenesByUsuario(parseInt(user?.id))

    return res.json({
      message: 'Almacenes obtenidos correctamente',
      almacenes
    })
  })

  getAllAlmacenes = asyncHandler(async (req, res) => {
    const logger = req.logger

    logger.info('Obteniendo todos los almacenes')

    const almacenes = await AlmacenModel.getAllAlmacenes()

    return res.json({
      message: 'Almacenes obtenidos correctamente',
      almacenes
    })
  })

  getAlmacenesConUsuarios = asyncHandler(async (req, res) => {
    const logger = req.logger

    logger.info('Obteniendo almacenes con usuarios')

    const almacenes = await AlmacenModel.getAlmacenesConUsuarios()

    return res.json({
      message: 'Almacenes con usuarios obtenidos correctamente',
      almacenes
    })
  })

  asignarAlmacen = asyncHandler(async (req, res) => {
    const { idUsuario, idAlmacen } = req.body
    const logger = req.logger

    const logContext = {
      operation: 'ASIGNAR_ALMACEN',
      idUsuario,
      idAlmacen
    }

    logger.info('Asignando almacen a usuario', logContext)

    const result = await AlmacenModel.asignarAlmacen(parseInt(idUsuario), parseInt(idAlmacen))

    return res.json({
      message: result.created ? 'Almacen asignado correctamente' : 'El usuario ya tiene este almacen asignado',
      ...result
    })
  })

  quitarAlmacen = asyncHandler(async (req, res) => {
    const { idUsuario, idAlmacen } = req.body
    const logger = req.logger

    const logContext = {
      operation: 'QUITAR_ALMACEN',
      idUsuario,
      idAlmacen
    }

    logger.info('Quitando almacen de usuario', logContext)

    const result = await AlmacenModel.quitarAlmacen(parseInt(idUsuario), parseInt(idAlmacen))

    return res.json({
      message: result ? 'Almacen removido correctamente' : 'No se encontro la asignacion',
      success: result
    })
  })

  asignarUsuarioAlmacen = asyncHandler(async (req, res) => {
    const { idUsuario, idAlmacen } = req.body
    const logger = req.logger

    const logContext = {
      operation: 'ASIGNAR_USUARIO_ALMACEN',
      idUsuario,
      idAlmacen
    }

    logger.info('Asignando usuario a almacen (trabajador)', logContext)

    const result = await AlmacenModel.asignarUsuarioAlmacen(parseInt(idUsuario), parseInt(idAlmacen))

    return res.json({
      message: result.created ? 'Usuario asignado al almacen correctamente' : 'El usuario ya esta asignado a este almacen',
      ...result
    })
  })

  quitarUsuarioAlmacen = asyncHandler(async (req, res) => {
    const { idUsuario, idAlmacen } = req.body
    const logger = req.logger

    const logContext = {
      operation: 'QUITAR_USUARIO_ALMACEN',
      idUsuario,
      idAlmacen
    }

    logger.info('Quitando usuario de almacen', logContext)

    const result = await AlmacenModel.quitarUsuarioAlmacen(parseInt(idUsuario), parseInt(idAlmacen))

    return res.json({
      message: result ? 'Usuario removido del almacen correctamente' : 'No se encontro la asignacion',
      success: result
    })
  })

  createAlmacen = asyncHandler(async (req, res) => {
    const { nombre, id_empresa } = req.body
    const logger = req.logger

    logger.info('Creando nuevo almacen', { nombre, id_empresa })

    const almacen = await AlmacenModel.createAlmacen({ nombre, id_empresa })

    return res.json({
      message: 'Almacen creado correctamente',
      almacen
    })
  })

  updateAlmacen = asyncHandler(async (req, res) => {
    const { id } = req.params
    const data = req.body
    const logger = req.logger

    logger.info('Actualizando almacen', { id, data })

    const almacen = await AlmacenModel.updateAlmacen(parseInt(id), data)

    return res.json({
      message: 'Almacen actualizado correctamente',
      almacen
    })
  })

  deleteAlmacen = asyncHandler(async (req, res) => {
    const { id } = req.params
    const logger = req.logger

    logger.info('Eliminando almacen', { id })

    await AlmacenModel.deleteAlmacen(parseInt(id))

    return res.json({
      message: 'Almacen eliminado correctamente'
    })
  })

  getSolicitantesConAlmacenes = asyncHandler(async (req, res) => {
    const logger = req.logger

    logger.info('Obteniendo solicitantes con almacenes')

    const asignaciones = await AlmacenModel.getSolicitantesConAlmacenes()

    return res.json({
      message: 'Asignaciones obtenidas correctamente',
      asignaciones
    })
  })

  getTrabajadoresConAlmacenes = asyncHandler(async (req, res) => {
    const logger = req.logger

    logger.info('Obteniendo trabajadores con almacenes')

    const asignaciones = await AlmacenModel.getTrabajadoresConAlmacenes()

    return res.json({
      message: 'Asignaciones obtenidas correctamente',
      asignaciones
    })
  })
}
