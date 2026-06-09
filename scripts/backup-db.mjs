import { execSync } from 'child_process'
import { existsSync, mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'fs'
import { join } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const BACKUP_DIR = join(__dirname, '..', 'backups')
const RETENTION_DAYS = 7
const DB_NAME = process.env.DB_NAME || 'mezclas_lg'
const DB_USER = process.env.DB_USER || 'root'
const DB_PASSWORD = process.env.DB_PASSWORD || ''
const DB_HOST = process.env.DB_HOST || 'localhost'

if (!existsSync(BACKUP_DIR)) {
  mkdirSync(BACKUP_DIR, { recursive: true })
}

const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
const filename = `backup-${DB_NAME}-${timestamp}.sql`
const filepath = join(BACKUP_DIR, filename)

const env = Object.assign({}, process.env, {
  MYSQL_PWD: DB_PASSWORD
})

try {
  const output = execSync(
    `mysqldump -h ${DB_HOST} -u ${DB_USER} ${DB_NAME} --routines --events --single-transaction --quick`,
    { env, stdio: ['pipe', 'pipe', 'pipe'], encoding: 'utf-8', timeout: 300000 }
  )
  writeFileSync(filepath, output, 'utf-8')
  console.log(`Backup creado: ${filepath} (${(output.length / 1024).toFixed(1)} KB)`)
} catch (err) {
  console.error('Error creando backup:', err.message)
  process.exit(1)
}

const now = Date.now()
const files = readdirSync(BACKUP_DIR)
for (const file of files) {
  if (!file.startsWith(`backup-${DB_NAME}-`)) continue
  const oldFilepath = join(BACKUP_DIR, file)
  const stats = statSync(oldFilepath)
  const ageDays = (now - stats.mtimeMs) / (1000 * 60 * 60 * 24)
  if (ageDays > RETENTION_DAYS) {
    unlinkSync(oldFilepath)
    console.log(`Backup expirado eliminado: ${file}`)
  }
}
