import sequelize from '../src/db/db.js'

async function addLockoutColumns () {
  try {
    await sequelize.authenticate()
    console.log('✅ Conectado a la base de datos')

    // Check if columns exist
    const [columns] = await sequelize.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
      AND TABLE_NAME = 'usuarios'
    `)
    const columnNames = columns.map(c => c.COLUMN_NAME)

    if (columnNames.includes('failed_attempts') && columnNames.includes('lockout_until')) {
      console.log('ℹ️  Las columnas ya existen. No se requiere acción.')
      await sequelize.close()
      return
    }

    // Add failed_attempts column
    if (!columnNames.includes('failed_attempts')) {
      console.log('Agregando columna failed_attempts...')
      await sequelize.query(`
        ALTER TABLE usuarios ADD COLUMN failed_attempts INT DEFAULT 0
      `)
      console.log('✅ Columna failed_attempts agregada')
    } else {
      console.log('ℹ️  Columna failed_attempts ya existe')
    }

    // Add lockout_until column
    if (!columnNames.includes('lockout_until')) {
      console.log('Agregando columna lockout_until...')
      await sequelize.query(`
        ALTER TABLE usuarios ADD COLUMN lockout_until DATETIME NULL
      `)
      console.log('✅ Columna lockout_until agregada')
    } else {
      console.log('ℹ️  Columna lockout_until ya existe')
    }

    console.log('✅ Migración completada exitosamente')
    await sequelize.close()
  } catch (error) {
    console.error('❌ Error:', error.message)
    process.exit(1)
  }
}

addLockoutColumns()
