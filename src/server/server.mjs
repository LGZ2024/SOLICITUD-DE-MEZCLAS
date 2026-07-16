import express from 'express'
import compression from 'compression'
import helmet from 'helmet'
import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import crypto from 'crypto'

import { join } from 'path'

// Librerias
import swaggerUi from 'swagger-ui-express'
import { swaggerSpec } from '../utils/swagger.js'
// Configuraciones
import loggerWiston from '../utils/logger.js'
import { paths } from '../config/paths.js'

// Controladores
import { CommonPageController } from '../controller/pages/common.page.controller.js'

// middlewares
import { corsMiddleware } from '../middlewares/cors.js'
import { validateJSON } from '../middlewares/validateJsonMiddleware.js'
import { error404, errorHandler } from '../middlewares/error500Middleware.js'
import { apiLimiter } from '../middlewares/rateLimit.js'
import { authenticate } from '../middlewares/authMiddleware.js'
import { correlationMiddleware } from '../middlewares/correlationMiddleware.js'
// Rutas
import { createProtetedRouter } from '../routes/protected.routes.js' // protegidas
import { createUsuarioRouter } from '../routes/usuario.routes.js'
import { createCentroCosteRouter } from '../routes/centro.routes.js'
import { createMezclasRouter } from '../routes/mezclas.routes.js'
import { createProductosRouter } from '../routes/productos.routes.js'
import { createProductosSolicitudRouter } from '../routes/productosSolicitud.routes.js'
import { createProduccionRouter } from '../routes/produccion.routes.js'
import { createEquiposRouter } from '../routes/equipos.routes.js'
import { createEmpleadosRouter } from '../routes/empleados.routes.js'
import { createUploadsRouter } from '../routes/uploads.routes.js'
import { createAsignacionesRouter } from '../routes/asignaciones.routes.js'
import { createCatalogoRouter } from '../routes/catalogo_corporativo.routes.js'
import { createDashboardRouter } from '../routes/dashboard.routes.js'
// ruta para creacion de archivops pdf
import { createPdfRouter } from '../routes/pdf.routes.js'
import { createPushRouter } from '../routes/push.routes.js'
import { createAlmacenesRouter } from '../routes/almacenes.routes.js'
import { createUsuarioRanchosRouter } from '../routes/usuario_ranchos.routes.js'
import { createUsuarioPermisosRouter } from '../routes/usuario_permisos.routes.js'
import { createHealthRouter } from '../routes/health.routes.js'
import { doubleCsrf } from 'csrf-csrf'

// Models
import { UsuarioModel } from '../models/usuario.models.js'
import { CentroCosteModel } from '../models/centro.models.js'
import { MezclaModel } from '../models/mezclas.models.js'
import { ProductosModel } from '../models/productos.models.js'
import { ProductosSolicitudModel } from '../models/productosSolicitud.models.js'
import { ProduccionModel } from '../models/produccion.models.js'
import { EquiposModel } from '../models/equipos.models.js'
import { EmpleadosModel } from '../models/empleados.models.js'
import { AsignacionesModel } from '../models/asignaciones.models.js'
import { CatalogoModel } from '../models/catalogo_corporativo.models.js'
import { AlmacenModel } from '../models/almacen.models.js'
import { UsuarioRanchoModel } from '../models/usuario_rancho.models.js'
import { UsuarioPermisoModel } from '../models/usuario_permiso.models.js'
import { PushSubscriptionModel } from '../models/pushSubscription.models.js'

// Asociaciones
import { setupAssociations } from '../models/modelAssociations.js'

// Base de datos
import sequelize from '../db/db.js'
const commonController = new CommonPageController()

