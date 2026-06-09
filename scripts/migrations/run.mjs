import { readdirSync, readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createRequire } from 'module'
import { createHash } from 'crypto'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const MIGRATIONS_DIR = __dirname
const TABLE_NAME = '_migrations'

const require = createRequire(import.meta.url)
const { Sequelize } = require('sequelize')

async function runMigrations () {
  const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    dialect: 'mysql',
    username: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'mezclas_lg',
    logging: false
  }

  const sequelize = new Sequelize(dbConfig)

  try {
    await sequelize.authenticate()
    console.log('Conectado a la base de datos')
  } catch (err) {
    console.error('Error conectando a la base de datos:', err.message)
    process.exit(1)
  }

  await sequelize.query(`
    CREATE TABLE IF NOT EXISTS ${TABLE_NAME} (
      id INT AUTO_INCREMENT PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      checksum VARCHAR(64) NOT NULL
    )
  `)

  const files = readdirSync(MIGRATIONS_DIR)
    .filter(f => f.endsWith('.sql'))
    .sort()

  for (const file of files) {
    const filepath = join(MIGRATIONS_DIR, file)
    const sql = readFileSync(filepath, 'utf-8')
    const checksum = createHash('sha256').update(sql).digest('hex')

    const [rows] = await sequelize.query(
      `SELECT checksum FROM ${TABLE_NAME} WHERE filename = ?`,
      { replacements: [file] }
    )

    if (rows.length > 0) {
      if (rows[0].checksum !== checksum) {
        console.error(`Migración ${file} ya ejecutada pero con diferente checksum. Abortando.`)
        process.exit(1)
      }
      console.log(`Migración ${file} ya ejecutada. Saltando.`)
      continue
    }

    console.log(`Ejecutando migración: ${file}...`)

    try {
      await sequelize.query(sql)
    } catch (err) {
      console.error(`Error ejecutando migración ${file}:`, err.message)
      process.exit(1)
    }

    await sequelize.query(
      `INSERT INTO ${TABLE_NAME} (filename, checksum) VALUES (?, ?)`,
      { replacements: [file, checksum] }
    )

    console.log(`Migración ${file} completada.`)
  }

  await sequelize.close()
  console.log('Migraciones ejecutadas correctamente.')
}

runMigrations().catch(err => {
  console.error('Error ejecutando migraciones:', err.message)
  process.exit(1)
})
