import { withTransaction, withDatabaseQuery } from '../utils/transactionUtils.js'

export class DbHelper {
  static async executeQuery (callback) {
    return withDatabaseQuery(callback)
  }

  static async withTransaction (callback) {
    return withTransaction(callback)
  }
}

// Ejemplo de uso:
/*
import { DbHelper } from '../utils/dbHelper.js'

// Para consultas simples:
const resultado = await DbHelper.executeQuery(async (sequelize) => {
  return await MiModelo.findAll()
})

// Para transacciones:
const resultado = await DbHelper.withTransaction(async (transaction) => {
  const user = await Usuario.create({
    nombre: 'Juan',
    email: 'juan@example.com'
  }, { transaction })

  await Perfil.create({
    usuarioId: user.id,
    tipo: 'admin'
  }, { transaction })

  return user
})
*/
