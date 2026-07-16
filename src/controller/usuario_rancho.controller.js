import { asyncHandler } from '../utils/asyncHandler.js'

export class UsuarioRanchoController {
  constructor ({ usuarioRanchoModel }) {
    this.usuarioRanchoModel = usuarioRanchoModel
  }

  getAllAsignaciones = asyncHandler(async (req, res) => {
    const logger = req.logger
    logger.info('Obteniendo todas las asignaciones usuario-rancho')
    const asignaciones = await this.usuarioRanchoModel.getAllAsignaciones()
    return res.json({ message: 'Asignaciones obtenidas correctamente', asignaciones })
  })

  asignar = asyncHandler(async (req, res) => {
    const { idUsuario, idRancho } = req.body
    const logger = req.logger
    logger.info('Asignando rancho a usuario', { idUsuario, idRancho })
    const result = await this.usuarioRanchoModel.asignar(parseInt(idUsuario), parseInt(idRancho))
    return res.json({
      message: result.created ? 'Rancho asignado correctamente' : 'El usuario ya tiene este rancho asignado',
      ...result
    })
  })

  quitar = asyncHandler(async (req, res) => {
    const { idUsuario, idRancho } = req.params
    const logger = req.logger
    logger.info('Quitando rancho de usuario', { idUsuario, idRancho })
    const result = await this.usuarioRanchoModel.quitar(parseInt(idUsuario), parseInt(idRancho))
    return res.json({
      message: result ? 'Rancho removido correctamente' : 'No se encontro la asignacion',
      success: result
    })
  })
}
