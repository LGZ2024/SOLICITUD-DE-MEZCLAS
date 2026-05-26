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

// almacenes
import { Almacen } from '../schema/almacenes.js'
import { AlmacenUsuario } from '../schema/almacenes_usuarios.js'
import { SolicitanteAlmacen } from '../schema/solicitantes_almacenes.js'
import { Empresas } from '../schema/empresas.js'

// usuarios-ranchos
import { UsuarioRancho } from '../schema/usuarios_ranchos.js'
import { Ranchos } from '../schema/ranchos.js'

// usuario-permisos (ranchos + cultivos)
import { UsuarioPermiso } from '../schema/usuario_permiso.js'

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
  Solicitud.belongsTo(Almacen, {
    foreignKey: 'idAlmacen',
    as: 'almacenDestino'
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

  // Asociaciones directas para tablas intermedias
  SolicitanteAlmacen.belongsTo(Usuario, { foreignKey: 'id_usuario' })
  SolicitanteAlmacen.belongsTo(Almacen, { foreignKey: 'id_almacen' })
  AlmacenUsuario.belongsTo(Usuario, { foreignKey: 'id_usuario' })
  AlmacenUsuario.belongsTo(Almacen, { foreignKey: 'id_almacen' })
  // Asociaciones para Almacenes
  Almacen.belongsTo(Empresas, { foreignKey: 'id_empresa' })

  // Usuarios que trabajan en un almacen (reciben notificaciones)
  Almacen.belongsToMany(Usuario, {
    through: AlmacenUsuario,
    foreignKey: 'id_almacen',
    otherKey: 'id_usuario',
    as: 'usuariosAlmacen'
  })
  Usuario.belongsToMany(Almacen, {
    through: AlmacenUsuario,
    foreignKey: 'id_usuario',
    otherKey: 'id_almacen',
    as: 'almacenesTrabajo'
  })

  // Almacenes asignados a solicitantes (pueden enviar solicitudes)
  Almacen.belongsToMany(Usuario, {
    through: SolicitanteAlmacen,
    foreignKey: 'id_almacen',
    otherKey: 'id_usuario',
    as: 'solicitantes'
  })
  Usuario.belongsToMany(Almacen, {
    through: SolicitanteAlmacen,
    foreignKey: 'id_usuario',
    otherKey: 'id_almacen',
    as: 'almacenesAsignados'
  })

  // Asociaciones directas para tabla intermedia usuarios_ranchos
  UsuarioRancho.belongsTo(Usuario, { foreignKey: 'id_usuario' })
  UsuarioRancho.belongsTo(Ranchos, { foreignKey: 'id_rancho' })

  // Usuarios tienen muchos ranchos (asignados)
  Usuario.belongsToMany(Ranchos, {
    through: UsuarioRancho,
    foreignKey: 'id_usuario',
    otherKey: 'id_rancho',
    as: 'ranchosAsignados'
  })
  Ranchos.belongsToMany(Usuario, {
    through: UsuarioRancho,
    foreignKey: 'id_rancho',
    otherKey: 'id_usuario',
    as: 'usuariosAsignados'
  })

  // Asociaciones directas para tabla intermedia usuarios_permisos
  UsuarioPermiso.belongsTo(Usuario, { foreignKey: 'id_usuario' })
  UsuarioPermiso.belongsTo(Ranchos, { foreignKey: 'id_rancho' })

  logger.info('✔ Asociaciones configuradas correctamente')
}
