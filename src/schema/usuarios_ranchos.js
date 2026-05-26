import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const usuarioRanchoConfig = {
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
  }
}

export const UsuarioRancho = sequelize.define('usuarios_ranchos', usuarioRanchoConfig, {
  tableName: 'usuarios_ranchos',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['id_usuario', 'id_rancho']
    }
  ]
})
