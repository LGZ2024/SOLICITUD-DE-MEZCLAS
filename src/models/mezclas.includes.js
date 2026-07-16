import { Usuario } from '../schema/usuarios.js'
import { Centrocoste } from '../schema/centro.js'
import { Aplicaciones } from '../schema/aplicaciones.js'
import { TipoAplicacion } from '../schema/tipo_aplicacion.js'

export function includeFull (withIds = false, idFirst = false) {
  const appAttrs = withIds
    ? (idFirst ? ['id', 'aplicacion'] : ['aplicacion', 'id'])
    : ['aplicacion']
  const tipoAttrs = withIds
    ? (idFirst ? ['id', 'nombre'] : ['nombre', 'id'])
    : ['nombre']
  return [
    { model: Usuario, attributes: ['nombre'] },
    { model: Centrocoste, attributes: ['centroCoste'] },
    { model: Aplicaciones, attributes: appAttrs },
    { model: TipoAplicacion, attributes: tipoAttrs, as: 'tipo_aplicacion' }
  ]
}

export const includeWithUserAndCentro = includeMinimal

export function includeMinimal () {
  return [
    { model: Usuario, attributes: ['nombre'] },
    { model: Centrocoste, attributes: ['centroCoste'] }
  ]
}
