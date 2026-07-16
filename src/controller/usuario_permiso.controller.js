import { asyncHandler } from '../utils/asyncHandler.js'

export class UsuarioPermisoController {
  constructor ({ usuarioPermisoModel }) {
    this.usuarioPermisoModel = usuarioPermisoModel
  }

  getAll = asyncHandler(async (req, res) => {
    const logger = req.logger
    logger.info('Obteniendo todos los permisos usuario-rancho-cultivo')
    const permisos = await this.usuarioPermisoModel.getAll()
    return res.json({ message: 'Permisos obtenidos correctamente', permisos })
  })

  asignar = asyncHandler(async (req, res) => {
    const { idUsuario, idRancho, cultivo } = req.body
    const logger = req.logger
    logger.info('Asignando permiso', { idUsuario, idRancho, cultivo })
    const result = await this.usuarioPermisoModel.asignar(
      parseInt(idUsuario), parseInt(idRancho), cultivo
    )
    return res.json({
      message: result.created
        ? 'Permiso asignado correctamente'
        : 'El usuario ya tiene este permiso asignado',
      ...result
    })
  })

  quitar = asyncHandler(async (req, res) => {
    const { idUsuario, idRancho, cultivo } = req.params
    const logger = req.logger
    logger.info('Quitando permiso', { idUsuario, idRancho, cultivo })
    const result = await this.usuarioPermisoModel.quitar(
      parseInt(idUsuario), parseInt(idRancho), cultivo
    )
    return res.json({
      message: result
        ? 'Permiso removido correctamente'
        : 'No se encontro la asignacion',
      success: result
    })
  })
}
