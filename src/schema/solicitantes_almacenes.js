import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const solicitantesAlmacenesConfig = {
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
  id_almacen: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_almacen',
    validate: {
      notEmpty: {
        msg: 'El id del almacen es requerido'
      }
    }
  }
}

export const SolicitanteAlmacen = sequelize.define('solicitantes_almacenes', solicitantesAlmacenesConfig, {
  tableName: 'solicitantes_almacenes',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['id_usuario', 'id_almacen']
    }
  ]
})
