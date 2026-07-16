import sequelize from '../src/db/db.js'
import bcrypt from 'bcryptjs'

const username = process.argv[2] || 'ezaragoza'
const testPassword = process.argv[3] || '12345678'

async function verifyPassword () {
  try {
    await sequelize.authenticate()
    console.log('✅ Conectado a la base de datos')

    const [users] = await sequelize.query(
      'SELECT id, nombre, usuario, password FROM usuarios WHERE usuario = ?',
      { replacements: [username] }
    )

    if (users.length === 0) {
      console.log(`❌ Usuario '${username}' no encontrado`)
      await sequelize.close()
      return
    }

    const user = users[0]
    const isValid = await bcrypt.compare(testPassword, user.password)
    
    console.log(`Usuario: ${user.usuario} (${user.nombre})`)
    console.log(`Contraseña probada: "${testPassword}"`)
    console.log(`Hash almacenado: ${user.password.substring(0, 20)}...`)
    console.log(`¿Contraseña válida?: ${isValid ? '✅ SÍ' : '❌ NO'}`)

    if (!isValid) {
      console.log('\nOpciones:')
      console.log('1. La contraseña ingresada es incorrecta')
      console.log('2. El hash de la contraseña en la base de datos está corrupto')
      console.log('\n¿Deseas restablecer la contraseña a "12345678"?')
      console.log('Ejecuta: node scripts/reset-password.mjs ezaragoza 12345678')
    }

    await sequelize.close()
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

verifyPassword()
