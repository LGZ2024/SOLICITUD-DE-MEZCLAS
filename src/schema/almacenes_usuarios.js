import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const centroConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_almacen: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_almacen', // Nombre de columna en la base de datos
    validate: {
      notEmpty: {
        msg: 'El id del almacen es requerido'
      }
    }
  },
  id_usuario: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_usuario', // Nombre de columna en la base de datos
    validate: {
      notEmpty: {
        msg: 'El id del usuario es requerido'
      }
    }
  }
}

export const AlmacenUsuario = sequelize.define('almacenes_usuarios', centroConfig, {
  tableName: 'almacenes_usuarios', // Nombre de la tabla en la base de datos
  timestamps: false // Agrega createdAt y updatedAt automáticamente
})
