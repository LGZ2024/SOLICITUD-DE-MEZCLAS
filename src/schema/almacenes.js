import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const centroConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    field: 'nombre', // Nombre de columna en la base de datos
    validate: {
      notEmpty: {
        msg: 'El nombre es requerido'
      },
      len: {
        args: [3, 50],
        msg: 'El nombre debe tener entre 3 y 50 caracteres'
      }
    }
  },
  id_empresa: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'id_empresa', // Nombre de columna en la base de datos
    validate: {
      notEmpty: {
        msg: 'El id de la empresa es requerido'
      }
    }
  }
}

export const Almacen = sequelize.define('almacenes', centroConfig, {
  tableName: 'almacenes', // Nombre de la tabla en la base de datos
  timestamps: false // Agrega createdAt y updatedAt automáticamente
})
