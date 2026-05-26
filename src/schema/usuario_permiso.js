import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const usuarioPermisoConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_usuario',
    validate: {
      notEmpty: {
        msg: 'El id del usuario es requerido'
      }
    }
  },
  id_rancho: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_rancho',
    validate: {
      notEmpty: {
        msg: 'El id del rancho es requerido'
      }
    }
  },
  cultivo: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'cultivo',
    validate: {
      notEmpty: {
        msg: 'El cultivo es requerido'
      },
      len: {
        args: [3, 50],
        msg: 'El cultivo debe tener entre 3 y 50 caracteres'
      }
    }
  }
}

export const UsuarioPermiso = sequelize.define('usuarios_permisos', usuarioPermisoConfig, {
  tableName: 'usuarios_permisos',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['id_usuario', 'id_rancho', 'cultivo']
    }
  ]
})
