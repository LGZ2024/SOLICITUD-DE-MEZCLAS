import sequelize from '../src/db/db.js'
import bcrypt from 'bcryptjs'

const username = process.argv[2] || 'ezaragoza'

async function checkUser () {
  try {
    await sequelize.authenticate()
    console.log('✅ Conectado a la base de datos')

    const [users] = await sequelize.query(
      'SELECT id, nombre, usuario, email, rol, empresa, failed_attempts, lockout_until FROM usuarios WHERE usuario = ?',
      { replacements: [username] }
    )

    if (users.length === 0) {
      console.log(`❌ Usuario '${username}' no encontrado`)
      await sequelize.close()
      return
    }

    const user = users[0]
    console.log('Usuario encontrado:')
    console.log(JSON.stringify(user, null, 2))

    // Check if account is locked
    if (user.lockout_until) {
      const lockoutTime = new Date(user.lockout_until)
      const now = new Date()
      if (lockoutTime > now) {
        const remainingMin = Math.ceil((lockoutTime - now) / 60000)
        console.log(`⚠️  Cuenta bloqueada. Desbloqueo en ${remainingMin} minutos`)
      } else {
        console.log('⚠️  Cuenta estaba bloqueada pero el tiempo ya pasó. Resetear lockout_until')
        await sequelize.query('UPDATE usuarios SET lockout_until = NULL, failed_attempts = 0 WHERE id = ?', { replacements: [user.id] })
        console.log('✅ Cuenta desbloqueada')
      }
    }

    await sequelize.close()
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

checkUser()
