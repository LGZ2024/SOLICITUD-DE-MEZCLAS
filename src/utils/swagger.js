import swaggerJSDoc from 'swagger-jsdoc'
import { config } from 'dotenv'
config()

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'API de Mezclas',
      version: '1.0.0',
      description: 'API para el sistema de mezclas',
      contact: {
        name: 'Soporte',
        email: 'soporte@example.com'
      }
    },
    servers: [
      {
        url: process.env.API_URL || 'http://localhost:3000',
        description: `Servidor ${process.env.MODE || 'development'}`
      }
    ],
    tags: [
      { name: 'Usuarios', description: 'Gestión de usuarios y autenticación' },
      { name: 'Mezclas', description: 'Solicitudes de mezcla y validación' },
      { name: 'Productos', description: 'Catálogo de productos' },
      { name: 'Producción', description: 'Reportes y descargas' },
      { name: 'Centros de Coste', description: 'Centros de coste y variedades' },
      { name: 'Equipos', description: 'Gestión de equipos y activos fijos' },
      { name: 'Empleados', description: 'Gestión de empleados' },
      { name: 'Asignaciones', description: 'Asignación de activos a empleados' },
      { name: 'Catálogos Corporativos', description: 'Catálogos: empresas, deptos, roles, ranchos, temporadas, aplicaciones' },
      { name: 'Dashboard', description: 'Datos para dashboard' },
      { name: 'Uploads', description: 'Subida y descarga de imágenes' },
      { name: 'Push', description: 'Suscripción y notificaciones push' },
      { name: 'Almacenes', description: 'Gestión de almacenes y asignaciones' },
      { name: 'Usuario-Ranchos', description: 'Asignación de ranchos a usuarios' },
      { name: 'Usuario-Permisos', description: 'Permisos de cultivo por usuario y rancho' },
      { name: 'PDF', description: 'Generación de documentos PDF' }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Ingrese su token JWT'
        }
      },
      responses: {
        UnauthorizedError: {
          description: 'Token no proporcionado o inválido',
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  message: {
                    type: 'string',
                    example: 'No autorizado'
                  }
                }
              }
            }
          }
        }
      }
    },
    security: [{
      bearerAuth: []
    }]
  },
  apis: ['./src/routes/*.js']
}

export const swaggerSpec = swaggerJSDoc(options)
