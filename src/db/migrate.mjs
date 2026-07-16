import { readdirSync, readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'
import { createHash } from 'crypto'
import logger from '../utils/logger.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const MIGRATIONS_DIR = join(__dirname, 'migrations')
const TABLE_NAME = '_migrations'

export async function runMigrations (sequelize) {
  try {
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

    if (files.length === 0) {
      logger.info('No hay migraciones pendientes')
      return
    }

    for (const file of files) {
      const filepath = join(MIGRATIONS_DIR, file)
      const sql = readFileSync(filepath, 'utf-8')
      const checksum = createHash('sha256').update(sql).digest('hex')

      const [rows] = await sequelize.query(
        `SELECT checksum FROM ${TABLE_NAME} WHERE filename = ?`,
        { replacements: [file] }
      )

      if (rows.length > 0) {
        if (rows[0].checksum.toLowerCase() !== checksum.toLowerCase()) {
          throw new Error(`Migración ${file} ya ejecutada pero con diferente checksum. Abortando.`)
        }
        logger.info(`Migración ${file} ya ejecutada. Saltando.`)
        continue
      }

      logger.info(`Ejecutando migración: ${file}...`)

      try {
        await sequelize.query(sql)
      } catch (err) {
        throw new Error(`Error ejecutando migración ${file}: ${err.message}`)
      }

      await sequelize.query(
        `INSERT INTO ${TABLE_NAME} (filename, checksum) VALUES (?, ?)`,
        { replacements: [file, checksum] }
      )

      logger.info(`Migración ${file} completada.`)
    }

    logger.info('Migraciones ejecutadas correctamente.')
  } catch (err) {
    logger.error('Error ejecutando migraciones:', { error: err.message })
    throw err
  }
}
