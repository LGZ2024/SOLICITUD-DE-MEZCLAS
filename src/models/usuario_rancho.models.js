import { UsuarioRancho } from '../schema/usuarios_ranchos.js'
import { Usuario } from '../schema/usuarios.js'
import { Ranchos } from '../schema/ranchos.js'
import logger from '../utils/logger.js'
import { DatabaseError } from '../utils/CustomError.js'

export class UsuarioRanchoModel {
  static async getAllAsignaciones () {
    try {
      const asignaciones = await UsuarioRancho.findAll({
        include: [
          {
            model: Usuario,
            attributes: ['id', 'nombre', 'email']
          },
          {
            model: Ranchos,
            attributes: ['id', 'rancho']
          }
        ],
        order: [[Usuario, 'nombre', 'ASC']]
      })
      return asignaciones.map(a => ({
        usuarioId: a.usuario?.id || 'N/A',
        usuarioNombre: a.usuario?.nombre || 'Sin usuario',
        ranchoId: a.rancho?.id || 'N/A',
        ranchoNombre: a.rancho?.rancho || 'Sin rancho'
      }))
    } catch (error) {
      logger.error('Error al obtener asignaciones', { error: error.message })
      throw new DatabaseError('Error al obtener asignaciones', { originalError: error.message })
    }
  }

  static async getRanchosByUsuario (idUsuario) {
    try {
      const asignaciones = await UsuarioRancho.findAll({
        where: { id_usuario: idUsuario },
        include: [
          {
            model: Ranchos,
            attributes: ['id', 'rancho']
          }
        ]
      })
      return asignaciones.map(a => ({
        id: a.rancho?.id,
        rancho: a.rancho?.rancho
      }))
    } catch (error) {
      logger.error('Error al obtener ranchos del usuario', { error: error.message })
      throw new DatabaseError('Error al obtener ranchos del usuario', { originalError: error.message })
    }
  }

  static async getUsuariosByRancho (idRancho) {
    try {
      const asignaciones = await UsuarioRancho.findAll({
        where: { id_rancho: idRancho },
        include: [
          {
            model: Usuario,
            attributes: ['id', 'nombre', 'email']
          }
        ]
      })
      return asignaciones.map(a => ({
        id: a.usuario?.id,
        nombre: a.usuario?.nombre,
        email: a.usuario?.email
      }))
    } catch (error) {
      logger.error('Error al obtener usuarios del rancho', { error: error.message })
      throw new DatabaseError('Error al obtener usuarios del rancho', { originalError: error.message })
    }
  }

  static async asignar (idUsuario, idRancho) {
    try {
      const [registro, created] = await UsuarioRancho.findOrCreate({
        where: { id_usuario: idUsuario, id_rancho: idRancho },
        defaults: { id_usuario: idUsuario, id_rancho: idRancho }
      })
      return { registro, created }
    } catch (error) {
      logger.error('Error al asignar rancho a usuario', { error: error.message })
      throw new DatabaseError('Error al asignar rancho', { originalError: error.message })
    }
  }

  static async quitar (idUsuario, idRancho) {
    try {
      const deleted = await UsuarioRancho.destroy({
        where: { id_usuario: idUsuario, id_rancho: idRancho }
      })
      return deleted > 0
    } catch (error) {
      logger.error('Error al quitar rancho de usuario', { error: error.message })
      throw new DatabaseError('Error al quitar rancho', { originalError: error.message })
    }
  }
}