export const startServer = async (options) => {
  const { PORT, MODE } = options

  const app = express()

  // Configura el directorio de uploads
  const uploadsDir = paths.uploads
  const imagesDir = join(uploadsDir)

  // MOTOR DE PLANTILLAS EJS
  app.set('views', paths.views)
  app.set('view engine', 'ejs')
  app.set('trust proxy', 1)

  // Redirect HTTP→HTTPS en producción
  if (MODE !== 'development') {
    app.use((req, res, next) => {
      if (req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(301, `https://${req.headers.host}${req.url}`)
      }
      next()
    })
  }

  // Middlewares
  if (MODE === 'development') {
    loggerWiston.info('🔧 Modo de desarrollo')
  } else {
    loggerWiston.info('📦 Modo de producción')
  }

  // Agregar middleware de correlación
  app.use(correlationMiddleware)

  app.use(compression({
    filter: (req, res) => {
      if (req.headers['x-no-compression']) {
        return false
      }
      return compression.filter(req, res)
    },
    level: 6 // nivel de compresión (0-9)
  }))

  // Middleware para generar nonce
  app.use((req, res, next) => {
    res.locals.nonce = crypto.randomBytes(16).toString('base64')
    next()
  })

  // Configuración de seguridad Helmet con CSP basada en Nonce
  const isDev = MODE === 'development'

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],

        scriptSrc: [
          "'self'",
          (req, res) => `'nonce-${res.locals.nonce}'`,
          'https://cdn.jsdelivr.net',
          'https://code.jquery.com',
          ...(isDev ? ["'unsafe-inline'"] : [])
        ],

        styleSrc: [
          "'self'",
          "'unsafe-inline'",
          'https://fonts.googleapis.com',
          'https://cdn.jsdelivr.net',
          'https://ka-f.fontawesome.com'
        ],

        fontSrc: [
          "'self'",
          'https://ka-f.fontawesome.com',
          'https://fonts.googleapis.com', // ✅ dominio de la hoja de estilos
          'https://fonts.gstatic.com', // ✅ dominio donde están los archivos de fuente reales
          'data:'
        ],

        connectSrc: [
          "'self'",
          'https://ka-f.fontawesome.com',
          'https://cdn.jsdelivr.net',
          'https://fonts.googleapis.com', // ✅ necesario para el service worker
          'https://fonts.gstatic.com', // ✅ necesario para el service worker
          ...(isDev ? ['http://localhost:3000'] : [])
        ],

        imgSrc: [
          "'self'",
          'data:',
          'blob:',
          'https://mezclas.portalrancho.com.mx'
        ],

        mediaSrc: ["'self'", 'blob:'],
        workerSrc: ["'self'", 'blob:'],
        childSrc: ["'self'", 'blob:'],

        frameSrc: [
          "'self'",
          'https://mezclas.portalrancho.com.mx',
          ...(isDev ? ['http://localhost:3000'] : [])
        ],

        frameAncestors: isDev
          ? ["'self'", 'http://localhost:3000']
          : ["'self'", 'https://mezclas.portalrancho.com.mx'], // ✅ permite iframes desde tu propio dominio

        // ✅ Corregido: 'none' no puede combinarse con otros valores
        objectSrc: isDev
          ? ["'self'", 'http://localhost:3000']
          : ["'self'", 'https://mezclas.portalrancho.com.mx'],

        baseUri: ["'self'"],
        formAction: ["'self'"],

        ...(isDev ? {} : { upgradeInsecureRequests: null })
      }
    },

    hsts: isDev
      ? false
      : {
          maxAge: 31536000,
          includeSubDomains: true,
          preload: true
        },

    noSniff: true,
    frameguard: { action: 'sameorigin' },
    hidePoweredBy: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },

    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-site' }
  }))
  // Permissions-Policy middleware
  app.use((req, res, next) => {
    res.setHeader(
      'Permissions-Policy',
      'camera=(self), microphone=(), geolocation=()'
    )
    next()
  })

  // Configurar middleware para cookies y validar JSON en los request
  app.use(cookieParser())

  // CSRF Protection (producción)
  const {
    generateCsrfToken,
    doubleCsrfProtection
  } = doubleCsrf({
    getSecret: () => process.env.CSRF_SECRET || crypto.randomBytes(32).toString('hex'),
    getSessionIdentifier: (req) => req.ip || req.connection.remoteAddress || 'unknown',
    cookieName: 'csrf-token',
    cookieOptions: {
      httpOnly: true,
      sameSite: 'strict',
      secure: MODE !== 'development',
      path: '/'
    },
    size: 64,
    getTokenFromRequest: (req) => req.headers['x-csrf-token']
  })

  if (MODE !== 'development') {
    app.use(doubleCsrfProtection)
  }

  // Exponer generateToken en res.locals para las vistas
  app.use((req, res, next) => {
    try {
      res.locals.csrfToken = generateCsrfToken(req, res)
    } catch (err) {
      loggerWiston.warn('CSRF token fallback usado:', { error: err.message })
      res.locals.csrfToken = crypto.randomBytes(32).toString('hex')
    }
    next()
  })

  app.use(validateJSON)
  app.use(corsMiddleware())
  app.disable('x-powered-by')

  if (MODE !== 'development') {
    loggerWiston.info('🔒 limite de peticiones por IP Activado') // eslint-disable-line no-console
    app.use(apiLimiter) // Limitar el número de peticiones por IP
  }

  app.use(bodyParser.json({ limit: '1mb' }))
  app.use(bodyParser.urlencoded({
    limit: '1mb',
    extended: false
  }))

  // Health check endpoints (público)
  app.use('/health', createHealthRouter())

  // Validar que la documentación está disponible solo en desarrollo
  if (MODE === 'development') {
    app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))
    loggerWiston.info('📚 Documentación API disponible en /api-docs')
  }
  // rutas API
  app.use('/api/', createPushRouter({ pushSubscriptionModel: PushSubscriptionModel }))
  app.use('/api/almacenes', authenticate, createAlmacenesRouter({ almacenModel: AlmacenModel }))
  app.use('/api/usuarios-ranchos', authenticate, createUsuarioRanchosRouter({ usuarioRanchoModel: UsuarioRanchoModel }))
  app.use('/api/usuarios-permisos', authenticate, createUsuarioPermisosRouter({ usuarioPermisoModel: UsuarioPermisoModel }))
  app.use('/api/usuario/', createUsuarioRouter({ usuarioModel: UsuarioModel }))
  app.use('/api/', authenticate, createCentroCosteRouter({ centroModel: CentroCosteModel }))
  app.use('/api/', authenticate, createMezclasRouter({ mezclaModel: MezclaModel, almacenModel: AlmacenModel, usuarioModel: UsuarioModel }))
  app.use('/api/', authenticate, createProductosRouter({ productosModel: ProductosModel }))
  app.use('/api/', authenticate, createProductosSolicitudRouter({ productossModel: ProductosSolicitudModel }))
  app.use('/api/', authenticate, createProduccionRouter({ produccionModel: ProduccionModel }))
  app.use('/api/', authenticate, createEquiposRouter({ equiposModel: EquiposModel }))
  app.use('/api/', authenticate, createEmpleadosRouter({ empleadosModel: EmpleadosModel }))
  app.use('/api/', authenticate, createAsignacionesRouter({ asignacionesModel: AsignacionesModel }))
  app.use('/api/', authenticate, createCatalogoRouter({ catalogoModel: CatalogoModel }))

  // Modulo Dashboard
  app.use('/api/dashboard', authenticate, createDashboardRouter({ produccionModel: ProduccionModel }))

  // ruta para creacion de pdf
  app.use('/pdf/', authenticate, createPdfRouter())

  // rutas Protegidas
  app.use('/protected/', authenticate, createProtetedRouter())

  // Rutas para imágenes (antes de las rutas API)
  app.use('/api/', authenticate, createUploadsRouter())

  // Servir archivos estáticos
  app.use('/api/uploads/', authenticate, express.static(imagesDir))

  // PAGINA DE Inicio - verifica si ya hay sesión activa
  app.get('/', commonController.index)

  app.use(express.static(paths.public, { maxAge: '7d', immutable: true }))

  // Manejo de errores 404
  app.use(error404)

  // Manejo de errores 500
  app.use(errorHandler)
  try {
    // Verificar conexión a la base de datos antes de iniciar
    await sequelize.authenticate({
      retry: {
        max: 3,
        timeout: 10000
      }
    })
    // asociaciones después de autenticar
    setupAssociations()
    loggerWiston.info('📦 Base de datos conectada')
    // Iniciamos el servidor en el puerto especificado
    const server = app.listen(PORT, () => loggerWiston.info(`🚀 Servidor corriendo en puerto ${PORT}`))
    return server
  } catch (error) {
    loggerWiston.error('❌ Error al iniciar:', {
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      }
    })
    process.exit(1)
  }
}
