import { asyncHandler } from '../utils/asyncHandler.js'
import { UsuarioPermisoModel } from '../models/usuario_permiso.models.js'

export class UsuarioPermisoController {
  getAll = asyncHandler(async (req, res) => {
    const logger = req.logger
    logger.info('Obteniendo todos los permisos usuario-rancho-cultivo')
    const permisos = await UsuarioPermisoModel.getAll()
    return res.json({ message: 'Permisos obtenidos correctamente', permisos })
  })

  asignar = asyncHandler(async (req, res) => {
    const { idUsuario, idRancho, cultivo } = req.body
    const logger = req.logger
    logger.info('Asignando permiso', { idUsuario, idRancho, cultivo })
    const result = await UsuarioPermisoModel.asignar(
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
    const { idUsuario, idRancho, cultivo } = req.body
    const logger = req.logger
    logger.info('Quitando permiso', { idUsuario, idRancho, cultivo })
    const result = await UsuarioPermisoModel.quitar(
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
