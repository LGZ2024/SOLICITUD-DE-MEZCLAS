import { Almacen } from '../schema/almacenes.js'
import { AlmacenUsuario } from '../schema/almacenes_usuarios.js'
import { SolicitanteAlmacen } from '../schema/solicitantes_almacenes.js'
import { Usuario } from '../schema/usuarios.js'
import { Empresas } from '../schema/empresas.js'
import logger from '../utils/logger.js'
import { NotFoundError, DatabaseError } from '../utils/CustomError.js'
import { Op } from 'sequelize'

export class AlmacenModel {
  static async getAllAlmacenes () {
    try {
      const almacenes = await Almacen.findAll({
        include: [
          {
            model: Empresas,
            attributes: ['id', 'razon_social']
          }
        ],
        order: [['nombre', 'ASC']]
      })
      return almacenes
    } catch (error) {
      logger.error('Error al obtener todos los almacenes', { error: error.message })
      throw new DatabaseError('Error al obtener almacenes', { originalError: error.message })
    }
  }

  static async getAlmacenById (id) {
    try {
      const almacen = await Almacen.findByPk(id)
      if (!almacen) {
        throw new NotFoundError(`Almacen ${id} no encontrado`)
      }
      return almacen
    } catch (error) {
      if (error instanceof NotFoundError) throw error
      logger.error('Error al obtener almacen', { error: error.message })
      throw new DatabaseError('Error al obtener almacen', { originalError: error.message })
    }
  }

  static async getAlmacenesByUsuario (idUsuario) {
    try {
      const almacenes = await Almacen.findAll({
        include: [
          {
            model: Usuario,
            as: 'solicitantes',
            where: { id: idUsuario },
            attributes: []
          }
        ],
        order: [['nombre', 'ASC']]
      })
      return almacenes
    } catch (error) {
      logger.error('Error al obtener almacenes por usuario', { error: error.message })
      throw new DatabaseError('Error al obtener almacenes del usuario', { originalError: error.message })
    }
  }

  static async getSolicitantes () {
    try {
      // usarios con rol de solicita,solicita2,adminMezclador
      const solicitantes = await Usuario.findAll({
        where: {
          rol: {
            [Op.in]: ['solicita', 'solicita2', 'adminMezclador']
          }
        }
      })
      return solicitantes
    } catch (error) {
      logger.error('Error al obtener solicitantes', { error: error.message })
      throw new DatabaseError('Error al obtener solicitantes', { originalError: error.message })
    }
  }

  static async getUsuariosByAlmacen (idAlmacen) {
    try {
      const usuarios = await Usuario.findAll({
        include: [
          {
            model: Almacen,
            as: 'almacenesTrabajo',
            where: { id: idAlmacen },
            attributes: []
          }
        ]
      })
      return usuarios
    } catch (error) {
      logger.error('Error al obtener usuarios del almacen', { error: error.message })
      throw new DatabaseError('Error al obtener usuarios del almacen', { originalError: error.message })
    }
  }

  static async asignarAlmacen (idUsuario, idAlmacen) {
    try {
      const [registro, created] = await SolicitanteAlmacen.findOrCreate({
        where: { id_usuario: idUsuario, id_almacen: idAlmacen },
        defaults: { id_usuario: idUsuario, id_almacen: idAlmacen }
      })
      return { registro, created }
    } catch (error) {
      logger.error('Error al asignar almacen a usuario', { error: error.message })
      throw new DatabaseError('Error al asignar almacen', { originalError: error.message })
    }
  }

  static async quitarAlmacen (idUsuario, idAlmacen) {
    try {
      const deleted = await SolicitanteAlmacen.destroy({
        where: { id_usuario: idUsuario, id_almacen: idAlmacen }
      })
      return deleted > 0
    } catch (error) {
      logger.error('Error al quitar almacen de usuario', { error: error.message })
      throw new DatabaseError('Error al quitar almacen', { originalError: error.message })
    }
  }

  static async asignarUsuarioAlmacen (idUsuario, idAlmacen) {
    try {
      const [registro, created] = await AlmacenUsuario.findOrCreate({
        where: { id_usuario: idUsuario, id_almacen: idAlmacen },
        defaults: { id_usuario: idUsuario, id_almacen: idAlmacen }
      })
      return { registro, created }
    } catch (error) {
      logger.error('Error al asignar usuario a almacen', { error: error.message })
      throw new DatabaseError('Error al asignar usuario a almacen', { originalError: error.message })
    }
  }

