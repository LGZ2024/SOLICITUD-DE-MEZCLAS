import { DataTypes } from 'sequelize'
import sequelize from '../db/db.js'

const tokenBlacklistConfig = {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    allowNull: false
  },
  token_hash: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: false
  }
}

export const TokenBlacklist = sequelize.define('token_blacklist', tokenBlacklistConfig, {
  tableName: 'token_blacklist',
  timestamps: false
})
