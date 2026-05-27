import env from 'dotenv'
import path from 'path'
import logger from '../utils/logger.js'

const envPath = path.resolve(process.cwd(), `.env.${process.env.NODE_ENV || 'development'}`)
const isDevelopment = process.env.NODE_ENV === 'development'
const validateNodeVersion = () => {
  const currentVersion = process.version

  if (isDevelopment && !currentVersion.startsWith('v24')) {
    throw new Error('Desarrollo requiere Node.js v24.14.0')
  }

  if (!isDevelopment && !currentVersion.startsWith('v24')) {
    throw new Error('Producción requiere Node.js v24.14.0')
  }
}

// Configuración según el entorno
const getEnvironmentConfig = () => {
  return {
    nodeVersion: '24.14.0',
    pool: {
      max: isDevelopment ? 5 : 10,
      min: 0,
      acquire: isDevelopment ? 30000 : 60000,
      idle: isDevelopment ? 10000 : 20000
    }
  }
}

// En src/config/env.mjs
const loadEnvVars = () => {
  const isPleskMode = process.env.PLESK_MODE === 'true'

  // Intentamos cargar siempre el archivo .env base por si acaso
  env.config({ path: path.resolve(process.cwd(), '.env') })
  // Luego cargamos el específico del entorno (.env.production / .env.development)
  env.config({ path: envPath })

  if (!isPleskMode) {
    logger.info('variables de desarrollo tomadas de archivo .env')
  } else {
    logger.info('variables de entorno tomadas del servidor y respaldadas por archivos .env:')
  }
  // Verificar variables críticas
}
// Cargar variables de entorno
loadEnvVars()

// Valores por defecto para producción si las variables no están configuradas
const setDefaultsIfMissing = () => {
  if (!process.env.DB_HOST) {
    logger.warn('⚠️ DB_HOST no configurado, usando localhost')
    process.env.DB_HOST = 'localhost'
  }

  if (!process.env.DB_USER) {
    logger.warn('⚠️ DB_USER no configurado, usando root')
    process.env.DB_USER = 'root'
  }

  if (!process.env.DB_PASSWORD) {
    logger.warn('⚠️ DB_PASSWORD no configurado, usando vacío')
    process.env.DB_PASSWORD = ''
  }

  if (!process.env.DB_NAME) {
    logger.warn('⚠️ DB_NAME no configurado, usando mezclaslg')
    process.env.DB_NAME = 'mezclaslg'
  }

  if (!process.env.PORT) {
    logger.warn('⚠️ PORT no configurado, usando 3000')
    process.env.PORT = '3000'
  }
}

// Establecer valores por defecto si estamos en producción
if (process.env.NODE_ENV === 'production') {
  setDefaultsIfMissing()
}

// este es un objeto que guarda nuestas variables de entorno para utilizarlas en nuestro proyecto
export const envs = {
  PORT: parseInt(process.env.PORT),
  MODE: process.env.NODE_ENV || 'development',
  DB_CONFIG: {
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // Agregar configuración específica para Plesk
    ssl: process.env.DB_SSL_ENABLED === 'true' || false,
    pool: getEnvironmentConfig().pool
  },
  SECRET_JWT_KEY: process.env.SECRET_JWT_KEY,
  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASSWORD: process.env.EMAIL_PASSWORD,
  PUBLIC_KEY: process.env.PUBLIC_KEY,
  PRIVATE_KEY: process.env.PRIVATE_KEY,
  MAILTO: process.env.MAILTO,
  NOTIFICATION_ICON: process.env.NOTIFICATION_ICON,
  PLESK_MODE: process.env.PLESK_MODE || false,
  CRON_JOB_VALIDACIONES_PROGRAMADAS: process.env.CRON_JOB_VALIDACIONES_PROGRAMADAS,
  // Agregar validación
  validate () {
    // Validar versión de Node.js
    validateNodeVersion()
  }
}

// Validar variables requeridas
envs.validate()