  static async quitarUsuarioAlmacen (idUsuario, idAlmacen) {
    try {
      const deleted = await AlmacenUsuario.destroy({
        where: { id_usuario: idUsuario, id_almacen: idAlmacen }
      })
      return deleted > 0
    } catch (error) {
      logger.error('Error al quitar usuario de almacen', { error: error.message })
      throw new DatabaseError('Error al quitar usuario de almacen', { originalError: error.message })
    }
  }

  static async getAlmacenesConUsuarios () {
    try {
      const almacenes = await Almacen.findAll({
        include: [
          {
            model: AlmacenUsuario,
            as: 'usuariosAlmacen',
            include: [
              {
                model: Usuario,
                attributes: ['id', 'nombre', 'email', 'rol']
              }
            ]
          }
        ],
        order: [['nombre', 'ASC']]
      })
      return almacenes
    } catch (error) {
      logger.error('Error al obtener almacenes con usuarios', { error: error.message })
      throw new DatabaseError('Error al obtener almacenes con usuarios', { originalError: error.message })
    }
  }

  static async getSolicitantesConAlmacenes () {
    try {
      const asignaciones = await SolicitanteAlmacen.findAll({
        include: [
          {
            model: Usuario,
            attributes: ['id', 'nombre', 'email']
          },
          {
            model: Almacen,
            attributes: ['id', 'nombre', 'id_empresa']
          }
        ],
        order: [[Usuario, 'nombre', 'ASC']]
      })
      logger.debug(asignaciones)
      return asignaciones.map(a => ({
        usuarioId: a.usuario?.id || 'N/A',
        usuarioNombre: a.usuario?.nombre || 'Sin usuario',
        almacenId: a.almacene?.id || 'N/A',
        almacenNombre: a.almacene?.nombre || 'Sin almacén'
      }))
    } catch (error) {
      logger.error('Error al obtener solicitantes con almacenes', { error: error.message })
      throw new DatabaseError('Error al obtener solicitantes con almacenes', { originalError: error.message })
    }
  }

  static async getTrabajadoresConAlmacenes () {
    try {
      const asignaciones = await AlmacenUsuario.findAll({
        include: [
          {
            model: Usuario,
            attributes: ['id', 'nombre', 'email']
          },
          {
            model: Almacen,
            attributes: ['id', 'nombre', 'id_empresa']
          }
        ],
        order: [[Usuario, 'nombre', 'ASC']]
      })
      return asignaciones.map(a => ({
        usuarioId: a.usuario?.id || 'N/A',
        usuarioNombre: a.usuario?.nombre || 'Sin usuario',
        almacenId: a.almacene?.id || 'N/A',
        almacenNombre: a.almacene?.nombre || 'Sin almacén'
      }))
    } catch (error) {
      logger.error('Error al obtener trabajadores con almacenes', { error: error.message })
      throw new DatabaseError('Error al obtener trabajadores con almacenes', { originalError: error.message })
    }
  }

  static async createAlmacen (data) {
    try {
      const almacen = await Almacen.create(data)
      return almacen
    } catch (error) {
      logger.error('Error al crear almacen', { error: error.message })
      throw new DatabaseError('Error al crear almacen', { originalError: error.message })
    }
  }

  static async updateAlmacen (id, data) {
    try {
      const almacen = await Almacen.findByPk(id)
      if (!almacen) {
        throw new NotFoundError(`Almacen ${id} no encontrado`)
      }
      await almacen.update(data)
      return almacen
    } catch (error) {
      if (error instanceof NotFoundError) throw error
      logger.error('Error al actualizar almacen', { error: error.message })
      throw new DatabaseError('Error al actualizar almacen', { originalError: error.message })
    }
  }

  static async deleteAlmacen (id) {
    try {
      const almacen = await Almacen.findByPk(id)
      if (!almacen) {
        throw new NotFoundError(`Almacen ${id} no encontrado`)
      }
      await AlmacenUsuario.destroy({ where: { id_almacen: id } })
      await SolicitanteAlmacen.destroy({ where: { id_almacen: id } })
      await almacen.destroy()
      return true
    } catch (error) {
      if (error instanceof NotFoundError) throw error
      logger.error('Error al eliminar almacen', { error: error.message })
      throw new DatabaseError('Error al eliminar almacen', { originalError: error.message })
    }
  }

  // obtener almacen por id_almacenista
  static async getAlmacenByAlmacenista (idAlmacenista) {
    try {
      const almacen = await AlmacenUsuario.findOne({
        where: { id_usuario: idAlmacenista }
      })
      return almacen
    } catch (error) {
      logger.error('Error al obtener almacen por id_almacenista', { error: error.message })
      throw new DatabaseError('Error al obtener almacen por id_almacenista', { originalError: error.message })
    }
  }
}
