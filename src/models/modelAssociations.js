// models/modelAssociations.js
import { Usuario } from '../schema/usuarios.js'
import { Centrocoste } from '../schema/centro.js'
import { Solicitud } from '../schema/mezclas.js'
import { SolicitudProductos } from '../schema/solicitud_receta.js'
import { Productos } from '../schema/productos.js'
import PushSubscriptionSchema from '../schema/push_subscriptions.js'

// solicitudes mezcla modelo schema
import { Aplicaciones } from '../schema/aplicaciones.js'
import { TipoAplicacion } from '../schema/tipo_aplicacion.js'

// logger
import logger from '../utils/logger.js'

export function setupAssociations () {
  // Asociaciones para Solicitud
  Solicitud.belongsTo(Usuario, {
    foreignKey: 'idUsuarioSolicita'
  })

  Solicitud.belongsTo(Centrocoste, {
    foreignKey: 'idCentroCoste'
  })
  Solicitud.belongsTo(Aplicaciones, {
    foreignKey: 'idAplicacion'
  })
  Solicitud.belongsTo(TipoAplicacion, {
    foreignKey: 'idTipoAplicacion'
  })

  // Asociaciones para productos Solicitud
  SolicitudProductos.belongsTo(Productos, {
    foreignKey: 'id_producto'
  })

  // Asociación faltante: Solicitud tiene muchos SolicitudProductos
  Solicitud.hasMany(SolicitudProductos, {
    foreignKey: 'id_solicitud',
    sourceKey: 'id'
  })

  SolicitudProductos.belongsTo(Solicitud, {
    foreignKey: 'id_solicitud',
    targetKey: 'id'
  })

  // Asociaciones para Push Subscriptions
  Usuario.hasMany(PushSubscriptionSchema, {
    foreignKey: 'userId'
  })
  PushSubscriptionSchema.belongsTo(Usuario, {
    foreignKey: 'userId'
  })

  logger.info('✔ Asociaciones configuradas correctamente')
}
