import { UsuarioPermiso } from '../schema/usuario_permiso.js'
import { Usuario } from '../schema/usuarios.js'
import { Ranchos } from '../schema/ranchos.js'
import logger from '../utils/logger.js'
import { DatabaseError } from '../utils/CustomError.js'

export class UsuarioPermisoModel {
  static async getAll () {
    try {
      const permisos = await UsuarioPermiso.findAll({
        include: [
          { model: Usuario, attributes: ['id', 'nombre', 'email'] },
          { model: Ranchos, attributes: ['id', 'rancho'] }
        ],
        order: [[Usuario, 'nombre', 'ASC']]
      })
      return permisos.map(p => ({
        id: p.id,
        usuarioId: p.usuario?.id || 'N/A',
        usuarioNombre: p.usuario?.nombre || 'Sin usuario',
        ranchoId: p.rancho?.id || 'N/A',
        ranchoNombre: p.rancho?.rancho || 'Sin rancho',
        cultivoNombre: p.cultivo || 'Sin cultivo'
      }))
    } catch (error) {
      logger.error('Error al obtener permisos', { error: error.message })
      throw new DatabaseError('Error al obtener permisos', { originalError: error.message })
    }
  }

  static async getRanchosByUsuario (idUsuario) {
    try {
      const permisos = await UsuarioPermiso.findAll({
        where: { id_usuario: idUsuario },
        include: [
          {
            model: Ranchos,
            attributes: ['id', 'rancho']
          }
        ],
        attributes: []
      })
      return permisos.map(p => ({
        id: p.rancho?.id,
        rancho: p.rancho?.rancho
      }))
    } catch (error) {
      logger.error('Error al obtener ranchos por usuario', { error: error.message })
      throw new DatabaseError('Error al obtener ranchos por usuario', { originalError: error.message })
    }
  }

  static async getCultivosByUsuarioRancho (idUsuario, idRancho) {
    try {
      const permisos = await UsuarioPermiso.findAll({
        where: { id_usuario: idUsuario, id_rancho: idRancho },
        include: [
          { model: Ranchos, attributes: ['rancho'] }
        ],
        attributes: ['cultivo']
      })
      const cultivos = [...new Set(permisos.map(p => p.cultivo))]
      return {
        cultivos,
        rancho: permisos[0]?.rancho?.rancho
      }
    } catch (error) {
      logger.error('Error al obtener cultivos por usuario y rancho', { error: error.message })
      throw new DatabaseError('Error al obtener cultivos por usuario y rancho', { originalError: error.message })
    }
  }

  static async getUsuariosByRancho (idRancho) {
    try {
      const permisos = await UsuarioPermiso.findAll({
        where: { id_rancho: idRancho },
        include: [
          { model: Usuario, attributes: ['id', 'nombre', 'email'] }
        ],
        attributes: []
      })
      return permisos.map(p => ({
        id: p.usuario?.id,
        nombre: p.usuario?.nombre,
        email: p.usuario?.email
      }))
    } catch (error) {
      logger.error('Error al obtener usuarios por rancho', { error: error.message })
      throw new DatabaseError('Error al obtener usuarios por rancho', { originalError: error.message })
    }
  }

  static async getUsuariosByCultivo (cultivo) {
    try {
      const permisos = await UsuarioPermiso.findAll({
        where: { cultivo },
        include: [
          { model: Usuario, attributes: ['id', 'nombre', 'email'] }
        ],
        attributes: []
      })
      return permisos.map(p => ({
        id: p.usuario?.id,
        nombre: p.usuario?.nombre,
        email: p.usuario?.email
      }))
    } catch (error) {
      logger.error('Error al obtener usuarios por cultivo', { error: error.message })
      throw new DatabaseError('Error al obtener usuarios por cultivo', { originalError: error.message })
    }
  }

  static async asignar (idUsuario, idRancho, cultivo) {
    try {
      const [registro, created] = await UsuarioPermiso.findOrCreate({
        where: { id_usuario: idUsuario, id_rancho: idRancho, cultivo },
        defaults: { id_usuario: idUsuario, id_rancho: idRancho, cultivo }
      })
      return { registro, created }
    } catch (error) {
      logger.error('Error al asignar permiso', { error: error.message })
      throw new DatabaseError('Error al asignar permiso', { originalError: error.message })
    }
  }

  static async quitar (idUsuario, idRancho, cultivo) {
    try {
      const deleted = await UsuarioPermiso.destroy({
        where: { id_usuario: idUsuario, id_rancho: idRancho, cultivo }
      })
      return deleted > 0
    } catch (error) {
      logger.error('Error al quitar permiso', { error: error.message })
      throw new DatabaseError('Error al quitar permiso', { originalError: error.message })
    }
  }
}
